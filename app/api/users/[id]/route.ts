import User, {
  type UserRole,
} from "@/models/User";

import {
  connectDB,
} from "@/lib/mongodb";

import {
  requireRole,
} from "@/lib/permissions";

import {
  updateUserSchema,
} from "@/lib/validators/user";

import {
  canManageUser,
  requireAssignableRole,
} from "@/lib/user-permissions";

import {
  requireObjectId,
} from "@/lib/api/object-id";

import {
  ConflictError,
  ForbiddenError,
  NotFoundError,
} from "@/lib/api/errors";

import {
  messageResponse,
  successResponse,
} from "@/lib/api/responses";

import {
  transformDocument,
} from "@/lib/api/transformers";

import {
  withApiHandler,
} from "@/lib/api/route-handler";

import type {
  IdRouteContext,
} from "@/lib/api/route-types";

import {
  logAudit,
} from "@/lib/audit";

async function ensureSuperAdminRemains(
  userId: string
) {
  const superAdminCount =
    await User.countDocuments({
      role: "SUPER_ADMIN",
      active: true,
      _id: {
        $ne: userId,
      },
    });

  if (superAdminCount === 0) {
    throw new ConflictError(
      "At least one active super administrator must remain"
    );
  }
}

export const GET = withApiHandler(
  async (
    _request: Request,
    context: IdRouteContext
  ) => {
    const session =
      await requireRole([
        "SUPER_ADMIN",
        "ADMIN",
      ]);

    await connectDB();

    const { id } =
      await context.params;

    requireObjectId(
      id,
      "user id"
    );

    const user =
      await User.findById(id)
        .select("-passwordHash")
        .lean();

    if (!user) {
      throw new NotFoundError(
        "User not found"
      );
    }

    if (
      !canManageUser(
        session.user.role as UserRole,
        user.role as UserRole
      ) &&
      session.user.id !== id
    ) {
      throw new ForbiddenError(
        "You cannot view this user"
      );
    }

    return successResponse(
      transformDocument(user)
    );
  }
);

export const PATCH = withApiHandler(
  async (
    request: Request,
    context: IdRouteContext
  ) => {
    const session =
      await requireRole([
        "SUPER_ADMIN",
        "ADMIN",
      ]);

    await connectDB();

    const { id } =
      await context.params;

    requireObjectId(
      id,
      "user id"
    );

    const existing =
      await User.findById(id);

    if (!existing) {
      throw new NotFoundError(
        "User not found"
      );
    }

    const actingRole =
      session.user.role as UserRole;

    const existingRole =
      existing.role as UserRole;

    if (
      !canManageUser(
        actingRole,
        existingRole
      )
    ) {
      throw new ForbiddenError(
        "You cannot modify this user"
      );
    }

    const body =
      await request.json();

    const validated =
      updateUserSchema.parse(body);

    if (validated.role) {
      requireAssignableRole(
        actingRole,
        validated.role
      );
    }

    if (validated.email) {
      const duplicateEmail =
        await User.exists({
          email: validated.email,
          _id: {
            $ne: id,
          },
        });

      if (duplicateEmail) {
        throw new ConflictError(
          "A user with this email address already exists",
          {
            field: "email",
          }
        );
      }
    }

    const removingActiveSuperAdmin =
      existing.role ===
        "SUPER_ADMIN" &&
      (
        validated.active === false ||
        (
          validated.role !==
            undefined &&
          validated.role !==
            "SUPER_ADMIN"
        )
      );

    if (
      removingActiveSuperAdmin &&
      existing.active
    ) {
      await ensureSuperAdminRemains(
        id
      );
    }

    if (
      session.user.id === id &&
      validated.active === false
    ) {
      throw new ConflictError(
        "You cannot deactivate your own account"
      );
    }

    const updated =
      await User.findByIdAndUpdate(
        id,
        {
          $set: validated,
        },
        {
          returnDocument: "after",
          runValidators: true,
        }
      )
        .select("-passwordHash")
        .lean();

    await logAudit({
      entity: "User",
      entityId: id,
      action: "UPDATE",
      userId: session.user.id,
      userEmail:
        session.user.email || "",
      changes: validated,
    });

    return successResponse(
      transformDocument(updated),
      {
        message:
          "User updated successfully",
      }
    );
  }
);

export const DELETE =
  withApiHandler(
    async (
      _request: Request,
      context: IdRouteContext
    ) => {
      const session =
        await requireRole([
          "SUPER_ADMIN",
        ]);

      await connectDB();

      const { id } =
        await context.params;

      requireObjectId(
        id,
        "user id"
      );

      if (
        session.user.id === id
      ) {
        throw new ConflictError(
          "You cannot delete your own account"
        );
      }

      const user =
        await User.findById(id);

      if (!user) {
        throw new NotFoundError(
          "User not found"
        );
      }

      if (
        user.role ===
        "SUPER_ADMIN" &&
        user.active
      ) {
        await ensureSuperAdminRemains(
          id
        );
      }

      await User.findByIdAndDelete(
        id
      );

      await logAudit({
        entity: "User",
        entityId: id,
        action: "DELETE",
        userId:
          session.user.id,
        userEmail:
          session.user.email || "",
        changes: {
          name: user.name,
          email: user.email,
          role: user.role,
        },
      });

      return messageResponse(
        "User deleted successfully"
      );
    }
  );
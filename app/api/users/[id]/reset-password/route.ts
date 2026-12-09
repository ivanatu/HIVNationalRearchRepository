import bcrypt from "bcryptjs";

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
  adminResetPasswordSchema,
} from "@/lib/validators/user";

import {
  canManageUser,
} from "@/lib/user-permissions";

import {
  requireObjectId,
} from "@/lib/api/object-id";

import {
  ForbiddenError,
  NotFoundError,
} from "@/lib/api/errors";

import {
  messageResponse,
} from "@/lib/api/responses";

import {
  withApiHandler,
} from "@/lib/api/route-handler";

import {
  logAudit,
} from "@/lib/audit";

type ResetPasswordContext = {
  params: Promise<{
    id: string;
  }>;
};

export const POST =
  withApiHandler(
    async (
      request: Request,
      context: ResetPasswordContext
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

      const targetUser =
        await User.findById(id);

      if (!targetUser) {
        throw new NotFoundError(
          "User not found"
        );
      }

      if (
        !canManageUser(
          session.user.role as UserRole,
          targetUser.role as UserRole
        )
      ) {
        throw new ForbiddenError(
          "You cannot reset this user's password"
        );
      }

      const body =
        await request.json();

      const validated =
        adminResetPasswordSchema
          .parse(body);

      const passwordHash =
        await bcrypt.hash(
          validated.newPassword,
          12
        );

      targetUser.passwordHash =
        passwordHash;

        if (!targetUser.authProviders.includes("credentials")
) {
            targetUser.authProviders.push(
                "credentials"
            );
        }

      targetUser.passwordChangedAt =
        new Date();

      await targetUser.save();

      await logAudit({
        entity: "User",
        entityId: id,
        action:
          "PASSWORD_RESET",
        userId:
          session.user.id,
        userEmail:
          session.user.email || "",
        changes: {
          targetEmail:
            targetUser.email,
        },
      });

      return messageResponse(
        "Password reset successfully"
      );
    }
  );
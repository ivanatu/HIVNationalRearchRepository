import bcrypt from "bcryptjs";
import { NextRequest } from "next/server";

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
  createUserSchema,
} from "@/lib/validators/user";

import {
  requireAssignableRole,
} from "@/lib/user-permissions";

import {
  parseBooleanQuery,
  parseOptionalString,
  parsePagination,
} from "@/lib/api/query";

import {
  ConflictError,
} from "@/lib/api/errors";

import {
  createdResponse,
  paginatedResponse,
} from "@/lib/api/responses";

import {
  transformDocument,
  transformList,
} from "@/lib/api/transformers";

import {
  withApiHandler,
} from "@/lib/api/route-handler";

import {
  logAudit,
} from "@/lib/audit";

export const GET = withApiHandler(
  async (
    request: NextRequest
  ) => {
    await requireRole([
      "SUPER_ADMIN",
      "ADMIN",
    ]);

    await connectDB();

    const { searchParams } =
      new URL(request.url);

    const {
      page,
      pageSize,
      skip,
    } = parsePagination(
      searchParams
    );

    const search =
      parseOptionalString(
        searchParams.get("search")
      );

    const role =
      parseOptionalString(
        searchParams.get("role")
      );

    const active =
      parseBooleanQuery(
        searchParams.get("active"),
        "active"
      );

    const filter:
      Record<string, unknown> = {};

    if (search) {
      filter.$text = {
        $search: search,
      };
    }

    if (role) {
      filter.role = role;
    }

    if (active !== undefined) {
      filter.active = active;
    }

    const [total, users] =
      await Promise.all([
        User.countDocuments(filter),

        User.find(filter)
          .select(
            "-passwordHash"
          )
          .sort({
            createdAt: -1,
          })
          .skip(skip)
          .limit(pageSize)
          .lean(),
      ]);

    return paginatedResponse(
      transformList(users),
      {
        total,
        page,
        pageSize,
      }
    );
  }
);

export const POST = withApiHandler(
  async (request: Request) => {
    const session =
      await requireRole([
        "SUPER_ADMIN",
        "ADMIN",
      ]);

    await connectDB();

    const body =
      await request.json();

    const validated =
      createUserSchema.parse(body);

    requireAssignableRole(
      session.user.role as UserRole,
      validated.role
    );

    const emailExists =
      await User.exists({
        email: validated.email,
      });

    if (emailExists) {
      throw new ConflictError(
        "A user with this email address already exists",
        {
          field: "email",
        }
      );
    }

    const passwordHash =
      await bcrypt.hash(
        validated.password,
        12
      );

    const user =
      await User.create({
        name: validated.name,
        email: validated.email,
        passwordHash,
        role: validated.role,
        active: validated.active,
        authProviders: [
        "credentials",
        ],
        createdBy:
          session.user.id,
      });

    await logAudit({
      entity: "User",
      entityId:
        user._id.toString(),
      action: "CREATE",
      userId: session.user.id,
      userEmail:
        session.user.email || "",
      changes: {
        name: user.name,
        email: user.email,
        role: user.role,
        active: user.active,
      },
    });

    const safeUser =
      user.toObject();

    delete safeUser.passwordHash;

    return createdResponse(
      transformDocument(safeUser),
      "User created successfully"
    );
  }
);
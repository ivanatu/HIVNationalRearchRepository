import {
  getServerSession,
} from "next-auth";

import {
  authOptions,
} from "@/lib/auth";

import {
  connectDB,
} from "@/lib/mongodb";

import User, {
  USER_ROLES,
  type UserRole,
} from "@/models/User";

import {
  ForbiddenError,
  UnauthorizedError,
} from "@/lib/api/errors";

export {
  USER_ROLES,
};

export type {
  UserRole,
};

export async function requireSession() {
  const session =
    await getServerSession(
      authOptions
    );

  if (
    !session?.user?.id
  ) {
    throw new UnauthorizedError(
      "You must sign in to continue"
    );
  }

  await connectDB();

  const databaseUser =
    await User.findById(
      session.user.id
    )
      .select(
        "_id name email image role active"
      )
      .lean();

  if (
    !databaseUser ||
    !databaseUser.active
  ) {
    throw new UnauthorizedError(
      "Your account is inactive or no longer exists"
    );
  }

  /*
   * Use the database role rather than
   * trusting a potentially stale JWT role.
   */
  session.user.id =
    databaseUser._id.toString();

  session.user.name =
    databaseUser.name;

  session.user.email =
    databaseUser.email;

  session.user.image =
    databaseUser.image || null;

  session.user.role =
    databaseUser.role as UserRole;

  session.user.active =
    databaseUser.active;

  return session;
}

export async function requireRole(
  allowedRoles: readonly UserRole[]
) {
  const session =
    await requireSession();

  if (
    !allowedRoles.includes(
      session.user.role
    )
  ) {
    throw new ForbiddenError(
      "You do not have permission to perform this action"
    );
  }

  return session;
}

export function hasRole(
  role: UserRole,
  allowedRoles: readonly UserRole[]
) {
  return allowedRoles.includes(role);
}

export function isAdmin(
  role: UserRole
) {
  return (
    role === "SUPER_ADMIN" ||
    role === "ADMIN"
  );
}

export function canEditContent(
  role: UserRole
) {
  return (
    role === "SUPER_ADMIN" ||
    role === "ADMIN" ||
    role === "EDITOR"
  );
}

export function canReview(
  role: UserRole
) {
  return (
    role === "SUPER_ADMIN" ||
    role === "ADMIN" ||
    role === "REVIEWER"
  );
}
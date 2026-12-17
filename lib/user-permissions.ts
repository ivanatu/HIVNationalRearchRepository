import type {
  UserRole,
} from "@/models/User";

import {
  ForbiddenError,
} from "@/lib/api/errors";

export function canAssignRole(
  actingRole: UserRole,
  targetRole: UserRole
) {
  if (
    actingRole === "SUPER_ADMIN"
  ) {
    return true;
  }

  if (
    actingRole === "ADMIN"
  ) {
    return [
      "EDITOR",
      "REVIEWER",
      "SUBMITTER",
    ].includes(targetRole);
  }

  return false;
}

export function requireAssignableRole(
  actingRole: UserRole,
  targetRole: UserRole
) {
  if (
    !canAssignRole(
      actingRole,
      targetRole
    )
  ) {
    throw new ForbiddenError(
      `You cannot assign the ${targetRole} role`
    );
  }
}

export function canManageUser(
  actingRole: UserRole,
  targetRole: UserRole
) {
  if (
    actingRole === "SUPER_ADMIN"
  ) {
    return true;
  }

  if (
    actingRole === "ADMIN"
  ) {
    return [
      "EDITOR",
      "REVIEWER",
      "SUBMITTER",
    ].includes(targetRole);
  }

  return false;
}
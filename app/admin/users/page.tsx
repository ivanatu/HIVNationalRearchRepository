import {
  redirect,
} from "next/navigation";

import {
  requireRole,
} from "@/lib/permissions";

import {
  UserManager,
} from "@/components/admin/users/user-manager";

export const metadata = {
  title: "User Management",
};

export default async function UsersPage() {
  let session;

  try {
    session =
      await requireRole([
        "SUPER_ADMIN",
        "ADMIN",
      ]);
  } catch {
    redirect("/unauthorized");
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">
          User management
        </h1>

        <p className="mt-1 text-sm text-gray-600">
          Create accounts, assign roles,
          control access and reset passwords.
        </p>
      </div>

      <UserManager
        currentUserId={
          session.user.id
        }
        currentUserRole={
          session.user.role
        }
      />
    </div>
  );
}
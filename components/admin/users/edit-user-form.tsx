"use client";

import {
  FormEvent,
  useState,
} from "react";

import type {
  UserRole,
} from "@/models/User";

import type {
  AdminUser,
  SingleUserResponse,
} from "@/types/admin-user";

import {
  apiRequest,
} from "@/lib/client/api";

type EditUserFormProps = {
  user: AdminUser;
  currentUserId: string;
  currentUserRole: UserRole;
  onUpdated: (
    user: AdminUser
  ) => void;
  onCancel: () => void;
};

export function EditUserForm({
  user,
  currentUserId,
  currentUserRole,
  onUpdated,
  onCancel,
}: EditUserFormProps) {
  const [form, setForm] =
    useState({
      name: user.name,
      email: user.email,
      role: user.role,
      active: user.active,
    });

  const [loading, setLoading] =
    useState(false);

  const [error, setError] =
    useState<string | null>(null);

  const assignableRoles:
    UserRole[] =
      currentUserRole ===
      "SUPER_ADMIN"
        ? [
            "SUPER_ADMIN",
            "ADMIN",
            "EDITOR",
            "REVIEWER",
            "SUBMITTER",
          ]
        : [
            "EDITOR",
            "REVIEWER",
            "SUBMITTER",
          ];

  const editingSelf =
    currentUserId === user.id;

  async function handleSubmit(
    event:
      FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setLoading(true);
    setError(null);

    try {
      const result =
        await apiRequest<
          SingleUserResponse
        >(
          `/api/users/${user.id}`,
          {
            method: "PATCH",
            body: JSON.stringify(
              form
            ),
          }
        );

      onUpdated(result.data);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Failed to update user"
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-xl border bg-white p-5"
    >
      <div>
        <h2 className="text-lg font-semibold">
          Edit user
        </h2>

        <p className="mt-1 text-sm text-gray-500">
          Update account details,
          role and access status.
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label
            htmlFor="edit-name"
            className="mb-1 block text-sm font-medium"
          >
            Name
          </label>

          <input
            id="edit-name"
            required
            value={form.name}
            onChange={(event) =>
              setForm((current) => ({
                ...current,
                name:
                  event.target
                    .value,
              }))
            }
            className="w-full rounded-md border px-3 py-2"
          />
        </div>

        <div>
          <label
            htmlFor="edit-email"
            className="mb-1 block text-sm font-medium"
          >
            Email
          </label>

          <input
            id="edit-email"
            required
            type="email"
            value={form.email}
            onChange={(event) =>
              setForm((current) => ({
                ...current,
                email:
                  event.target
                    .value,
              }))
            }
            className="w-full rounded-md border px-3 py-2"
          />
        </div>

        <div>
          <label
            htmlFor="edit-role"
            className="mb-1 block text-sm font-medium"
          >
            Role
          </label>

          <select
            id="edit-role"
            value={form.role}
            onChange={(event) =>
              setForm((current) => ({
                ...current,
                role:
                  event.target
                    .value as UserRole,
              }))
            }
            disabled={
              currentUserRole ===
                "ADMIN" &&
              !assignableRoles.includes(
                user.role
              )
            }
            className="w-full rounded-md border px-3 py-2 disabled:bg-gray-100"
          >
            {assignableRoles.map(
              (role) => (
                <option
                  key={role}
                  value={role}
                >
                  {formatRole(role)}
                </option>
              )
            )}
          </select>
        </div>

        <div className="flex items-end">
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={form.active}
              disabled={editingSelf}
              onChange={(event) =>
                setForm(
                  (current) => ({
                    ...current,
                    active:
                      event.target
                        .checked,
                  })
                )
              }
            />

            Active account
          </label>
        </div>
      </div>

      {editingSelf && (
        <p className="text-xs text-amber-700">
          You cannot deactivate your
          own account.
        </p>
      )}

      <div className="flex justify-end gap-3">
        <button
          type="button"
          onClick={onCancel}
          disabled={loading}
          className="rounded-md border px-4 py-2 text-sm"
        >
          Cancel
        </button>

        <button
          type="submit"
          disabled={loading}
          className="rounded-md bg-green-700 px-4 py-2 text-sm text-white disabled:opacity-60"
        >
          {loading
            ? "Saving..."
            : "Save changes"}
        </button>
      </div>
    </form>
  );
}

function formatRole(
  role: UserRole
) {
  return role
    .replaceAll("_", " ")
    .toLowerCase()
    .replace(/\b\w/g, (letter) =>
      letter.toUpperCase()
    );
}
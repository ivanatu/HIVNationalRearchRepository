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

type CreateUserFormProps = {
  currentUserRole: UserRole;
  onCreated: (
    user: AdminUser
  ) => void;
  onCancel: () => void;
};

const initialForm = {
  name: "",
  email: "",
  password: "",
  role: "SUBMITTER" as UserRole,
  active: true,
};

export function CreateUserForm({
  currentUserRole,
  onCreated,
  onCancel,
}: CreateUserFormProps) {
  const [form, setForm] =
    useState(initialForm);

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
        >("/api/users", {
          method: "POST",
          body: JSON.stringify(
            form
          ),
        });

      onCreated(result.data);

      setForm(initialForm);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Failed to create user"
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
          Create user
        </h2>

        <p className="mt-1 text-sm text-gray-500">
          Add a new administrator,
          editor or reviewer.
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
            htmlFor="create-name"
            className="mb-1 block text-sm font-medium"
          >
            Name
          </label>

          <input
            id="create-name"
            required
            minLength={2}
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
            htmlFor="create-email"
            className="mb-1 block text-sm font-medium"
          >
            Email
          </label>

          <input
            id="create-email"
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
            htmlFor="create-password"
            className="mb-1 block text-sm font-medium"
          >
            Temporary password
          </label>

          <input
            id="create-password"
            required
            type="password"
            minLength={8}
            value={form.password}
            onChange={(event) =>
              setForm((current) => ({
                ...current,
                password:
                  event.target
                    .value,
              }))
            }
            className="w-full rounded-md border px-3 py-2"
          />

          <p className="mt-1 text-xs text-gray-500">
            Use uppercase, lowercase
            and at least one number.
          </p>
        </div>

        <div>
          <label
            htmlFor="create-role"
            className="mb-1 block text-sm font-medium"
          >
            Role
          </label>

          <select
            id="create-role"
            value={form.role}
            onChange={(event) =>
              setForm((current) => ({
                ...current,
                role:
                  event.target
                    .value as UserRole,
              }))
            }
            className="w-full rounded-md border px-3 py-2"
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
      </div>

      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={form.active}
          onChange={(event) =>
            setForm((current) => ({
              ...current,
              active:
                event.target
                  .checked,
            }))
          }
        />

        Active account
      </label>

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
            ? "Creating..."
            : "Create user"}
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
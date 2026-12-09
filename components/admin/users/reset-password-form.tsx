"use client";

import {
  FormEvent,
  useState,
} from "react";

import type {
  AdminUser,
} from "@/types/admin-user";

import {
  apiRequest,
} from "@/lib/client/api";

type ResetPasswordFormProps = {
  user: AdminUser;
  onComplete: () => void;
  onCancel: () => void;
};

export function ResetPasswordForm({
  user,
  onComplete,
  onCancel,
}: ResetPasswordFormProps) {
  const [newPassword, setNewPassword] =
    useState("");

  const [
    confirmPassword,
    setConfirmPassword,
  ] = useState("");

  const [loading, setLoading] =
    useState(false);

  const [error, setError] =
    useState<string | null>(null);

  async function handleSubmit(
    event:
      FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setError(null);

    if (
      newPassword !==
      confirmPassword
    ) {
      setError(
        "The passwords do not match."
      );

      return;
    }

    setLoading(true);

    try {
      await apiRequest<{
        message: string;
      }>(
        `/api/users/${user.id}/reset-password`,
        {
          method: "POST",
          body: JSON.stringify({
            newPassword,
          }),
        }
      );

      onComplete();
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Failed to reset password"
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
          Reset password
        </h2>

        <p className="mt-1 text-sm text-gray-500">
          Set a new password for{" "}
          <strong>
            {user.name}
          </strong>
          .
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

      <div>
        <label
          htmlFor="new-password"
          className="mb-1 block text-sm font-medium"
        >
          New password
        </label>

        <input
          id="new-password"
          type="password"
          required
          minLength={8}
          value={newPassword}
          onChange={(event) =>
            setNewPassword(
              event.target.value
            )
          }
          className="w-full rounded-md border px-3 py-2"
        />
      </div>

      <div>
        <label
          htmlFor="confirm-password"
          className="mb-1 block text-sm font-medium"
        >
          Confirm password
        </label>

        <input
          id="confirm-password"
          type="password"
          required
          minLength={8}
          value={confirmPassword}
          onChange={(event) =>
            setConfirmPassword(
              event.target.value
            )
          }
          className="w-full rounded-md border px-3 py-2"
        />
      </div>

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
          className="rounded-md bg-amber-600 px-4 py-2 text-sm text-white disabled:opacity-60"
        >
          {loading
            ? "Resetting..."
            : "Reset password"}
        </button>
      </div>
    </form>
  );
}
"use client";

import {
  useCallback,
  useEffect,
  useState,
} from "react";

import type {
  UserRole,
} from "@/models/User";

import type {
  AdminUser,
  PaginatedUsers,
} from "@/types/admin-user";

import {
  apiRequest,
} from "@/lib/client/api";

import {
  CreateUserForm,
} from "./create-user-form";

import {
  EditUserForm,
} from "./edit-user-form";

import {
  ResetPasswordForm,
} from "./reset-password-form";

type UserManagerProps = {
  currentUserId: string;
  currentUserRole: UserRole;
};

type ActivePanel =
  | {
      type: "create";
    }
  | {
      type: "edit";
      user: AdminUser;
    }
  | {
      type: "reset";
      user: AdminUser;
    }
  | null;

const PAGE_SIZE = 10;

export function UserManager({
  currentUserId,
  currentUserRole,
}: UserManagerProps) {
  const [users, setUsers] =
    useState<AdminUser[]>([]);

  const [total, setTotal] =
    useState(0);

  const [page, setPage] =
    useState(1);

  const [search, setSearch] =
    useState("");

  const [role, setRole] =
    useState("");

  const [active, setActive] =
    useState("");

  const [
    loading,
    setLoading,
  ] = useState(true);

  const [
    actionLoadingId,
    setActionLoadingId,
  ] = useState<string | null>(
    null
  );

  const [error, setError] =
    useState<string | null>(null);

  const [notice, setNotice] =
    useState<string | null>(null);

  const [
    activePanel,
    setActivePanel,
  ] = useState<ActivePanel>(
    null
  );

  const totalPages =
    Math.max(
      Math.ceil(
        total / PAGE_SIZE
      ),
      1
    );

  const loadUsers =
    useCallback(async () => {
      setLoading(true);
      setError(null);

      try {
        const params =
          new URLSearchParams({
            page:
              String(page),
            pageSize:
              String(PAGE_SIZE),
          });

        if (search.trim()) {
          params.set(
            "search",
            search.trim()
          );
        }

        if (role) {
          params.set(
            "role",
            role
          );
        }

        if (active) {
          params.set(
            "active",
            active
          );
        }

        const result =
          await apiRequest<
            PaginatedUsers
          >(
            `/api/users?${params.toString()}`
          );

        setUsers(result.data);
        setTotal(result.total);
      } catch (requestError) {
        setError(
          requestError instanceof Error
            ? requestError.message
            : "Failed to load users"
        );
      } finally {
        setLoading(false);
      }
    }, [
      active,
      page,
      role,
      search,
    ]);

  useEffect(() => {
    const timeout =
      window.setTimeout(
        loadUsers,
        250
      );

    return () =>
      window.clearTimeout(
        timeout
      );
  }, [loadUsers]);

  function showNotice(
    message: string
  ) {
    setNotice(message);

    window.setTimeout(() => {
      setNotice(null);
    }, 4000);
  }

  function handleCreated(
    user: AdminUser
  ) {
    setActivePanel(null);
    setPage(1);

    showNotice(
      `${user.name} was created successfully.`
    );

    void loadUsers();
  }

  function handleUpdated(
    user: AdminUser
  ) {
    setUsers((current) =>
      current.map((item) =>
        item.id === user.id
          ? user
          : item
      )
    );

    setActivePanel(null);

    showNotice(
      `${user.name} was updated successfully.`
    );
  }

  async function handleDelete(
    user: AdminUser
  ) {
    if (
      user.id ===
      currentUserId
    ) {
      setError(
        "You cannot delete your own account."
      );

      return;
    }

    const confirmed =
      window.confirm(
        `Delete ${user.name}? This action cannot be undone.`
      );

    if (!confirmed) {
      return;
    }

    setActionLoadingId(
      user.id
    );

    setError(null);

    try {
      await apiRequest<{
        message: string;
      }>(
        `/api/users/${user.id}`,
        {
          method: "DELETE",
        }
      );

      showNotice(
        `${user.name} was deleted.`
      );

      if (
        users.length === 1 &&
        page > 1
      ) {
        setPage(
          (current) =>
            current - 1
        );
      } else {
        await loadUsers();
      }
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Failed to delete user"
      );
    } finally {
      setActionLoadingId(
        null
      );
    }
  }

  function canManage(
    user: AdminUser
  ) {
    if (
      currentUserRole ===
      "SUPER_ADMIN"
    ) {
      return true;
    }

    return [
      "EDITOR",
      "REVIEWER",
    ].includes(user.role);
  }

  return (
    <div className="space-y-5">
      {notice && (
        <div
          role="status"
          className="rounded-md border border-green-200 bg-green-50 p-3 text-sm text-green-700"
        >
          {notice}
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      {activePanel?.type ===
        "create" && (
        <CreateUserForm
          currentUserRole={
            currentUserRole
          }
          onCreated={
            handleCreated
          }
          onCancel={() =>
            setActivePanel(null)
          }
        />
      )}

      {activePanel?.type ===
        "edit" && (
        <EditUserForm
          user={
            activePanel.user
          }
          currentUserId={
            currentUserId
          }
          currentUserRole={
            currentUserRole
          }
          onUpdated={
            handleUpdated
          }
          onCancel={() =>
            setActivePanel(null)
          }
        />
      )}

      {activePanel?.type ===
        "reset" && (
        <ResetPasswordForm
          user={
            activePanel.user
          }
          onComplete={() => {
            showNotice(
              `Password reset for ${activePanel.user.name}.`
            );

            setActivePanel(
              null
            );
          }}
          onCancel={() =>
            setActivePanel(null)
          }
        />
      )}

      <div className="rounded-xl border bg-white p-4">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="grid flex-1 gap-3 sm:grid-cols-3">
            <div>
              <label
                htmlFor="user-search"
                className="mb-1 block text-sm font-medium"
              >
                Search
              </label>

              <input
                id="user-search"
                type="search"
                placeholder="Name or email"
                value={search}
                onChange={(event) => {
                  setSearch(
                    event.target.value
                  );

                  setPage(1);
                }}
                className="w-full rounded-md border px-3 py-2"
              />
            </div>

            <div>
              <label
                htmlFor="role-filter"
                className="mb-1 block text-sm font-medium"
              >
                Role
              </label>

              <select
                id="role-filter"
                value={role}
                onChange={(event) => {
                  setRole(
                    event.target.value
                  );

                  setPage(1);
                }}
                className="w-full rounded-md border px-3 py-2"
              >
                <option value="">
                  All roles
                </option>

                <option value="SUPER_ADMIN">
                  Super admin
                </option>

                <option value="ADMIN">
                  Admin
                </option>

                <option value="EDITOR">
                  Editor
                </option>

                <option value="REVIEWER">
                  Reviewer
                </option>
              </select>
            </div>

            <div>
              <label
                htmlFor="status-filter"
                className="mb-1 block text-sm font-medium"
              >
                Status
              </label>

              <select
                id="status-filter"
                value={active}
                onChange={(event) => {
                  setActive(
                    event.target.value
                  );

                  setPage(1);
                }}
                className="w-full rounded-md border px-3 py-2"
              >
                <option value="">
                  All accounts
                </option>

                <option value="true">
                  Active
                </option>

                <option value="false">
                  Inactive
                </option>
              </select>
            </div>
          </div>

          <button
            type="button"
            onClick={() =>
              setActivePanel({
                type: "create",
              })
            }
            className="rounded-md bg-green-700 px-4 py-2 text-sm text-white"
          >
            Add user
          </button>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border bg-white">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-gray-600">
                  User
                </th>

                <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-gray-600">
                  Role
                </th>

                <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-gray-600">
                  Status
                </th>

                <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-gray-600">
                  Providers
                </th>

                <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-gray-600">
                  Last login
                </th>

                <th className="px-4 py-3 text-right text-xs font-semibold uppercase text-gray-600">
                  Actions
                </th>
              </tr>
            </thead>

            <tbody className="divide-y">
              {loading ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-10 text-center text-sm text-gray-500"
                  >
                    Loading users...
                  </td>
                </tr>
              ) : users.length ===
                0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-10 text-center text-sm text-gray-500"
                  >
                    No users found.
                  </td>
                </tr>
              ) : (
                users.map((user) => {
                  const manageable =
                    canManage(user);

                  const busy =
                    actionLoadingId ===
                    user.id;

                  return (
                    <tr
                      key={user.id}
                      className="align-top"
                    >
                      <td className="px-4 py-4">
                        <p className="font-medium">
                          {user.name}

                          {user.id ===
                            currentUserId && (
                            <span className="ml-2 text-xs text-green-700">
                              You
                            </span>
                          )}
                        </p>

                        <p className="text-sm text-gray-500">
                          {user.email}
                        </p>
                      </td>

                      <td className="px-4 py-4 text-sm">
                        {formatRole(
                          user.role
                        )}
                      </td>

                      <td className="px-4 py-4">
                        <span
                          className={
                            user.active
                              ? "rounded-full bg-green-100 px-2 py-1 text-xs font-medium text-green-700"
                              : "rounded-full bg-gray-100 px-2 py-1 text-xs font-medium text-gray-600"
                          }
                        >
                          {user.active
                            ? "Active"
                            : "Inactive"}
                        </span>
                      </td>

                      <td className="px-4 py-4 text-sm text-gray-600">
                        {user
                          .authProviders
                          ?.length
                          ? user.authProviders.join(
                              ", "
                            )
                          : "Credentials"}
                      </td>

                      <td className="px-4 py-4 text-sm text-gray-600">
                        {formatDate(
                          user.lastLoginAt
                        )}
                      </td>

                      <td className="px-4 py-4">
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            disabled={
                              !manageable ||
                              busy
                            }
                            onClick={() =>
                              setActivePanel({
                                type: "edit",
                                user,
                              })
                            }
                            className="rounded-md border px-3 py-1.5 text-xs disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            Edit
                          </button>

                          <button
                            type="button"
                            disabled={
                              !manageable ||
                              busy
                            }
                            onClick={() =>
                              setActivePanel({
                                type: "reset",
                                user,
                              })
                            }
                            className="rounded-md border px-3 py-1.5 text-xs disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            Reset password
                          </button>

                          {currentUserRole ===
                            "SUPER_ADMIN" && (
                            <button
                              type="button"
                              disabled={
                                user.id ===
                                  currentUserId ||
                                busy
                              }
                              onClick={() =>
                                void handleDelete(
                                  user
                                )
                              }
                              className="rounded-md border border-red-200 px-3 py-1.5 text-xs text-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              {busy
                                ? "Deleting..."
                                : "Delete"}
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between border-t px-4 py-3">
          <p className="text-sm text-gray-600">
            Page {page} of{" "}
            {totalPages} · {total}{" "}
            users
          </p>

          <div className="flex gap-2">
            <button
              type="button"
              disabled={
                page <= 1 ||
                loading
              }
              onClick={() =>
                setPage(
                  (current) =>
                    current - 1
                )
              }
              className="rounded-md border px-3 py-1.5 text-sm disabled:opacity-50"
            >
              Previous
            </button>

            <button
              type="button"
              disabled={
                page >=
                  totalPages ||
                loading
              }
              onClick={() =>
                setPage(
                  (current) =>
                    current + 1
                )
              }
              className="rounded-md border px-3 py-1.5 text-sm disabled:opacity-50"
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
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

function formatDate(
  value?: string | null
) {
  if (!value) {
    return "Never";
  }

  const date =
    new Date(value);

  if (
    Number.isNaN(
      date.getTime()
    )
  ) {
    return "Unknown";
  }

  return new Intl.DateTimeFormat(
    "en-UG",
    {
      dateStyle: "medium",
      timeStyle: "short",
    }
  ).format(date);
}
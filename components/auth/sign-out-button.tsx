"use client";

import {
  useState,
} from "react";

import {
  signOut,
} from "next-auth/react";

export function SignOutButton() {
  const [loading, setLoading] =
    useState(false);

  async function handleSignOut() {
    setLoading(true);

    await signOut({
      callbackUrl: "/login",
    });
  }

  return (
    <button
      type="button"
      onClick={handleSignOut}
      disabled={loading}
      className="rounded-md border px-3 py-2 text-sm disabled:opacity-60"
    >
      {loading
        ? "Signing out..."
        : "Sign out"}
    </button>
  );
}
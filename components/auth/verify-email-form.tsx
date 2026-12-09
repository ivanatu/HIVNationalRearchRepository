"use client";

import { useState } from "react";

type VerifyEmailFormProps = {
  token?: string;
};

export function VerifyEmailForm({
  token,
}: VerifyEmailFormProps) {
  const [message, setMessage] =
    useState<string | null>(null);
  const [error, setError] =
    useState<string | null>(null);
  const [loading, setLoading] =
    useState(false);

  async function handleVerify() {
    if (!token) {
      setError(
        "This confirmation link is missing its token."
      );
      return;
    }

    setError(null);
    setMessage(null);
    setLoading(true);

    try {
      const response = await fetch(
        "/api/auth/verify-email",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ token }),
        }
      );
      const payload: unknown =
        await response.json();

      if (!response.ok) {
        setError(
          getResponseMessage(
            payload,
            "Email confirmation failed."
          )
        );
        return;
      }

      setMessage(
        getResponseMessage(
          payload,
          "Your account is now active."
        )
      );
    } catch {
      setError(
        "Unable to confirm your email right now. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="w-full max-w-md rounded-xl border bg-white p-6 shadow-sm">
      <h1 className="text-2xl font-semibold">
        Confirm your email
      </h1>
      <p className="mt-2 text-sm text-gray-600">
        Confirm your email address to activate your HIV Research Repository account.
      </p>

      {error && (
        <p
          className="mt-4 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700"
          role="alert"
        >
          {error}
        </p>
      )}

      {message && (
        <p
          className="mt-4 rounded-md border border-green-200 bg-green-50 p-3 text-sm text-green-800"
          role="status"
        >
          {message}
        </p>
      )}

      {!message && (
        <button
          type="button"
          onClick={handleVerify}
          disabled={loading || !token}
          className="mt-6 w-full rounded-md bg-green-700 px-4 py-2 text-white disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading
            ? "Confirming..."
            : "Confirm email and activate account"}
        </button>
      )}

      {message && (
        <a
          href="/login"
          className="mt-6 block rounded-md bg-green-700 px-4 py-2 text-center text-white"
        >
          Continue to sign in
        </a>
      )}
    </section>
  );
}

function getResponseMessage(
  payload: unknown,
  fallback: string
) {
  if (
    typeof payload === "object" &&
    payload !== null
  ) {
    if (
      "message" in payload &&
      typeof payload.message === "string"
    ) {
      return payload.message;
    }

    if (
      "error" in payload &&
      typeof payload.error === "object" &&
      payload.error !== null &&
      "message" in payload.error &&
      typeof payload.error.message === "string"
    ) {
      return payload.error.message;
    }
  }

  return fallback;
}

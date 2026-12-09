"use client";

import {
  FormEvent,
  useState,
} from "react";

import {
  signIn,
} from "next-auth/react";

import {
  useRouter,
  useSearchParams,
} from "next/navigation";

export function LoginForm() {
  const router = useRouter();
  const searchParams =
    useSearchParams();

  const callbackUrl =
    searchParams.get("callbackUrl") ||
    "/admin";

  const authError =
    searchParams.get("error");

  const [email, setEmail] =
    useState("");

  const [password, setPassword] =
    useState("");

  const [error, setError] =
    useState<string | null>(
      getAuthErrorMessage(authError)
    );

  const [loading, setLoading] =
    useState(false);
  const [mode, setMode] =
    useState<"login" | "register">("login");
  const [name, setName] =
    useState("");
  const [confirmPassword, setConfirmPassword] =
    useState("");
  const [notice, setNotice] =
    useState<string | null>(null);

  async function handleCredentialsLogin(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setError(null);
    setNotice(null);
    setLoading(true);

    try {
      const result =
        await signIn(
          "credentials",
          {
            email,
            password,
            redirect: false,
            callbackUrl,
          }
        );

      if (!result) {
        setError(
          "Unable to complete sign in."
        );
        return;
      }

      if (result.error) {
        setError(
          "Invalid email, password, or inactive account."
        );
        return;
      }

      router.push(
        result.url || callbackUrl
      );

      router.refresh();
    } catch {
      setError(
        "An unexpected sign-in error occurred."
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogleLogin() {
    setError(null);
    setLoading(true);

    await signIn("google", {
      callbackUrl,
    });
  }

  async function handleRegistration(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();
    setError(null);
    setNotice(null);

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        "/api/auth/register",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name,
            email,
            password,
            confirmPassword,
          }),
        }
      );
      const payload: unknown =
        await response.json();

      if (!response.ok) {
        setError(
          getResponseMessage(
            payload,
            "Unable to create your account."
          )
        );
        return;
      }

      setNotice(
        getResponseMessage(
          payload,
          "Your account has been created. You can now sign in."
        )
      );
    } catch {
      setError(
        "Unable to create your account right now. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="w-full max-w-md rounded-xl border bg-white p-6 shadow-sm">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold">
          {mode === "login"
            ? "Sign in"
            : "Create your account"}
        </h1>

        <p className="mt-2 text-sm text-gray-600">
          {mode === "login"
            ? "Sign in to manage HIV Research Desk content."
              : "Create an account to contribute to the HIV Research Repository. You can sign in as soon as it is created."}
        </p>
      </div>

      {error && (
        <div
          className="mb-4 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700"
          role="alert"
        >
          {error}
        </div>
      )}

      {notice && (
        <p
          className="mb-4 rounded-md border border-green-200 bg-green-50 p-3 text-sm text-green-800"
          role="status"
        >
          {notice}
        </p>
      )}

      {mode === "login" ? (
        <>
          <form
            onSubmit={handleCredentialsLogin}
            className="space-y-4"
          >
            <div>
              <label
                htmlFor="email"
                className="mb-1 block text-sm font-medium"
              >
                Email
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(event) =>
                  setEmail(event.target.value)
                }
                className="w-full rounded-md border px-3 py-2"
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="mb-1 block text-sm font-medium"
              >
                Password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(event) =>
                  setPassword(event.target.value)
                }
                className="w-full rounded-md border px-3 py-2"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-md bg-green-700 px-4 py-2 text-white disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Signing in..." : "Sign in"}
            </button>
          </form>

          <div className="my-6 flex items-center gap-3">
            <div className="h-px flex-1 bg-gray-200" />
            <span className="text-xs uppercase text-gray-500">
              or
            </span>
            <div className="h-px flex-1 bg-gray-200" />
          </div>

          <button
            type="button"
            disabled={loading}
            onClick={handleGoogleLogin}
            className="w-full rounded-md border px-4 py-2 text-sm font-medium disabled:cursor-not-allowed disabled:opacity-60"
          >
            Continue with Google
          </button>

          <p className="mt-4 text-xs text-gray-500">
            New Google accounts may require administrator approval before access is granted.
          </p>
        </>
      ) : (
        <form
          onSubmit={handleRegistration}
          className="space-y-4"
        >
          <div>
            <label
              htmlFor="name"
              className="mb-1 block text-sm font-medium"
            >
              Full name
            </label>
            <input
              id="name"
              name="name"
              type="text"
              autoComplete="name"
              required
              minLength={2}
              maxLength={120}
              value={name}
              onChange={(event) =>
                setName(event.target.value)
              }
              className="w-full rounded-md border px-3 py-2"
            />
          </div>

          <div>
            <label
              htmlFor="register-email"
              className="mb-1 block text-sm font-medium"
            >
              Email
            </label>
            <input
              id="register-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(event) =>
                setEmail(event.target.value)
              }
              className="w-full rounded-md border px-3 py-2"
            />
          </div>

          <div>
            <label
              htmlFor="register-password"
              className="mb-1 block text-sm font-medium"
            >
              Password
            </label>
            <input
              id="register-password"
              name="password"
              type="password"
              autoComplete="new-password"
              required
              minLength={8}
              maxLength={128}
              value={password}
              onChange={(event) =>
                setPassword(event.target.value)
              }
              className="w-full rounded-md border px-3 py-2"
            />
            <p className="mt-1 text-xs text-gray-500">
              Use at least 8 characters, including uppercase, lowercase, and a number.
            </p>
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
              name="confirmPassword"
              type="password"
              autoComplete="new-password"
              required
              value={confirmPassword}
              onChange={(event) =>
                setConfirmPassword(event.target.value)
              }
              className="w-full rounded-md border px-3 py-2"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-md bg-green-700 px-4 py-2 text-white disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Creating account..." : "Create account"}
          </button>
        </form>
      )}

      <p className="mt-5 text-center text-sm text-gray-600">
        {mode === "login"
          ? "New to the repository?"
          : "Already have an account?"}{" "}
        <button
          type="button"
          onClick={() => {
            setMode(
              mode === "login"
                ? "register"
                : "login"
            );
            setError(null);
            setNotice(null);
          }}
          className="font-medium text-green-800 underline"
        >
          {mode === "login"
            ? "Create an account"
            : "Sign in"}
        </button>
      </p>
    </div>
  );
}

function getResponseMessage(
  payload: unknown,
  fallback: string
) {
  if (
    typeof payload === "object" &&
    payload !== null &&
    "error" in payload &&
    typeof payload.error === "object" &&
    payload.error !== null &&
    "message" in payload.error &&
    typeof payload.error.message === "string"
  ) {
    return payload.error.message;
  }

  return fallback;
}

function getAuthErrorMessage(
  error: string | null
) {
  switch (error) {
    case "AccessDenied":
      return "Your account is inactive or awaiting administrator approval.";

    case "OAuthSignin":
    case "OAuthCallback":
    case "OAuthCreateAccount":
      return "Google sign-in could not be completed.";

    case "CredentialsSignin":
      return "Invalid email or password.";

    default:
      return null;
  }
}
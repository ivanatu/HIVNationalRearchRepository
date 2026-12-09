import Link from "next/link";

export const metadata = {
  title: "Access denied",
};

export default function UnauthorizedPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
      <div className="max-w-md rounded-xl border bg-white p-8 text-center shadow-sm">
        <p className="text-sm font-semibold uppercase text-red-600">
          Access denied
        </p>

        <h1 className="mt-2 text-2xl font-semibold">
          You do not have permission
          to view this page
        </h1>

        <p className="mt-3 text-gray-600">
          Contact a system administrator
          when you believe your role should
          allow access.
        </p>

        <div className="mt-6 flex justify-center gap-3">
          <Link
            href="/admin"
            className="rounded-md bg-green-700 px-4 py-2 text-white"
          >
            Return to dashboard
          </Link>

          <Link
            href="/"
            className="rounded-md border px-4 py-2"
          >
            Public website
          </Link>
        </div>
      </div>
    </main>
  );
}
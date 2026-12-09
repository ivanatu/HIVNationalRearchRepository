import Link from "next/link";

import {
  VerifyEmailForm,
} from "@/components/auth/verify-email-form";

export const metadata = {
  title: "Confirm your email",
};

export default async function VerifyEmailPage({
  searchParams,
}: {
  searchParams: Promise<{
    token?: string;
  }>;
}) {
  const { token } = await searchParams;

  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
      <div className="w-full max-w-md">
        <VerifyEmailForm token={token} />
        <p className="mt-4 text-center text-sm text-gray-600">
          <Link
            href="/login"
            className="text-green-800 underline"
          >
            Back to sign in
          </Link>
        </p>
      </div>
    </main>
  );
}

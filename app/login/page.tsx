import {
  getServerSession,
} from "next-auth";

import {
  redirect,
} from "next/navigation";

import {
  authOptions,
} from "@/lib/auth";

import {
  LoginForm,
} from "@/components/auth/login-form";

export const metadata = {
  title: "Sign in",
};

export default async function LoginPage() {
  const session =
    await getServerSession(
      authOptions
    );

  if (session?.user) {
    redirect("/admin");
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
      <LoginForm />
    </main>
  );
}
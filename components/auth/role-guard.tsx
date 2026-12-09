"use client";

import type {
  ReactNode,
} from "react";

import {
  useSession,
} from "next-auth/react";

import {
  useRouter,
} from "next/navigation";

import {
  useEffect,
} from "react";

import type {
  UserRole,
} from "@/models/User";

type RoleGuardProps = {
  children: ReactNode;
  allowedRoles: readonly UserRole[];
};

export function RoleGuard({
  children,
  allowedRoles,
}: RoleGuardProps) {
  const router = useRouter();

  const {
    data: session,
    status,
  } = useSession();

  useEffect(() => {
    if (
      status === "unauthenticated"
    ) {
      router.replace("/login");
      return;
    }

    if (
      status === "authenticated" &&
      !allowedRoles.includes(
        session.user.role
      )
    ) {
      router.replace(
        "/unauthorized"
      );
    }
  }, [
    allowedRoles,
    router,
    session,
    status,
  ]);

  if (status === "loading") {
    return (
      <p>
        Checking permissions...
      </p>
    );
  }

  if (
    !session ||
    !allowedRoles.includes(
      session.user.role
    )
  ) {
    return null;
  }

  return children;
}
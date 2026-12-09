import type { Metadata } from "next";
import "./globals.css";

import type {
  ReactNode,
} from "react";

import {
  AuthSessionProvider,
} from "@/components/auth/session-provider";

export const metadata: Metadata = {
  title: {
    default: "Uganda HIV Research Repository | Uganda AIDS Commission",
    template: "%s | Uganda HIV Research Repository",
  },
  description:
    "A national digital repository for HIV research, policy, programme evidence, datasets, and publications by the Uganda AIDS Commission.",
  keywords: [
    "HIV",
    "Uganda",
    "HIV research",
    "Uganda AIDS Commission",
    "health repository",
    "programme evidence",
  ],
  openGraph: {
    title: "Uganda HIV Research Repository",
    description:
      "Discover and share HIV research, policy and programme evidence from Uganda.",
    type: "website",
  },
};

type RootLayoutProps = {
  children: ReactNode;
};

export default function RootLayout({
  children,
}: RootLayoutProps) {
  return (
    <html lang="en">
      <body>
        <AuthSessionProvider>
          {children}
        </AuthSessionProvider>
      </body>
    </html>
  );
}

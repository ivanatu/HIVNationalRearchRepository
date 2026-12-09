// "use client";
// import AdminSidebar from "@/components/admin/AdminSidebar";
// import { usePathname } from "next/navigation";

// // Auth-only pages that should NOT show the admin shell
// const AUTH_ROUTES = ["/admin/login"];

// export default function AdminLayout({ children }: { children: React.ReactNode }) {
//   const pathname = usePathname();
//   const isAuthPage = AUTH_ROUTES.some((r) => pathname === r || pathname.startsWith(r + "/"));

//   // Auth pages (login, etc.) — render bare, no sidebar
//   if (isAuthPage) {
//     return <>{children}</>;
//   }

//   // Authenticated admin pages — render full shell with sidebar
//   return (
//     <div className="flex min-h-screen bg-gray-100">
//       <AdminSidebar />
//       <div className="flex-1 flex flex-col min-w-0">
//         {/* Top bar — desktop only */}
//         <header className="hidden lg:flex bg-white border-b border-gray-200 px-6 py-3 items-center justify-between">
//           <h2 className="text-sm font-semibold text-gray-600">Uganda HIV Research Repository — Admin Portal</h2>
//           <span className="text-xs text-emerald-600 font-semibold bg-emerald-50 border border-emerald-100 px-2 py-0.5 rounded-full">
//             Phase 1 Prototype
//           </span>
//         </header>
//         {/* Main content — pt-20 on mobile clears the fixed hamburger bar */}
//         <main className="flex-1 p-6 pt-20 lg:pt-6 overflow-auto">
//           {children}
//         </main>
//       </div>
//     </div>
//   );
// }

import type {
  ReactNode,
} from "react";

import {
  redirect,
} from "next/navigation";

import {
  requireSession,
} from "@/lib/permissions";

import {
  AdminNavigation,
} from "@/components/admin/admin-navigation";

import {
  SignOutButton,
} from "@/components/auth/sign-out-button";

type AdminLayoutProps = {
  children: ReactNode;
};

export default async function AdminLayout({
  children,
}: AdminLayoutProps) {
  let session;

  try {
    session =
      await requireSession();
  } catch {
    redirect(
      "/login?callbackUrl=/admin"
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="border-b bg-white">
        <div className="flex min-h-16 items-center justify-between px-6">
          <div>
            <p className="font-semibold">
              Uganda HIV Research Repository
            </p>

            <p className="text-xs text-gray-500">
              Administration
            </p>
          </div>

          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-sm font-medium">
                {session.user.name}
              </p>

              <p className="text-xs text-gray-500">
                {session.user.role}
              </p>
            </div>

            <SignOutButton />
          </div>
        </div>
      </header>

      <div className="grid min-h-[calc(100vh-4rem)] grid-cols-[240px_1fr]">
        <aside className="border-r bg-white p-4">
          <AdminNavigation
            role={
              session.user.role
            }
          />
        </aside>

        <main className="min-w-0 p-6">
          {children}
        </main>
      </div>
    </div>
  );
}

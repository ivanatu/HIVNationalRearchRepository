// // ============================================================
// // Middleware — Protect all /admin/* routes
// // Redirects unauthenticated users to /admin/login
// // ============================================================
// import { NextRequest, NextResponse } from "next/server";
// import { getIronSession } from "iron-session";
// import { sessionOptions } from "@/lib/auth/session";
// import { SessionUser } from "@/lib/types";

// export async function middleware(req: NextRequest) {
//   const { pathname } = req.nextUrl;

//   // Only protect /admin routes (except /admin/login)
//   if (pathname.startsWith("/admin") && pathname !== "/admin/login") {
//     // Pass req + a NextResponse so iron-session has a writable cookie interface
//     const res = NextResponse.next();
//     const session = await getIronSession<SessionUser>(req, res, sessionOptions);

//     if (!session.isLoggedIn) {
//       const loginUrl = new URL("/admin/login", req.url);
//       loginUrl.searchParams.set("from", pathname);
//       return NextResponse.redirect(loginUrl);
//     }
//   }

//   return NextResponse.next();
// }

// export const config = {
//   matcher: ["/admin/:path*"],
// };


// export {
//   default,
// } from "next-auth/middleware";

// export const config = {
//   matcher: [
//     "/admin/:path*",
//   ],
// };
import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";

export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Allow the login page
  if (pathname === "/admin/login") {
    return NextResponse.next();
  }

  // Only protect /admin routes
  if (pathname.startsWith("/admin")) {
    const token = await getToken({
      req,
      secret: process.env.NEXTAUTH_SECRET,
    });

    if (!token) {
      const loginUrl = new URL("/admin/login", req.url);
      loginUrl.searchParams.set("from", pathname);

      return NextResponse.redirect(loginUrl);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*"],
};

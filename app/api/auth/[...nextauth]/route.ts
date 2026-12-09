// // ============================================================
// // Auth — Login Route Handler
// // POST /api/auth/login
// // ============================================================
// import { NextRequest, NextResponse } from "next/server";
// import { getSession, getAdminCredentials } from "@/lib/auth/session";

// export async function POST(req: NextRequest) {
//   try {
//     const { username, password } = await req.json();
//     const creds = getAdminCredentials();

//     if (username !== creds.username || password !== creds.password) {
//       return NextResponse.json(
//         { error: "Invalid credentials" },
//         { status: 401 }
//       );
//     }

//     const session = await getSession();
//     session.username = username;
//     session.isLoggedIn = true;
//     await session.save();

//     return NextResponse.json({ success: true });
//   } catch {
//     return NextResponse.json({ error: "Server error" }, { status: 500 });
//   }
// }

import NextAuth from "next-auth";

import { authOptions }
  from "@/lib/auth";

const handler =
  NextAuth(authOptions);

export {
  handler as GET,
  handler as POST,
};
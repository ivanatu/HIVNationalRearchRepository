// ============================================================
// Auth Session — iron-session configuration
// Phase 1: Cookie-based session for admin authentication
// ============================================================
import { getIronSession, IronSession, SessionOptions } from "iron-session";
import { cookies } from "next/headers";
import { SessionUser } from "@/lib/types";

export const sessionOptions: SessionOptions = {
  password: process.env.SESSION_SECRET as string,
  cookieName: "agri_energy_admin_session",
  cookieOptions: {
    secure: process.env.NODE_ENV === "production",
    httpOnly: true,
    sameSite: "lax",
    maxAge: 60 * 60 * 8, // 8 hours
  },
};

export async function getSession(): Promise<IronSession<SessionUser>> {
  const cookieStore = await cookies();
  const session = await getIronSession<SessionUser>(cookieStore, sessionOptions);
  return session;
}

export async function requireAdminSession(): Promise<SessionUser> {
  const session = await getSession();
  if (!session.isLoggedIn || !session.username) {
    throw new Error("Unauthorized");
  }
  return { username: session.username, isLoggedIn: true };
}

export function getAdminCredentials() {
  return {
    username: process.env.ADMIN_USERNAME as string,
    password: process.env.ADMIN_PASSWORD as string,
  };
}

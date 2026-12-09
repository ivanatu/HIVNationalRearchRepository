import { AuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";

import User from "@/models/User";
import { connectDB } from "@/lib/mongodb";
import { UserRole } from "@/lib/permissions";

export const authOptions: AuthOptions = {
  providers: [
    CredentialsProvider({
      name: "Credentials",

      credentials: {
        email: {},
        password: {},
      },

      async authorize(credentials) {
        await connectDB();

        const user = await User.findOne({
          email: credentials?.email,
        });

        if (!user) {
          return null;
        }

        const valid =
          await bcrypt.compare(
            credentials!.password,
            user.passwordHash
          );

        if (!valid) {
          return null;
        }

        return {
          id: user.id,
          email: user.email,
          role: user.role,
          name: user.name,
          active: user.active,
        };
      },
    }),
  ],

  session: {
    strategy: "jwt",
  },

  // callbacks: {
  //   async jwt({ token, user }) {
  //     if (user) {
  //       token.role = (user as any).role;
  //     }

  //     return token;
  //   },

  //   async session({ session, token }) {
  //     (session.user as any).role =
  //       token.role;

  //     return session;
  //   },
  // },
  callbacks: {
  async jwt({ token, user }) {
    if (user) {
      token.id = user.id;
      token.role = user.role;
      token.active = user.active;
    }

    return token;
  },

  async session({ session, token }) {
    if (session.user) {
      session.user.id =
        String(token.id || "");

      session.user.role =
        token.role as UserRole;
      session.user.active = token.active as boolean;
    }

    return session;
  },
},

  secret:
    process.env.NEXTAUTH_SECRET,
};
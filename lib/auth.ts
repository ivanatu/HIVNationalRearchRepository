import type {
  NextAuthOptions,
  User as NextAuthUser,
} from "next-auth";

import CredentialsProvider from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";
import bcrypt from "bcryptjs";

import { connectDB } from "@/lib/mongodb";

import User, {
  type UserRole,
} from "@/models/User";

function normalizeEmail(
  email: string | null | undefined
) {
  return email
    ?.trim()
    .toLowerCase();
}

function isAllowedRole(
  role: unknown
): role is UserRole {
  return [
    "SUPER_ADMIN",
    "ADMIN",
    "EDITOR",
    "REVIEWER",
  ].includes(String(role));
}

function getGoogleDefaultRole(): UserRole {
  const configuredRole =
    process.env.GOOGLE_DEFAULT_ROLE;

  return isAllowedRole(configuredRole)
    ? configuredRole
    : "REVIEWER";
}

function googleAutoApproveEnabled() {
  return (
    process.env.GOOGLE_AUTO_APPROVE ===
    "true"
  );
}

export const authOptions: NextAuthOptions = {
  session: {
    strategy: "jwt",
    maxAge: 8 * 60 * 60,
  },

  pages: {
    signIn: "/login",
    error: "/login",
  },

  providers: [
    CredentialsProvider({
      name: "Email and password",

      credentials: {
        email: {
          label: "Email",
          type: "email",
          placeholder: "admin@example.com",
        },

        password: {
          label: "Password",
          type: "password",
        },
      },

      async authorize(credentials) {
        const email = normalizeEmail(
          credentials?.email
        );

        const password =
          credentials?.password;

        if (!email || !password) {
          return null;
        }

        await connectDB();

        const user =
          await User.findOne({
            email,
          }).select("+passwordHash");

        if (
          !user ||
          !user.active ||
          !user.passwordHash
        ) {
          return null;
        }

        const validPassword =
          await bcrypt.compare(
            password,
            user.passwordHash
          );

        if (!validPassword) {
          return null;
        }

        if (
          !user.authProviders.includes(
            "credentials"
          )
        ) {
          user.authProviders.push(
            "credentials"
          );
        }

        user.lastLoginAt = new Date();

        await user.save();

        return {
          id: user._id.toString(),
          name: user.name,
          email: user.email,
          image: user.image || null,
          role: user.role,
          active: user.active,
        };
      },
    }),

    GoogleProvider({
      clientId:
        process.env.GOOGLE_CLIENT_ID ??
        "",

      clientSecret:
        process.env
          .GOOGLE_CLIENT_SECRET ?? "",

      authorization: {
        params: {
          prompt: "select_account",
          access_type: "offline",
          response_type: "code",
        },
      },
    }),
  ],

  callbacks: {
    async signIn({
      user,
      account,
      profile,
    }) {
      if (
        account?.provider ===
        "credentials"
      ) {
        return true;
      }

      if (
        account?.provider !== "google"
      ) {
        return false;
      }

      const email = normalizeEmail(
        user.email
      );

      if (!email) {
        return false;
      }

      /*
       * Google provides email_verified in
       * the OAuth profile.
       */
      const googleProfile =
        profile as
          | {
              email_verified?: boolean;
              picture?: string;
              name?: string;
            }
          | undefined;

      if (
        googleProfile?.email_verified !==
        true
      ) {
        return false;
      }

      await connectDB();

      let databaseUser =
        await User.findOne({
          email,
        });

      if (!databaseUser) {
        databaseUser =
          await User.create({
            name:
              googleProfile?.name ||
              user.name ||
              email.split("@")[0],

            email,

            image:
              googleProfile?.picture ||
              user.image ||
              "",

            role:
              getGoogleDefaultRole(),

            /*
             * Set GOOGLE_AUTO_APPROVE=false
             * to require an administrator to
             * activate new Google users.
             */
            active:
              googleAutoApproveEnabled(),

            authProviders: [
              "google",
            ],

            emailVerifiedAt:
              new Date(),

            lastLoginAt:
              new Date(),
          });

        /*
         * Return false if new Google users
         * require administrator approval.
         */
        if (!databaseUser.active) {
          return false;
        }
      } else {
        if (!databaseUser.active) {
          return false;
        }

        if (
          !databaseUser.authProviders.includes(
            "google"
          )
        ) {
          databaseUser.authProviders.push(
            "google"
          );
        }

        /*
         * Update Google profile fields but
         * do not replace an existing name
         * with an empty value.
         */
        if (
          googleProfile?.name ||
          user.name
        ) {
          databaseUser.name =
            googleProfile?.name ||
            user.name ||
            databaseUser.name;
        }

        if (
          googleProfile?.picture ||
          user.image
        ) {
          databaseUser.image =
            googleProfile?.picture ||
            user.image ||
            databaseUser.image;
        }

        databaseUser.emailVerifiedAt =
          databaseUser.emailVerifiedAt ||
          new Date();

        databaseUser.lastLoginAt =
          new Date();

        await databaseUser.save();
      }

      /*
       * Attach database values to the
       * NextAuth user for the JWT callback.
       */
      user.id =
        databaseUser._id.toString();

      (
        user as NextAuthUser & {
          role: UserRole;
          active: boolean;
        }
      ).role = databaseUser.role;

      (
        user as NextAuthUser & {
          role: UserRole;
          active: boolean;
        }
      ).active =
        databaseUser.active;

      return true;
    },

    async jwt({
      token,
      user,
      account,
    }) {
      /*
       * On initial sign-in, copy the values
       * returned from authorize/signIn.
       */
      if (user) {
        token.id = user.id;

        token.role =
          (
            user as NextAuthUser & {
              role?: UserRole;
            }
          ).role ?? "REVIEWER";

        token.active =
          (
            user as NextAuthUser & {
              active?: boolean;
            }
          ).active ?? true;
      }

      /*
       * OAuth providers may not always pass
       * the MongoDB ID into this callback.
       * Resolve the database user by email
       * during initial OAuth sign-in.
       */
      if (
        account?.provider === "google" &&
        token.email
      ) {
        await connectDB();

        const databaseUser =
          await User.findOne({
            email: normalizeEmail(
              token.email
            ),
          }).lean();

        if (databaseUser) {
          token.id =
            databaseUser._id.toString();

          token.role =
            databaseUser.role;

          token.active =
            databaseUser.active;

          token.picture =
            databaseUser.image ||
            token.picture;
        }
      }

      return token;
    },

    async session({
      session,
      token,
    }) {
      if (session.user) {
        session.user.id =
          String(token.id || "");

        session.user.role =
          isAllowedRole(token.role)
            ? token.role
            : "REVIEWER";

        session.user.active =
          token.active !== false;

        if (token.picture) {
          session.user.image =
            String(token.picture);
        }
      }

      return session;
    },
  },

  events: {
    async signOut({ token }) {
      if (
        process.env.NODE_ENV ===
        "development"
      ) {
        console.log(
          "User signed out:",
          token.email
        );
      }
    },
  },

  secret:
    process.env.NEXTAUTH_SECRET,

  debug:
    process.env.NODE_ENV ===
    "development",
};
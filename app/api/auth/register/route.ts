import bcrypt from "bcryptjs";

import User from "@/models/User";
import { connectDB } from "@/lib/mongodb";
import { registerAccountSchema } from "@/lib/validators/registration";
import { messageResponse } from "@/lib/api/responses";
import { withApiHandler } from "@/lib/api/route-handler";
import { ConflictError } from "@/lib/api/errors";

function isDuplicateKeyError(
  error: unknown
): error is { code: number } {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: number }).code === 11000
  );
}

export const POST = withApiHandler(
  async (request: Request) => {
    const body = await request.json();
    const validated =
      registerAccountSchema.parse(body);

    await connectDB();

    const existingUser =
      await User.exists({
        email: validated.email,
      });

    if (existingUser) {
      throw new ConflictError(
        "An account with this email address already exists. Please sign in instead.",
        { field: "email" }
      );
    }

    await User.create({
      name: validated.name,
      email: validated.email,
      passwordHash: await bcrypt.hash(
        validated.password,
        12
      ),
      role: "SUBMITTER",
      active: true,
      authProviders: ["credentials"],
      emailVerifiedAt: null,
    }).catch((error: unknown) => {
      if (isDuplicateKeyError(error)) {
        throw new ConflictError(
          "An account with this email address already exists. Please sign in instead.",
          { field: "email" }
        );
      }

      throw error;
    });

    return messageResponse(
      "Your account has been created. You can now sign in."
    );
  }
);

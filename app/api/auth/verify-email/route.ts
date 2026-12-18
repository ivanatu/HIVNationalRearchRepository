import { createHash } from "node:crypto";

import EmailVerificationToken from "@/models/EmailVerificationToken";
import User from "@/models/User";
import { connectDB } from "@/lib/mongodb";
import { BadRequestError } from "@/lib/api/errors";
import { messageResponse } from "@/lib/api/responses";
import { withApiHandler } from "@/lib/api/route-handler";
import { emailVerificationSchema } from "@/lib/validators/registration";

function hashToken(token: string) {
  return createHash("sha256")
    .update(token)
    .digest("hex");
}

export const POST = withApiHandler(
  async (request: Request) => {
    const body = await request.json();
    const { token } =
      emailVerificationSchema.parse(body);

    await connectDB();

    const verification =
      await EmailVerificationToken.findOne({
        tokenHash: hashToken(token),
        expiresAt: { $gt: new Date() },
      });

    if (!verification) {
      throw new BadRequestError(
        "This confirmation link is invalid or has expired. Please create your account again."
      );
    }

    const user = await User.findOneAndUpdate(
      {
        _id: verification.userId,
        emailVerifiedAt: null,
      },
      {
        $set: {
          emailVerifiedAt: new Date(),
          active: true,
        },
      },
      {
        returnDocument: "after",
      }
    );

    if (!user) {
      throw new BadRequestError(
        "This confirmation link is invalid or has already been used."
      );
    }

    await EmailVerificationToken.deleteOne({
      _id: verification._id,
    });

    return messageResponse(
      "Your email is confirmed and your account is now active."
    );
  }
);

import bcrypt from "bcryptjs";

import User from "@/models/User";

import {
  connectDB,
} from "@/lib/mongodb";

import {
  requireSession,
} from "@/lib/permissions";

import {
  changePasswordSchema,
} from "@/lib/validators/user";

import {
  BadRequestError,
  NotFoundError,
} from "@/lib/api/errors";

import {
  messageResponse,
} from "@/lib/api/responses";

import {
  withApiHandler,
} from "@/lib/api/route-handler";

import {
  logAudit,
} from "@/lib/audit";

export const POST =
  withApiHandler(
    async (
      request: Request
    ) => {
      const session =
        await requireSession();

      await connectDB();

      const body =
        await request.json();

      const validated =
        changePasswordSchema
          .parse(body);

      const user =
        await User.findById(
          session.user.id
        ).select("+passwordHash");

      if (!user) {
        throw new NotFoundError(
          "User account not found"
        );
      }

      const currentPasswordValid =
        await bcrypt.compare(
          validated.currentPassword,
          user.passwordHash
        );

      if (
        !currentPasswordValid
      ) {
        throw new BadRequestError(
          "Current password is incorrect",
          {
            field:
              "currentPassword",
          }
        );
      }

      user.passwordHash =
        await bcrypt.hash(
          validated.newPassword,
          12
        );

      user.passwordChangedAt =
        new Date();

      await user.save();

      await logAudit({
        entity: "User",
        entityId:
          user._id.toString(),
        action:
          "PASSWORD_CHANGE",
        userId:
          session.user.id,
        userEmail:
          session.user.email || "",
      });

      return messageResponse(
        "Password changed successfully"
      );
    }
  );
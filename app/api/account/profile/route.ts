import User from "@/models/User";

import {
  connectDB,
} from "@/lib/mongodb";

import {
  requireSession,
} from "@/lib/permissions";

import {
  NotFoundError,
} from "@/lib/api/errors";

import {
  successResponse,
} from "@/lib/api/responses";

import {
  transformDocument,
} from "@/lib/api/transformers";

import {
  withApiHandler,
} from "@/lib/api/route-handler";

export const GET =
  withApiHandler(
    async () => {
      const session =
        await requireSession();

      await connectDB();

      const user =
        await User.findById(
          session.user.id
        )
          .select(
            "-passwordHash"
          )
          .lean();

      if (!user) {
        throw new NotFoundError(
          "User account not found"
        );
      }

      return successResponse(
        transformDocument(user)
      );
    }
  );
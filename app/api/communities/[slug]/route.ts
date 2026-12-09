import CommunityModel from "@/models/Community";

import {
  connectDB,
} from "@/lib/mongodb";

import {
  requireRole,
} from "@/lib/permissions";

import {
  updateCommunitySchema,
} from "@/lib/validators/community";

import {
  NotFoundError,
} from "@/lib/api/errors";

import {
  messageResponse,
  successResponse,
} from "@/lib/api/responses";

import {
  withApiHandler,
} from "@/lib/api/route-handler";

import {
  getCommunityBySlug,
} from "@/lib/data/communities";

import {
  logAudit,
} from "@/lib/audit";

type CommunitySlugContext = {
  params: Promise<{
    slug: string;
  }>;
};

export const GET =
  withApiHandler(
    async (
      _request: Request,
      context: CommunitySlugContext
    ) => {
      const { slug } =
        await context.params;

      const community =
        await getCommunityBySlug(
          slug
        );

      if (!community) {
        throw new NotFoundError(
          "Community not found"
        );
      }

      return successResponse(
        community
      );
    }
  );

export const PUT =
  withApiHandler(
    async (
      request: Request,
      context: CommunitySlugContext
    ) => {
      const session =
        await requireRole([
          "SUPER_ADMIN",
          "ADMIN",
          "EDITOR",
        ]);

      await connectDB();

      const { slug } =
        await context.params;

      const existing =
        await CommunityModel.findOne({
          slug,
        });

      if (!existing) {
        throw new NotFoundError(
          "Community not found"
        );
      }

      const body =
        await request.json();

      const validated =
        updateCommunitySchema.parse(
          body
        );

      const updatePayload:
        Record<string, unknown> = {
          ...validated,
        };

      delete updatePayload.slug;
      delete updatePayload.id;
      delete updatePayload.createdAt;
      delete updatePayload.updatedAt;

      await CommunityModel.updateOne(
        {
          _id: existing._id,
        },
        {
          $set: updatePayload,
        },
        {
          runValidators: true,
        }
      );

      await logAudit({
        entity: "Community",
        entityId:
          existing._id.toString(),
        action: "UPDATE",
        userId:
          session.user.id,
        userEmail:
          session.user.email || "",
        changes: validated,
      });

      const updated =
        await getCommunityBySlug(
          slug
        );

      return successResponse(
        updated,
        {
          message:
            "Community updated successfully",
        }
      );
    }
  );

export const PATCH = PUT;

export const DELETE =
  withApiHandler(
    async (
      _request: Request,
      context: CommunitySlugContext
    ) => {
      const session =
        await requireRole([
          "SUPER_ADMIN",
          "ADMIN",
        ]);

      await connectDB();

      const { slug } =
        await context.params;

      const deleted =
        await CommunityModel.findOneAndDelete({
          slug,
        });

      if (!deleted) {
        throw new NotFoundError(
          "Community not found"
        );
      }

      await logAudit({
        entity: "Community",
        entityId:
          deleted._id.toString(),
        action: "DELETE",
        userId:
          session.user.id,
        userEmail:
          session.user.email || "",
        changes: {
          slug: deleted.slug,
          name: deleted.name,
        },
      });

      return messageResponse(
        "Community deleted successfully"
      );
    }
  );
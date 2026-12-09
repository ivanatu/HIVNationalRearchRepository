import { connectDB } from "@/lib/mongodb";
import ResourceModel from "@/models/Resource";

import {
  requireRole,
} from "@/lib/permissions";

import {
  NotFoundError,
} from "@/lib/api/errors";

import {
  successResponse,
} from "@/lib/api/responses";

import {
  withApiHandler,
} from "@/lib/api/route-handler";

import {
  rejectResourceSchema,
} from "@/lib/validators/resource-workflow";

import {
  assertResourceTransition,
} from "@/lib/workflow/resource-workflow";

import {
  createResourceHistoryItem,
} from "@/lib/workflow/add-resource-history";

import {
  getResourceBySlug,
} from "@/lib/data/resources";

type RouteContext = {
  params: Promise<{
    slug: string;
  }>;
};

export const POST =
  withApiHandler(
    async (
      request: Request,
      context: RouteContext
    ) => {
      const session =
        await requireRole([
          "SUPER_ADMIN",
          "ADMIN",
          "REVIEWER",
        ]);

      await connectDB();

      const { slug } =
        await context.params;

      const resource =
        await ResourceModel.findOne({
          slug,
        });

      if (!resource) {
        throw new NotFoundError(
          "Resource not found"
        );
      }

      const body =
        await request.json();

      const { reason } =
        rejectResourceSchema.parse(
          body
        );

      const currentStatus =
        resource.workflowStatus;

      assertResourceTransition(
        currentStatus,
        "REJECTED"
      );

      resource.workflowStatus =
        "REJECTED";

      resource.rejectedBy =
        session.user.id;

      resource.rejectedAt =
        new Date();

      resource.rejectionReason =
        reason;

      resource.published = false;

      resource.workflowHistory.push(
        createResourceHistoryItem({
          action: "REJECTED",
          fromStatus:
            currentStatus,
          toStatus: "REJECTED",
          note: reason,
          actor: session.user,
        })
      );

      await resource.save();

      const updated =
        await getResourceBySlug(
          slug
        );

      return successResponse(
        updated,
        {
          message:
            "Resource rejected and returned for correction.",
        }
      );
    }
  );
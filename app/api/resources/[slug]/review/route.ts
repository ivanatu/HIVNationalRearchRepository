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
  workflowNoteSchema,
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
        await request
          .json()
          .catch(() => ({}));

      const { note } =
        workflowNoteSchema.parse(body);

      const currentStatus =
        resource.workflowStatus;

      assertResourceTransition(
        currentStatus,
        "UNDER_REVIEW"
      );

      resource.workflowStatus =
        "UNDER_REVIEW";

      resource.reviewedBy =
        session.user.id;

      resource.reviewedAt =
        new Date();

      resource.reviewNotes = note;

      resource.workflowHistory.push(
        createResourceHistoryItem({
          action:
            "REVIEW_STARTED",
          fromStatus:
            currentStatus,
          toStatus:
            "UNDER_REVIEW",
          note,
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
            "Resource review started.",
        }
      );
    }
  );
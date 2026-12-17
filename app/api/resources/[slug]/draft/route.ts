import { connectDB } from "@/lib/mongodb";
import ResourceModel from "@/models/Resource";

import {
  requireRole,
} from "@/lib/permissions";

import {
  NotFoundError,
  ForbiddenError,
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
          "EDITOR",
          "REVIEWER",
          "SUBMITTER",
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

      if (
        session.user.role === "SUBMITTER" &&
        resource.createdBy?.toString() !== session.user.id &&
        resource.submittedBy?.toString() !== session.user.id
      ) {
        throw new ForbiddenError(
          "You can only modify resources created by you."
        );
      }

      if (
        session.user.role === "SUBMITTER" &&
        (resource.published ||
          resource.workflowStatus === "PUBLISHED")
      ) {
        throw new ForbiddenError(
          "Published resources cannot be modified."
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
        "DRAFT"
      );

      resource.workflowStatus =
        "DRAFT";

      resource.published = false;

      resource.workflowHistory.push(
        createResourceHistoryItem({
          action:
            "RETURNED_TO_DRAFT",
          fromStatus:
            currentStatus,
          toStatus: "DRAFT",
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
            "Resource returned to draft.",
        }
      );
    }
  );
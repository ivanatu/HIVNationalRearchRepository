import {
  connectDB,
} from "@/lib/mongodb";

import ResourceModel from "@/models/Resource";
import CommunityModel from "@/models/Community";
import TaxonomyModel from "@/models/Taxonomy";

import {
  requireRole,
} from "@/lib/permissions";

import {
  updateResourceSchema,
} from "@/lib/validators/resource";

import {
  ForbiddenError,
  NotFoundError,
  ValidationError,
} from "@/lib/api/errors";

import {
  messageResponse,
  successResponse,
} from "@/lib/api/responses";

import {
  withApiHandler,
} from "@/lib/api/route-handler";

import {
  getResourceBySlug,
} from "@/lib/data/resources";

import {
  logAudit,
} from "@/lib/audit";
import { createResourceHistoryItem } from "@/lib/workflow/add-resource-history";
import { deleteFile } from "@/lib/storage";

type ResourceRouteContext = {
  params: Promise<{
    slug: string;
  }>;
};

function parsePublicationDate(
  value?: string
): Date | null {
  if (!value) {
    return null;
  }

  const date = new Date(value);

  return Number.isNaN(
    date.getTime()
  )
    ? null
    : date;
}

export const GET =
  withApiHandler(
    async (
      _request: Request,
      context: ResourceRouteContext
    ) => {
      const { slug } =
        await context.params;

      const resource =
        await getResourceBySlug(
          slug
        );

      if (!resource) {
        throw new NotFoundError(
          "Resource not found"
        );
      }

      return successResponse(
        resource
      );
    }
  );

export const PUT =
  withApiHandler(
    async (
      request: Request,
      context: ResourceRouteContext
    ) => {
      const session =
        await requireRole([
          "SUPER_ADMIN",
          "ADMIN",
          "EDITOR",
          "SUBMITTER",
        ]);

      await connectDB();

      const { slug } =
        await context.params;

      const existing =
        await ResourceModel.findOne({
          slug,
        });

      if (!existing) {
        throw new NotFoundError(
          "Resource not found"
        );
      }

      if (
        session.user.role === "SUBMITTER" &&
        existing.createdBy?.toString() !== session.user.id &&
        existing.submittedBy?.toString() !== session.user.id
      ) {
        throw new ForbiddenError(
          "You can only edit resources created by you."
        );
      }

      if (
        session.user.role === "SUBMITTER" &&
        (existing.published ||
          existing.workflowStatus === "PUBLISHED")
      ) {
        throw new ForbiddenError(
          "Published resources cannot be edited."
        );
      }

      const body =
        await request.json();

      const validated =
        updateResourceSchema.parse(
          body
        );

      if (validated.thematicArea !== undefined) {
        const taxonomy = await TaxonomyModel.findOne()
          .select("thematicAreas")
          .lean();
        const validThematicArea = taxonomy?.thematicAreas.some(
          (area: { slug: string }) => area.slug === validated.thematicArea
        );
        if (!validThematicArea) {
          throw new ValidationError("Select a valid thematic area.");
        }
      }

      if (
        validated.communityId &&
        !(await CommunityModel.exists({ slug: validated.communityId }))
      ) {
        throw new ValidationError("Select a valid community.");
      }

      const updatePayload:
        Record<string, unknown> = {
        ...validated,
      };

      if (validated.abstract !== undefined) {
        updatePayload.summary = validated.abstract;
      }

      if (validated.dateOfIssue !== undefined) {
        const dateOfIssue = parsePublicationDate(
          validated.dateOfIssue
        );
        updatePayload.dateOfIssue = dateOfIssue;
        updatePayload.publicationDate = dateOfIssue;
      }

      if (
        validated.publicationDate !==
        undefined &&
        validated.dateOfIssue === undefined
      ) {
        updatePayload.publicationDate =
          parsePublicationDate(
            validated.publicationDate
          );
      }

      delete updatePayload.id;
      delete updatePayload.slug;
      delete updatePayload.createdAt;
      delete updatePayload.updatedAt;

      delete updatePayload.published;
      delete updatePayload.workflowStatus;

      delete updatePayload.submittedBy;
      delete updatePayload.submittedAt;

      delete updatePayload.reviewedBy;
      delete updatePayload.reviewedAt;

      delete updatePayload.approvedBy;
      delete updatePayload.approvedAt;

      delete updatePayload.rejectedBy;
      delete updatePayload.rejectedAt;

      delete updatePayload.publishedBy;
      delete updatePayload.publishedAt;

      delete updatePayload.reviewNotes;
      delete updatePayload.rejectionReason;
      delete updatePayload.workflowHistory;

      delete updatePayload.file;
      delete updatePayload.fileUrl;

      const historyItem =
        createResourceHistoryItem({
          action: "UPDATED",
          fromStatus:
            existing.workflowStatus ?? "DRAFT",
          toStatus:
            existing.workflowStatus ?? "DRAFT",
          note:
            "Resource metadata updated.",
          actor: session.user,
        });

            if (
      Object.keys(updatePayload).length === 0
    ) {
      return successResponse(
        await getResourceBySlug(slug),
        {
          message:
            "No resource changes were submitted.",
        }
      );
    }

      await ResourceModel.updateOne(
        {
          _id: existing._id,
        },
        {
          $set: updatePayload,
          $push: {
            workflowHistory: historyItem,
          },
        },
        {
          runValidators: true,
        }
      );
      await logAudit({
        entity: "Resource",
        entityId:
          existing._id.toString(),
        action: "UPDATE",
        userId:
          session.user.id,
        userEmail:
          session.user.email ?? "",
        changes: validated,
      });

      const updated =
        await getResourceBySlug(
          slug
        );

      return successResponse(
        updated,
        {
          message:
            "Resource updated successfully",
        }
      );
    }
  );

export const PATCH = PUT;

export const DELETE =
  withApiHandler(
    async (
      _request: Request,
      context: ResourceRouteContext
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

      const existing =
        await ResourceModel.findOne({
          slug,
        });

      if (!existing) {
        throw new NotFoundError(
          "Resource not found."
        );
      }

      if (
        session.user.role === "SUBMITTER" &&
        (existing.published ||
          existing.workflowStatus === "PUBLISHED")
      ) {
        throw new ForbiddenError(
          "Published resources cannot be deleted."
        );
      }

      const elevatedRoles = [
        "SUPER_ADMIN",
        "ADMIN",
        "EDITOR",
      ];

      const isElevated =
        elevatedRoles.includes(
          session.user.role
        );

      const isOwner =
        existing.createdBy
          ?.toString() ===
        session.user.id;

      if (
        !isElevated &&
        !isOwner
      ) {
        throw new ForbiddenError(
          "You do not have permission to delete this resource."
        );
      }

      const deletableStatuses = [
        "DRAFT",
        "REJECTED",
      ];

      if (
        !isElevated &&
        !deletableStatuses.includes(
          existing.workflowStatus
        )
      ) {
        throw new ForbiddenError(
          "Only draft or rejected resources can be deleted."
        );
      }

      if (
        existing.workflowStatus ===
          "PUBLISHED" &&
        ![
          "SUPER_ADMIN",
          "ADMIN",
        ].includes(
          session.user.role
        )
      ) {
        throw new ForbiddenError(
          "Only administrators can delete published resources."
        );
      }

      // Save the storage key before deleting
      // the MongoDB document.
      const fileKey =
        existing.file?.key;

      await ResourceModel.deleteOne({
        _id: existing._id,
      });

      // Delete the physical file after the
      // Resource record has been deleted.
      if (fileKey) {
        await deleteFile(
          fileKey
        ).catch((error) => {
          console.error(
            "Failed to delete stored resource file:",
            error
          );
        });
      }

      return successResponse(
        {
          slug,
        },
        {
          message:
            "Resource deleted successfully.",
        }
      );
    }
  );
export const runtime = "nodejs";

import {
  connectDB,
} from "@/lib/mongodb";

import ResourceModel from "@/models/Resource";

import {
  requireRole,
} from "@/lib/permissions";

import {
  ForbiddenError,
  NotFoundError,
  ValidationError,
} from "@/lib/api/errors";

import {
  successResponse,
} from "@/lib/api/responses";

import {
  withApiHandler,
} from "@/lib/api/route-handler";

import {
  validateUploadedFile,
} from "@/lib/storage/file-validation";

import {
  deleteFile,
  saveFile,
} from "@/lib/storage";

import {
  getResourceBySlug,
} from "@/lib/data/resources";

import {
  createResourceHistoryItem,
} from "@/lib/workflow/add-resource-history";
import {
  RESOURCE_FILE_TYPES,
} from "@/lib/resource-constants";

type RouteContext = {
  params: Promise<{
    slug: string;
  }>;
};

function canManageResource(
  resource: {
    createdBy?: {
      toString(): string;
    } | null;

    workflowStatus: string;
  },
  user: {
    id: string;
    role: string;
  }
): boolean {
  const elevatedRoles = [
    "SUPER_ADMIN",
    "ADMIN",
    "EDITOR",
  ];

  if (
    elevatedRoles.includes(
      user.role
    )
  ) {
    return true;
  }

  const isOwner =
    resource.createdBy
      ?.toString() === user.id;

  const editableStatuses = [
    "DRAFT",
    "REJECTED",
  ];

  return (
    isOwner &&
    editableStatuses.includes(
      resource.workflowStatus
    )
  );
}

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
          // "SUBMITTER",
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
          "Resource not found."
        );
      }

      if (
        !canManageResource(
          resource,
          session.user
        )
      ) {
        throw new ForbiddenError(
          "You cannot replace the file attached to this resource."
        );
      }

      const formData =
        await request.formData();

      const fileType = formData.get("fileType");
      if (
        typeof fileType !== "string" ||
        !RESOURCE_FILE_TYPES.some((allowedType) => allowedType === fileType)
      ) {
        throw new ValidationError(
          "Select a valid file type before uploading."
        );
      }

      const uploadedFile =
        formData.get("file");

      if (
        !(uploadedFile instanceof File)
      ) {
        throw new ValidationError(
          "Please select a file to upload."
        );
      }

      const validation =
        validateUploadedFile(
          uploadedFile
        );

      if (!validation.valid) {
        throw new ValidationError(
          validation.error ??
            "The uploaded file is invalid."
        );
      }

      const previousFileKey =
        resource.file?.key;

      const storedFile =
        await saveFile(
          uploadedFile,
          `resources/${resource.slug}`
        );

      resource.file = {
        ...storedFile,
        fileType,

        uploadedBy:
          session.user.id,

        uploadedAt:
          new Date(),
      };

      resource.fileUrl =
        storedFile.url;

      resource.updatedBy =
        session.user.id;

      resource.workflowHistory.push(
        createResourceHistoryItem({
          action: "UPDATED",

          fromStatus:
            resource.workflowStatus,

          toStatus:
            resource.workflowStatus,

          note:
            `Uploaded file: ${uploadedFile.name}`,

          actor:
            session.user,
        })
      );

      await resource.save();

      if (
        previousFileKey &&
        previousFileKey !==
          storedFile.key
      ) {
        await deleteFile(
          previousFileKey
        ).catch((error) => {
          console.error(
            "Failed to delete previous resource file:",
            error
          );
        });
      }

      const updatedResource =
        await getResourceBySlug(
          slug
        );

      return successResponse(
        updatedResource,
        {
          message:
            "Resource file uploaded successfully.",
        }
      );
    }
  );

export const DELETE =
  withApiHandler(
    async (
      _request: Request,
      context: RouteContext
    ) => {
      const session =
        await requireRole([
          "SUPER_ADMIN",
          "ADMIN",
          "EDITOR",
          "REVIEWER",
          // "SUBMITTER",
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
          "Resource not found."
        );
      }

      if (
        !canManageResource(
          resource,
          session.user
        )
      ) {
        throw new ForbiddenError(
          "You cannot remove the file attached to this resource."
        );
      }

      const fileKey =
        resource.file?.key;

      if (!fileKey) {
        return successResponse(
          await getResourceBySlug(
            slug
          ),
          {
            message:
              "The resource does not have an uploaded file.",
          }
        );
      }

      resource.file =
        undefined;

      resource.fileUrl = "";

      resource.updatedBy =
        session.user.id;

      resource.workflowHistory.push(
        createResourceHistoryItem({
          action: "UPDATED",

          fromStatus:
            resource.workflowStatus,

          toStatus:
            resource.workflowStatus,

          note:
            "Removed the attached resource file.",

          actor:
            session.user,
        })
      );

      await resource.save();

      await deleteFile(
        fileKey
      ).catch((error) => {
        console.error(
          "Failed to delete stored resource file:",
          error
        );
      });

      return successResponse(
        await getResourceBySlug(
          slug
        ),
        {
          message:
            "Resource file removed successfully.",
        }
      );
    }
  );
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

import { requireSession } from "@/lib/permissions";
import { createSignedFileUrl } from "@/lib/storage/signed-url";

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
          "You cannot add files to this resource."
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

      const storedFile =
        await saveFile(
          uploadedFile,
          `resources/${resource.slug}`
        );

      resource.files.push({
        ...storedFile,
        fileType,

        uploadedBy:
          session.user.id,

        uploadedAt:
          new Date(),
      });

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
            `Added file: ${uploadedFile.name}`,

          actor:
            session.user,
        })
      );

      await resource.save();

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
      request: Request,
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

      const requestedKey =
        new URL(request.url).searchParams.get("key");
      const fileKey =
        requestedKey ?? resource.file?.key;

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

      const fileIndex = resource.files.findIndex(
        (file: { key: string }) => file.key === fileKey
      );
      const removingLegacyFile =
        resource.file?.key === fileKey;

      if (fileIndex >= 0) {
        resource.files.splice(fileIndex, 1);
      } else if (removingLegacyFile) {
        resource.file = undefined;
        resource.fileUrl = "";
      } else {
        throw new NotFoundError(
          "The requested resource file was not found."
        );
      }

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
            `Removed resource file: ${fileKey}`,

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


export const GET = withApiHandler(
  async (
    request: Request,
    context: RouteContext
  ) => {
    const { slug } = await context.params;

    const { searchParams } = new URL(request.url);
    const key = searchParams.get("key");

    if (!key) {
      throw new ValidationError(
        "A file key is required"
      );
    }

    await connectDB();

    const resource = await ResourceModel.findOne({
      slug,
    });

    if (!resource) {
      throw new NotFoundError(
        "Resource not found"
      );
    }

    // Only allow files belonging to this resource.
    const file =
      [
        ...(resource.file ? [resource.file] : []),
        ...(resource.files ?? []),
      ].find((item) => item.key === key);

    if (!file) {
      throw new NotFoundError(
        "File not found"
      );
    }

    // Published resources can be downloaded publicly.
    if (!resource.published) {
      const session = await requireSession();

      if (!canManageResource(resource, session.user)) {
        throw new ForbiddenError(
          "You are not authorized to access this file"
        );
      }
    }

    // Generate a temporary signed URL for R2.
    if (file.storageDriver === "s3") {
      const signedUrl = await createSignedFileUrl(
        file.key,
        900
      );

      return Response.redirect(signedUrl, 302);
    }

    // Support legacy local uploads.
    if (
      file.storageDriver === "local" &&
      file.url.startsWith("/uploads/")
    ) {
      return Response.redirect(
        new URL(file.url, request.url),
        302
      );
    }

    throw new NotFoundError(
      "This file is not available"
    );
  }
);

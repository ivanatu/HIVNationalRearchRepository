export const runtime = "nodejs";

import {
  requireRole,
} from "@/lib/permissions";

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
  saveFile,
} from "@/lib/storage";

import {
  ValidationError,
} from "@/lib/api/errors";

export const POST =
  withApiHandler(
    async (
      request: Request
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

      const formData =
        await request.formData();

      const uploadedFile =
        formData.get("file");

      const folderValue =
        formData.get("folder");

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

      const folder =
        typeof folderValue ===
        "string"
          ? folderValue
          : "resources";

      const storedFile =
        await saveFile(
          uploadedFile,
          folder
        );

      return successResponse(
        {
          ...storedFile,

          uploadedBy:
            session.user.id,

          uploadedAt:
            new Date().toISOString(),
        },
        {
          message:
            "File uploaded successfully.",
        }
      );
    }
  );
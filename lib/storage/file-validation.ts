import path from "node:path";

import {
  getMaximumUploadBytes,
  storageConfig,
} from "@/lib/config/storage";

const ALLOWED_MIME_TYPES =
  new Set([
    "application/pdf",

    "application/msword",

    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",

    "application/vnd.ms-excel",

    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",

    "application/vnd.ms-powerpoint",

    "application/vnd.openxmlformats-officedocument.presentationml.presentation",

    "text/csv",
    "text/plain",

    "image/jpeg",
    "image/png",
    "image/webp",

    "audio/mpeg",
    "audio/mp3",
    "audio/wav",
    "audio/x-wav",
    "audio/wave",
    "audio/ogg",
    "audio/mp4",
    "audio/aac",
    "video/mp4",
    "video/webm",
    "video/quicktime",
    "video/x-msvideo",
    "video/mpeg",
  ]);

const ALLOWED_EXTENSIONS =
  new Set([
    ".pdf",
    ".doc",
    ".docx",
    ".xls",
    ".xlsx",
    ".ppt",
    ".pptx",
    ".csv",
    ".txt",
    ".jpg",
    ".jpeg",
    ".png",
    ".webp",
    ".mp3",
    ".wav",
    ".ogg",
    ".m4a",
    ".aac",
    ".mp4",
    ".webm",
    ".mov",
    ".avi",
    ".mpeg",
    ".mpg",
  ]);

export interface FileValidationResult {
  valid: boolean;
  error?: string;
}

export function validateUploadedFile(
  file: File
): FileValidationResult {
  if (!file.name?.trim()) {
    return {
      valid: false,
      error:
        "The uploaded file must have a name.",
    };
  }

  if (file.size <= 0) {
    return {
      valid: false,
      error:
        "The uploaded file is empty.",
    };
  }

  const maximumBytes =
    getMaximumUploadBytes();

  if (file.size > maximumBytes) {
    return {
      valid: false,
      error:
        `The file exceeds the ${storageConfig.maxUploadSizeMb} MB upload limit.`,
    };
  }

  const extension = path
    .extname(file.name)
    .toLowerCase();

  if (
    !ALLOWED_EXTENSIONS.has(
      extension
    )
  ) {
    return {
      valid: false,
      error:
        `Files with the ${extension || "unknown"} extension are not allowed.`,
    };
  }

  if (
    file.type &&
    !ALLOWED_MIME_TYPES.has(
      file.type
    )
  ) {
    return {
      valid: false,
      error:
        `Files of type ${file.type} are not allowed.`,
    };
  }

  return {
    valid: true,
  };
}
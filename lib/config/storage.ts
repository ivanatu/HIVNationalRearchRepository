export type StorageDriver =
  | "local"
  | "s3";

function parsePositiveNumber(
  value: string | undefined,
  fallback: number
): number {
  const parsed = Number(value);

  if (
    !Number.isFinite(parsed) ||
    parsed <= 0
  ) {
    return fallback;
  }

  return parsed;
}

function parseBoolean(
  value: string | undefined,
  fallback: boolean
): boolean {
  if (!value) {
    return fallback;
  }

  return value.toLowerCase() ===
    "true";
}

export const storageConfig = {
  driver:
    (process.env
      .STORAGE_DRIVER ??
      "local") as StorageDriver,

  maxUploadSizeMb:
    parsePositiveNumber(
      process.env.MAX_UPLOAD_SIZE_MB,
      25
    ),

  local: {
    uploadDirectory:
      process.env.LOCAL_UPLOAD_DIR ??
      "uploads",

    publicBaseUrl:
      process.env
        .NEXT_PUBLIC_LOCAL_UPLOAD_BASE_URL ??
      "/uploads",
  },

  s3: {
    endpoint:
      process.env.S3_ENDPOINT ||
      undefined,

    region:
      process.env.S3_REGION ??
      "us-east-1",

    bucket:
      process.env.S3_BUCKET ??
      "",

    accessKey:
      process.env.S3_ACCESS_KEY ??
      "",

    secretKey:
      process.env.S3_SECRET_KEY ??
      "",

    forcePathStyle:
      parseBoolean(
        process.env
          .S3_FORCE_PATH_STYLE,
        false
      ),

    publicBaseUrl:
      process.env
        .S3_PUBLIC_BASE_URL ??
      "",
  },
};

export function getMaximumUploadBytes() {
  return (
    storageConfig.maxUploadSizeMb *
    1024 *
    1024
  );
}

export function validateStorageConfig() {
  if (
    !["local", "s3"].includes(
      storageConfig.driver
    )
  ) {
    throw new Error(
      `Unsupported STORAGE_DRIVER: ${storageConfig.driver}`
    );
  }

  if (
    storageConfig.driver === "s3"
  ) {
    const missing: string[] = [];

    if (!storageConfig.s3.bucket) {
      missing.push("S3_BUCKET");
    }

    if (
      !storageConfig.s3.accessKey
    ) {
      missing.push("S3_ACCESS_KEY");
    }

    if (
      !storageConfig.s3.secretKey
    ) {
      missing.push("S3_SECRET_KEY");
    }

    if (missing.length > 0) {
      throw new Error(
        `Missing S3 configuration: ${missing.join(", ")}`
      );
    }
  }
}
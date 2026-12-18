import path from "node:path";

import {
  DeleteObjectCommand,
  HeadObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";

import {
  storageConfig,
} from "@/lib/config/storage";

import {
  createStorageKey,
} from "@/lib/storage/file-name";

import type {
  StorageProvider,
  StoredFile,
  StoreFileInput,
} from "@/lib/storage/types";

let s3Client: S3Client | null =
  null;

function getS3Client(): S3Client {
  if (s3Client) {
    return s3Client;
  }

  s3Client = new S3Client({
    region:
      storageConfig.s3.region,

    endpoint:
      storageConfig.s3.endpoint,

    forcePathStyle:
      storageConfig.s3
        .forcePathStyle,

    credentials: {
      accessKeyId:
        storageConfig.s3.accessKey,

      secretAccessKey:
        storageConfig.s3
          .secretKey,
    },
  });

  return s3Client;
}

function encodeStorageKey(
  key: string
): string {
  return key
    .split("/")
    .map(encodeURIComponent)
    .join("/");
}

function createPublicUrl(
  key: string
): string {
  const configuredBaseUrl =
    storageConfig.s3
      .publicBaseUrl.replace(
        /\/$/,
        ""
      );

  if (configuredBaseUrl) {
    return `${configuredBaseUrl}/${encodeStorageKey(key)}`;
  }

  if (
    storageConfig.s3.endpoint
  ) {
    const endpoint =
      storageConfig.s3.endpoint.replace(
        /\/$/,
        ""
      );

    return `${endpoint}/${storageConfig.s3.bucket}/${encodeStorageKey(key)}`;
  }

  return `https://${storageConfig.s3.bucket}.s3.${storageConfig.s3.region}.amazonaws.com/${encodeStorageKey(key)}`;
}

export const s3StorageProvider:
  StorageProvider = {
  async save(
    input: StoreFileInput
  ): Promise<StoredFile> {
    const key =
      createStorageKey(
        input.originalName,
        input.folder
      );

    const client =
      getS3Client();

    await client.send(
      new PutObjectCommand({
        Bucket:
          storageConfig.s3.bucket,

        Key: key,

        Body: input.buffer,

        ContentType:
          input.mimeType,

        ContentDisposition:
          `attachment; filename*=UTF-8''${encodeURIComponent(input.originalName)}`,

        ContentLength:
          input.size,

        Metadata: {
          originalName:
            encodeURIComponent(
              input.originalName
            ),
        },
      })
    );

    return {
      key,
      url: createPublicUrl(key),

      originalName:
        input.originalName,

      storedName:
        path.posix.basename(key),

      mimeType:
        input.mimeType,

      size:
        input.size,

      storageDriver: "s3",
    };
  },

  async delete(
    key: string
  ): Promise<void> {
    const client =
      getS3Client();

    await client.send(
      new DeleteObjectCommand({
        Bucket:
          storageConfig.s3.bucket,

        Key: key,
      })
    );
  },

  async exists(
    key: string
  ): Promise<boolean> {
    const client =
      getS3Client();

    try {
      await client.send(
        new HeadObjectCommand({
          Bucket:
            storageConfig.s3.bucket,

          Key: key,
        })
      );

      return true;
    } catch {
      return false;
    }
  },
};
import {
  GetObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";

import {
  getSignedUrl,
} from "@aws-sdk/s3-request-presigner";

import {
  storageConfig,
} from "@/lib/config/storage";

const client =
  new S3Client({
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

export async function createSignedFileUrl(
  key: string,
  expiresInSeconds = 900
): Promise<string> {
  const command =
    new GetObjectCommand({
      Bucket:
        storageConfig.s3.bucket,

      Key: key,
    });

  return getSignedUrl(
    client,
    command,
    {
      expiresIn:
        expiresInSeconds,
    }
  );
}
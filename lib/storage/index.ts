import {
  storageConfig,
  validateStorageConfig,
} from "@/lib/config/storage";

import {
  localStorageProvider,
} from "@/lib/storage/local-storage";

import {
  s3StorageProvider,
} from "@/lib/storage/s3-storage";

import type {
  StorageProvider,
} from "@/lib/storage/types";

let provider:
  StorageProvider | null = null;

export function getStorageProvider():
  StorageProvider {
  if (provider) {
    return provider;
  }

  validateStorageConfig();

  provider =
    storageConfig.driver === "s3"
      ? s3StorageProvider
      : localStorageProvider;

  return provider;
}

export async function saveFile(
  file: File,
  folder?: string
) {
  const arrayBuffer =
    await file.arrayBuffer();

  const buffer =
    Buffer.from(arrayBuffer);

  return getStorageProvider().save({
    buffer,
    originalName: file.name,
    mimeType:
      file.type ||
      "application/octet-stream",

    size: file.size,
    folder,
  });
}

export async function deleteFile(
  key: string
) {
  await getStorageProvider().delete(
    key
  );
}
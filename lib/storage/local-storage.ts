import {
  access,
  mkdir,
  unlink,
  writeFile,
} from "node:fs/promises";

import path from "node:path";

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

function getLocalStorageRoot(): string {
  return path.join(
    process.cwd(),
    "public",
    storageConfig.local
      .uploadDirectory
  );
}

function getAbsolutePath(
  key: string
): string {
  const root =
    getLocalStorageRoot();

  const absolutePath =
    path.resolve(root, key);

  const normalizedRoot =
    path.resolve(root);

  if (
    !absolutePath.startsWith(
      normalizedRoot
    )
  ) {
    throw new Error(
      "Invalid local storage path."
    );
  }

  return absolutePath;
}

function createPublicUrl(
  key: string
): string {
  const baseUrl =
    storageConfig.local.publicBaseUrl.replace(
      /\/$/,
      ""
    );

  const normalizedKey =
    key.replace(/\\/g, "/");

  return `${baseUrl}/${normalizedKey}`;
}

export const localStorageProvider:
  StorageProvider = {
  async save(
    input: StoreFileInput
  ): Promise<StoredFile> {
    const key =
      createStorageKey(
        input.originalName,
        input.folder
      );

    const absolutePath =
      getAbsolutePath(key);

    await mkdir(
      path.dirname(absolutePath),
      {
        recursive: true,
      }
    );

    await writeFile(
      absolutePath,
      input.buffer,
      {
        flag: "wx",
      }
    );

    return {
      key,
      url: createPublicUrl(key),
      originalName:
        input.originalName,

      storedName:
        path.basename(key),

      mimeType: input.mimeType,
      size: input.size,
      storageDriver: "local",
    };
  },

  async delete(
    key: string
  ): Promise<void> {
    const absolutePath =
      getAbsolutePath(key);

    try {
      await unlink(absolutePath);
    } catch (error) {
      const nodeError =
        error as NodeJS.ErrnoException;

      if (
        nodeError.code !== "ENOENT"
      ) {
        throw error;
      }
    }
  },

  async exists(
    key: string
  ): Promise<boolean> {
    const absolutePath =
      getAbsolutePath(key);

    try {
      await access(absolutePath);
      return true;
    } catch {
      return false;
    }
  },
};
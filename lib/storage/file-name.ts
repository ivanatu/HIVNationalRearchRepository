import crypto from "node:crypto";
import path from "node:path";

function sanitizeBaseName(
  value: string
): string {
  return value
    .normalize("NFKD")
    .replace(
      /[\u0300-\u036f]/g,
      ""
    )
    .replace(
      /[^a-zA-Z0-9-_]+/g,
      "-"
    )
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .toLowerCase()
    .slice(0, 80);
}

export function createStoredFileName(
  originalName: string
): string {
  const extension = path
    .extname(originalName)
    .toLowerCase();

  const baseName =
    sanitizeBaseName(
      path.basename(
        originalName,
        extension
      )
    ) || "document";

  const uniqueId =
    crypto.randomUUID();

  return `${baseName}-${uniqueId}${extension}`;
}

export function normalizeStorageFolder(
  folder?: string
): string {
  if (!folder) {
    return "resources";
  }

  const normalized = folder
    .replace(/\\/g, "/")
    .split("/")
    .filter(Boolean)
    .map((segment) =>
      segment.replace(
        /[^a-zA-Z0-9-_]/g,
        "-"
      )
    )
    .join("/");

  return normalized || "resources";
}

export function createStorageKey(
  originalName: string,
  folder?: string
): string {
  const date = new Date();

  const year = date
    .getUTCFullYear()
    .toString();

  const month = String(
    date.getUTCMonth() + 1
  ).padStart(2, "0");

  const normalizedFolder =
    normalizeStorageFolder(folder);

  const storedName =
    createStoredFileName(
      originalName
    );

  return [
    normalizedFolder,
    year,
    month,
    storedName,
  ].join("/");
}
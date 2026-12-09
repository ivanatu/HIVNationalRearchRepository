import mongoose from "mongoose";

function normalizeValue(
  value: unknown
): unknown {
  if (value === null || value === undefined) {
    return value;
  }

  if (value instanceof Date) {
    return value.toISOString();
  }

  if (
    value instanceof
    mongoose.Types.ObjectId
  ) {
    return value.toString();
  }

  if (Array.isArray(value)) {
    return value.map(normalizeValue);
  }

  if (
    typeof value === "object"
  ) {
    const source =
      "toObject" in value &&
      typeof value.toObject === "function"
        ? value.toObject({
            virtuals: false,
            versionKey: false,
          })
        : value;

    const object =
      source as Record<string, unknown>;

    const result:
      Record<string, unknown> = {};

    for (
      const [key, childValue]
      of Object.entries(object)
    ) {
      if (
        key === "_id" ||
        key === "__v"
      ) {
        continue;
      }

      result[key] =
        normalizeValue(childValue);
    }

    if (object._id) {
      result.id =
        String(object._id);
    }

    return result;
  }

  return value;
}

export function transformDocument<T>(
  document: T
) {
  return normalizeValue(document);
}

export function transformList<T>(
  documents: T[]
) {
  return documents.map(
    transformDocument
  );
}
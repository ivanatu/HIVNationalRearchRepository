import mongoose from "mongoose";

import {
  BadRequestError,
} from "./errors";

const OBJECT_ID_PATTERN =
  /^[a-f\d]{24}$/i;

export function isValidObjectId(
  value: unknown
): value is string {
  return (
    typeof value === "string" &&
    OBJECT_ID_PATTERN.test(value) &&
    mongoose.Types.ObjectId.isValid(value)
  );
}

export function requireObjectId(
  value: unknown,
  fieldName = "id"
): string {
  if (!isValidObjectId(value)) {
    throw new BadRequestError(
      `Invalid ${fieldName}`,
      {
        field: fieldName,
        value,
      }
    );
  }

  return value;
}

export function toObjectId(
  value: unknown,
  fieldName = "id"
): mongoose.Types.ObjectId {
  const validValue = requireObjectId(
    value,
    fieldName
  );

  return new mongoose.Types.ObjectId(
    validValue
  );
}

export function toObjectIdArray(
  values: unknown,
  fieldName: string
): mongoose.Types.ObjectId[] {
  if (!Array.isArray(values)) {
    throw new BadRequestError(
      `${fieldName} must be an array`
    );
  }

  return values.map((value, index) =>
    toObjectId(
      value,
      `${fieldName}[${index}]`
    )
  );
}
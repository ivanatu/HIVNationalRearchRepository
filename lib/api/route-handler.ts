import mongoose from "mongoose";
import { ZodError } from "zod";

import {
  ApiError,
} from "./errors";

import {
  errorResponse,
} from "./responses";

type AsyncRouteHandler<TArgs extends unknown[]> =
  (...args: TArgs) => Promise<Response>;

function formatZodError(
  error: ZodError
) {
  return error.issues.map((issue) => ({
    field: issue.path.join("."),
    message: issue.message,
    code: issue.code,
  }));
}

function isMongoDuplicateKeyError(
  error: unknown
): error is {
  code: number;
  keyPattern?: Record<string, number>;
  keyValue?: Record<string, unknown>;
} {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: number }).code === 11000
  );
}

function isMongoValidationError(
  error: unknown
): error is mongoose.Error.ValidationError {
  return (
    error instanceof
    mongoose.Error.ValidationError
  );
}

function isMongoCastError(
  error: unknown
): error is mongoose.Error.CastError {
  return (
    error instanceof
    mongoose.Error.CastError
  );
}

export function withApiHandler<
  TArgs extends unknown[]
>(
  handler: AsyncRouteHandler<TArgs>
): AsyncRouteHandler<TArgs> {
  return async (...args: TArgs) => {
    try {
      return await handler(...args);
    } catch (error: unknown) {
      if (error instanceof ApiError) {
        return errorResponse(
          error.status,
          error.code,
          error.message,
          error.details
        );
      }

      if (error instanceof ZodError) {
        return errorResponse(
          422,
          "VALIDATION_ERROR",
          "The submitted data is invalid",
          formatZodError(error)
        );
      }

      if (isMongoDuplicateKeyError(error)) {
        return errorResponse(
          409,
          "DUPLICATE_RESOURCE",
          "A record with the same unique value already exists",
          {
            fields: error.keyValue,
          }
        );
      }

      if (isMongoValidationError(error)) {
        const details = Object.values(
          error.errors
        ).map((validationError) => ({
          field: validationError.path,
          message: validationError.message,
        }));

        return errorResponse(
          422,
          "DATABASE_VALIDATION_ERROR",
          "Database validation failed",
          details
        );
      }

      if (isMongoCastError(error)) {
        return errorResponse(
          400,
          "INVALID_DATABASE_VALUE",
          `Invalid value for ${error.path}`,
          {
            field: error.path,
            value: error.value,
          }
        );
      }

      console.error("Unhandled API error:", error);

      return errorResponse(
        500,
        "INTERNAL_SERVER_ERROR",
        "An unexpected server error occurred"
      );
    }
  };
}
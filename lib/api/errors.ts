export class ApiError extends Error {
  status: number;
  code: string;
  details?: unknown;

  constructor(
    status: number,
    message: string,
    code = "API_ERROR",
    details?: unknown
  ) {
    super(message);

    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export class BadRequestError extends ApiError {
  constructor(
    message = "Bad request",
    details?: unknown
  ) {
    super(
      400,
      message,
      "BAD_REQUEST",
      details
    );
  }
}

export class UnauthorizedError extends ApiError {
  constructor(message = "Authentication required") {
    super(
      401,
      message,
      "UNAUTHORIZED"
    );
  }
}

export class ForbiddenError extends ApiError {
  constructor(message = "You do not have permission to perform this action") {
    super(
      403,
      message,
      "FORBIDDEN"
    );
  }
}

export class NotFoundError extends ApiError {
  constructor(message = "Resource not found") {
    super(
      404,
      message,
      "NOT_FOUND"
    );
  }
}

export class ConflictError extends ApiError {
  constructor(
    message = "Resource already exists",
    details?: unknown
  ) {
    super(
      409,
      message,
      "CONFLICT",
      details
    );
  }
}

export class ValidationError extends ApiError {
  constructor(
    message = "Validation failed",
    details?: unknown
  ) {
    super(
      422,
      message,
      "VALIDATION_ERROR",
      details
    );
  }
}
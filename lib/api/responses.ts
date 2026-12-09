import { NextResponse } from "next/server";

export type ApiSuccessResponse<T> = {
  data: T;
  message?: string;
};

export type ApiErrorResponse = {
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
};

export function successResponse<T>(
  data: T,
  options?: {
    status?: number;
    message?: string;
  }
) {
  const status = options?.status ?? 200;

  const body: ApiSuccessResponse<T> = {
    data,
  };

  if (options?.message) {
    body.message = options.message;
  }

  return NextResponse.json(body, {
    status,
  });
}

export function createdResponse<T>(
  data: T,
  message = "Created successfully"
) {
  return successResponse(data, {
    status: 201,
    message,
  });
}

export function messageResponse(
  message: string,
  status = 200
) {
  return NextResponse.json(
    {
      message,
    },
    {
      status,
    }
  );
}

export function errorResponse(
  status: number,
  code: string,
  message: string,
  details?: unknown
) {
  const body: ApiErrorResponse = {
    error: {
      code,
      message,
    },
  };

  if (details !== undefined) {
    body.error.details = details;
  }

  return NextResponse.json(body, {
    status,
  });
}

export function paginatedResponse<T>(
  data: T[],
  pagination: {
    total: number;
    page: number;
    pageSize: number;
  }
) {
  return NextResponse.json({
    data,
    total: pagination.total,
    page: pagination.page,
    pageSize: pagination.pageSize,
  });
}
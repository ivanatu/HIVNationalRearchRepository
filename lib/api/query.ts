import {
  BadRequestError,
} from "./errors";

export type PaginationOptions = {
  page: number;
  pageSize: number;
  skip: number;
};

const DEFAULT_PAGE = 1;
const DEFAULT_PAGE_SIZE = 10;
const MAX_PAGE_SIZE = 100;

function parsePositiveInteger(
  value: string | null,
  fallback: number,
  fieldName: string
) {
  if (value === null || value === "") {
    return fallback;
  }

  const parsed = Number(value);

  if (
    !Number.isInteger(parsed) ||
    parsed < 1
  ) {
    throw new BadRequestError(
      `${fieldName} must be a positive integer`
    );
  }

  return parsed;
}

export function parsePagination(
  searchParams: URLSearchParams
): PaginationOptions {
  const page = parsePositiveInteger(
    searchParams.get("page"),
    DEFAULT_PAGE,
    "page"
  );

  const requestedPageSize =
    parsePositiveInteger(
      searchParams.get("pageSize"),
      DEFAULT_PAGE_SIZE,
      "pageSize"
    );

  const pageSize = Math.min(
    requestedPageSize,
    MAX_PAGE_SIZE
  );

  return {
    page,
    pageSize,
    skip: (page - 1) * pageSize,
  };
}

export function parseBooleanQuery(
  value: string | null,
  fieldName: string
): boolean | undefined {
  if (value === null || value === "") {
    return undefined;
  }

  if (value === "true") {
    return true;
  }

  if (value === "false") {
    return false;
  }

  throw new BadRequestError(
    `${fieldName} must be "true" or "false"`
  );
}

export function parseOptionalString(
  value: string | null
): string | undefined {
  const result = value?.trim();

  return result
    ? result
    : undefined;
}

export function escapeRegex(
  value: string
) {
  return value.replace(
    /[.*+?^${}()|[\]\\]/g,
    "\\$&"
  );
}
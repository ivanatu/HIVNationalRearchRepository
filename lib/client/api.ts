type ApiErrorBody = {
  error?: {
    code?: string;
    message?: string;
    details?: unknown;
  } | string;
  message?: string;
};

export async function apiRequest<T>(
  url: string,
  options?: RequestInit
): Promise<T> {
  const response = await fetch(url, {
    ...options,

    headers: {
      ...(options?.body instanceof FormData
        ? {}
        : {
            "Content-Type":
              "application/json",
          }),

      ...options?.headers,
    },
  });

  const contentType =
    response.headers.get(
      "content-type"
    );

  let body: unknown = null;

  if (
    contentType?.includes(
      "application/json"
    )
  ) {
    body = await response.json();
  } else {
    body = await response.text();
  }

  if (!response.ok) {
    const errorBody =
      body as ApiErrorBody;

    let message =
      `Request failed with status ${response.status}`;

    if (
      typeof errorBody?.error ===
      "string"
    ) {
      message =
        errorBody.error;
    } else if (
      errorBody?.error &&
      typeof errorBody.error ===
        "object"
    ) {
      message =
        errorBody.error.message ||
        message;
    } else if (
      errorBody?.message
    ) {
      message =
        errorBody.message;
    }

    throw new Error(message);
  }

  return body as T;
}
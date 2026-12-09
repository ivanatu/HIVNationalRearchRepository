"use client";

type AdminErrorProps = {
  error: Error & {
    digest?: string;
  };

  reset: () => void;
};

export default function AdminError({
  error,
  reset,
}: AdminErrorProps) {
  return (
    <div className="rounded-xl border border-red-200 bg-red-50 p-6">
      <h2 className="text-lg font-semibold text-red-800">
        Administration page error
      </h2>

      <p className="mt-2 text-sm text-red-700">
        {process.env.NODE_ENV ===
        "development"
          ? error.message
          : "The page could not be loaded."}
      </p>

      <button
        type="button"
        onClick={reset}
        className="mt-4 rounded-md bg-red-700 px-4 py-2 text-sm text-white"
      >
        Try again
      </button>
    </div>
  );
}
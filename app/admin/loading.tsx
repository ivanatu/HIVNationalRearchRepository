export default function AdminLoading() {
  return (
    <div
      className="space-y-4"
      aria-busy="true"
      aria-live="polite"
    >
      <div className="h-8 w-56 animate-pulse rounded bg-gray-200" />

      <div className="h-40 animate-pulse rounded-xl bg-gray-200" />

      <p className="sr-only">
        Loading administration page
      </p>
    </div>
  );
}
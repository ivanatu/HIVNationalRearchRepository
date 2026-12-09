import type {
  ResourceWorkflowHistoryItem,
  ResourceWorkflowStatus,
} from "@/lib/types";

interface ResourceWorkflowHistoryProps {
  history: ResourceWorkflowHistoryItem[];
}

const STATUS_LABELS: Record<
  ResourceWorkflowStatus,
  string
> = {
  DRAFT: "Draft",
  SUBMITTED: "Submitted",
  UNDER_REVIEW: "Under Review",
  APPROVED: "Approved",
  REJECTED: "Rejected",
  PUBLISHED: "Published",
};

const ACTION_LABELS: Record<
  ResourceWorkflowHistoryItem["action"],
  string
> = {
  CREATED: "Resource created",
  UPDATED: "Resource updated",
  SUBMITTED: "Submitted for review",
  REVIEW_STARTED: "Review started",
  APPROVED: "Resource approved",
  REJECTED: "Resource rejected",
  PUBLISHED: "Resource published",
  RETURNED_TO_DRAFT: "Returned to draft",
};

const ACTION_STYLES: Record<
  ResourceWorkflowHistoryItem["action"],
  string
> = {
  CREATED:
    "border-gray-200 bg-gray-50 text-gray-700",

  UPDATED:
    "border-slate-200 bg-slate-50 text-slate-700",

  SUBMITTED:
    "border-blue-200 bg-blue-50 text-blue-700",

  REVIEW_STARTED:
    "border-amber-200 bg-amber-50 text-amber-700",

  APPROVED:
    "border-emerald-200 bg-emerald-50 text-emerald-700",

  REJECTED:
    "border-red-200 bg-red-50 text-red-700",

  PUBLISHED:
    "border-purple-200 bg-purple-50 text-purple-700",

  RETURNED_TO_DRAFT:
    "border-gray-200 bg-gray-50 text-gray-700",
};

function formatDate(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Unknown date";
  }

  return new Intl.DateTimeFormat("en-UG", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function getActorName(
  item: ResourceWorkflowHistoryItem
) {
  if (item.actorName?.trim()) {
    return item.actorName;
  }

  if (item.actorEmail?.trim()) {
    return item.actorEmail;
  }

  return "Unknown user";
}

export default function ResourceWorkflowHistory({
  history,
}: ResourceWorkflowHistoryProps) {
  const orderedHistory = [...history].sort(
    (first, second) =>
      new Date(second.createdAt).getTime() -
      new Date(first.createdAt).getTime()
  );

  return (
    <section className="rounded-xl border border-gray-200 bg-white p-5">
      <div className="mb-5">
        <h2 className="text-sm font-bold text-gray-900">
          Workflow History
        </h2>

        <p className="mt-1 text-xs text-gray-500">
          A record of submission, review, approval
          and publication actions.
        </p>
      </div>

      {orderedHistory.length === 0 ? (
        <div className="rounded-lg bg-gray-50 px-4 py-5 text-center">
          <p className="text-sm text-gray-500">
            No workflow activity has been recorded
            for this resource.
          </p>
        </div>
      ) : (
        <div className="relative">
          <div className="absolute bottom-2 left-[15px] top-2 w-px bg-gray-200" />

          <div className="space-y-5">
            {orderedHistory.map((item) => (
              <article
                key={item.id}
                className="relative flex gap-4"
              >
                <div
                  className={`relative z-10 mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-xs font-bold ${ACTION_STYLES[item.action]}`}
                >
                  {item.action === "APPROVED"
                    ? "✓"
                    : item.action === "REJECTED"
                      ? "✕"
                      : item.action ===
                          "PUBLISHED"
                        ? "●"
                        : "•"}
                </div>

                <div className="min-w-0 flex-1 rounded-lg border border-gray-100 bg-gray-50 p-4">
                  <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-start">
                    <div>
                      <h3 className="text-sm font-semibold text-gray-900">
                        {
                          ACTION_LABELS[
                            item.action
                          ]
                        }
                      </h3>

                      <p className="mt-1 text-xs text-gray-500">
                        By{" "}
                        <span className="font-semibold text-gray-700">
                          {getActorName(item)}
                        </span>
                      </p>
                    </div>

                    <time className="shrink-0 text-xs text-gray-400">
                      {formatDate(
                        item.createdAt
                      )}
                    </time>
                  </div>

                  {item.fromStatus && (
                    <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
                      <span className="rounded-full border border-gray-200 bg-white px-2 py-1 font-medium text-gray-600">
                        {
                          STATUS_LABELS[
                            item.fromStatus
                          ]
                        }
                      </span>

                      <span className="text-gray-400">
                        →
                      </span>

                      <span className="rounded-full border border-gray-200 bg-white px-2 py-1 font-medium text-gray-700">
                        {
                          STATUS_LABELS[
                            item.toStatus
                          ]
                        }
                      </span>
                    </div>
                  )}

                  {!item.fromStatus && (
                    <div className="mt-3">
                      <span className="rounded-full border border-gray-200 bg-white px-2 py-1 text-xs font-medium text-gray-700">
                        {
                          STATUS_LABELS[
                            item.toStatus
                          ]
                        }
                      </span>
                    </div>
                  )}

                  {item.note && (
                    <div className="mt-3 rounded-lg border border-gray-200 bg-white px-3 py-2">
                      <p className="whitespace-pre-wrap text-sm text-gray-600">
                        {item.note}
                      </p>
                    </div>
                  )}

                  {item.actorEmail &&
                    item.actorName && (
                      <p className="mt-3 text-xs text-gray-400">
                        {item.actorEmail}
                      </p>
                    )}
                </div>
              </article>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
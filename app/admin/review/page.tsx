import type { Metadata } from "next";
import Link from "next/link";
import {
  CheckCircle2,
  Clock3,
  FileSearch,
  Inbox,
} from "lucide-react";

import {
  getResourcesByWorkflowStatus,
} from "@/lib/data/resources";

import type {
  Resource,
  ResourceWorkflowStatus,
} from "@/lib/types";

// await requireRole([
//   "SUPER_ADMIN",
//   "ADMIN",
//   "REVIEWER",
// ]);

import {
  RESOURCE_STATUS_LABELS,
  RESOURCE_STATUS_STYLES,
} from "@/lib/workflow/resource-status";
import { requireRole } from "@/lib/permissions";

export const metadata: Metadata = {
  title: "Reviewer Queue",
};

interface ReviewerQueuePageProps {
  searchParams: Promise<{
    status?: string;
    search?: string;
  }>;
}

const ALLOWED_STATUSES:
  ResourceWorkflowStatus[] = [
    "SUBMITTED",
    "UNDER_REVIEW",
    "APPROVED",
    "REJECTED",
  ];

function parseStatus(
  value?: string
): ResourceWorkflowStatus | "ALL" {
  if (
    value &&
    ALLOWED_STATUSES.includes(
      value as ResourceWorkflowStatus
    )
  ) {
    return value as ResourceWorkflowStatus;
  }

  return "ALL";
}

function formatDate(
  value?: string
): string {
  if (!value) {
    return "Not available";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Not available";
  }

  return new Intl.DateTimeFormat("en-UG", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function getQueueDate(
  resource: Resource
): string | undefined {
  switch (resource.workflowStatus) {
    case "SUBMITTED":
      return resource.submittedAt;

    case "UNDER_REVIEW":
      return resource.reviewedAt;

    case "APPROVED":
      return resource.approvedAt;

    case "REJECTED":
      return resource.rejectedAt;

    default:
      return resource.updatedAt;
  }
}

function getQueueDateLabel(
  status: ResourceWorkflowStatus
): string {
  switch (status) {
    case "SUBMITTED":
      return "Submitted";

    case "UNDER_REVIEW":
      return "Review started";

    case "APPROVED":
      return "Approved";

    case "REJECTED":
      return "Rejected";

    default:
      return "Updated";
  }
}

function countByStatus(
  resources: Resource[],
  status: ResourceWorkflowStatus
): number {
  return resources.filter(
    (resource) =>
      resource.workflowStatus === status
  ).length;
}

export default async function ReviewerQueuePage({
  searchParams,
}: ReviewerQueuePageProps) {
     await requireRole([
    "SUPER_ADMIN",
    "ADMIN",
    "REVIEWER",
  ]);
  const params = await searchParams;

  const selectedStatus =
    parseStatus(params.status);

  const search =
    params.search?.trim().toLowerCase() ??
    "";

  const resources =
    await getResourcesByWorkflowStatus(
      ALLOWED_STATUSES
    );

  const filteredResources =
    resources.filter((resource) => {
      const matchesStatus =
        selectedStatus === "ALL" ||
        resource.workflowStatus ===
          selectedStatus;

      const matchesSearch =
        !search ||
        resource.title
          .toLowerCase()
          .includes(search) ||
        resource.summary
          .toLowerCase()
          .includes(search) ||
        resource.type
          .toLowerCase()
          .includes(search);

      return (
        matchesStatus &&
        matchesSearch
      );
    });

  const submittedCount =
    countByStatus(
      resources,
      "SUBMITTED"
    );

  const underReviewCount =
    countByStatus(
      resources,
      "UNDER_REVIEW"
    );

  const approvedCount =
    countByStatus(
      resources,
      "APPROVED"
    );

  const rejectedCount =
    countByStatus(
      resources,
      "REJECTED"
    );

  return (
    <div>
      <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Reviewer Queue
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Review submitted resources,
            record decisions and prepare
            approved content for publication.
          </p>
        </div>

        <Link
          href="/admin/resources"
          className="inline-flex w-fit items-center justify-center rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
        >
          View All Resources
        </Link>
      </div>

      <div className="mb-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <QueueSummaryCard
          label="Submitted"
          value={submittedCount}
          description="Awaiting review"
          icon={<Inbox className="h-5 w-5" />}
        />

        <QueueSummaryCard
          label="Under Review"
          value={underReviewCount}
          description="Currently being reviewed"
          icon={
            <FileSearch className="h-5 w-5" />
          }
        />

        <QueueSummaryCard
          label="Approved"
          value={approvedCount}
          description="Ready for publication"
          icon={
            <CheckCircle2 className="h-5 w-5" />
          }
        />

        <QueueSummaryCard
          label="Rejected"
          value={rejectedCount}
          description="Returned for correction"
          icon={<Clock3 className="h-5 w-5" />}
        />
      </div>

      <section className="rounded-xl border border-gray-200 bg-white">
        <div className="border-b border-gray-100 p-5">
          <form
            method="GET"
            className="flex flex-col gap-3 lg:flex-row lg:items-end"
          >
            <div className="flex-1">
              <label
                htmlFor="review-search"
                className="mb-1 block text-xs font-semibold text-gray-600"
              >
                Search Queue
              </label>

              <input
                id="review-search"
                name="search"
                type="search"
                defaultValue={
                  params.search ?? ""
                }
                placeholder="Search by title, summary or resource type"
                className="w-full rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-sm outline-none transition focus:border-primary-400 focus:bg-white focus:ring-2 focus:ring-primary-100"
              />
            </div>

            <div className="w-full lg:w-56">
              <label
                htmlFor="review-status"
                className="mb-1 block text-xs font-semibold text-gray-600"
              >
                Workflow Status
              </label>

              <select
                id="review-status"
                name="status"
                defaultValue={
                  selectedStatus
                }
                className="w-full rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-sm outline-none transition focus:border-primary-400 focus:bg-white focus:ring-2 focus:ring-primary-100"
              >
                <option value="ALL">
                  All queue items
                </option>

                {ALLOWED_STATUSES.map(
                  (status) => (
                    <option
                      key={status}
                      value={status}
                    >
                      {
                        RESOURCE_STATUS_LABELS[
                          status
                        ]
                      }
                    </option>
                  )
                )}
              </select>
            </div>

            <button
              type="submit"
              className="rounded-lg bg-primary-700 px-5 py-2 text-sm font-semibold text-white transition hover:bg-primary-800"
            >
              Apply Filters
            </button>

            {(params.search ||
              selectedStatus !==
                "ALL") && (
              <Link
                href="/admin/review"
                className="rounded-lg border border-gray-200 bg-white px-5 py-2 text-center text-sm font-semibold text-gray-600 transition hover:bg-gray-50"
              >
                Clear
              </Link>
            )}
          </form>
        </div>

        {filteredResources.length ===
        0 ? (
          <div className="p-10 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-gray-50 text-gray-400">
              <Inbox className="h-6 w-6" />
            </div>

            <h2 className="mt-4 text-sm font-bold text-gray-800">
              No resources found
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              There are no workflow items
              matching the selected filters.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-100">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                    Resource
                  </th>

                  <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                    Type
                  </th>

                  <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                    Status
                  </th>

                  <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                    Workflow Date
                  </th>

                  <th className="px-5 py-3 text-right text-xs font-semibold uppercase tracking-wide text-gray-500">
                    Action
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100 bg-white">
                {filteredResources.map(
                  (resource) => {
                    const status =
                      resource.workflowStatus;

                    return (
                      <tr
                        key={resource.slug}
                        className="transition hover:bg-gray-50"
                      >
                        <td className="px-5 py-4">
                          <div className="max-w-md">
                            <p className="font-semibold text-gray-900">
                              {resource.title}
                            </p>

                            <p className="mt-1 line-clamp-2 text-xs text-gray-500">
                              {resource.summary}
                            </p>
                          </div>
                        </td>

                        <td className="whitespace-nowrap px-5 py-4 text-sm text-gray-600">
                          {resource.type}
                        </td>

                        <td className="whitespace-nowrap px-5 py-4">
                          <p className="text-xs font-semibold text-gray-600">
                            {getQueueDateLabel(
                              status
                            )}
                          </p>

                          <p className="mt-1 text-xs text-gray-400">
                            {formatDate(
                              getQueueDate(
                                resource
                              )
                            )}
                          </p>
                        </td>

                        <td className="whitespace-nowrap px-5 py-4 text-right">
                          <Link
                            href={`/admin/resources/${resource.slug}`}
                            className="inline-flex rounded-lg bg-primary-50 px-3 py-2 text-sm font-semibold text-primary-700 transition hover:bg-primary-100"
                          >
                            {status ===
                            "SUBMITTED"
                              ? "Review"
                              : status ===
                                  "UNDER_REVIEW"
                                ? "Continue Review"
                                : status ===
                                    "APPROVED"
                                  ? "View Approval"
                                  : "View Decision"}
                          </Link>
                        </td>
                      </tr>
                    );
                  }
                )}
              </tbody>
            </table>
          </div>
        )}

        {filteredResources.length >
          0 && (
          <div className="border-t border-gray-100 px-5 py-3">
            <p className="text-xs text-gray-500">
              Showing{" "}
              <span className="font-semibold text-gray-700">
                {
                  filteredResources.length
                }
              </span>{" "}
              of{" "}
              <span className="font-semibold text-gray-700">
                {resources.length}
              </span>{" "}
              queue items.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}

interface QueueSummaryCardProps {
  label: string;
  value: number;
  description: string;
  icon: React.ReactNode;
}

function QueueSummaryCard({
  label,
  value,
  description,
  icon,
}: QueueSummaryCardProps) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
            {label}
          </p>

          <p className="mt-2 text-3xl font-bold text-gray-900">
            {value}
          </p>

          <p className="mt-1 text-xs text-gray-500">
            {description}
          </p>
        </div>

        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gray-50 text-gray-600">
          {icon}
        </div>
      </div>
    </div>
  );
}
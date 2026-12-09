import type {
  ResourceWorkflowStatus,
} from "@/lib/types";

export const RESOURCE_STATUS_LABELS: Record<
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

export const RESOURCE_STATUS_STYLES: Record<
  ResourceWorkflowStatus,
  string
> = {
  DRAFT:
    "border-gray-200 bg-gray-50 text-gray-700",

  SUBMITTED:
    "border-blue-200 bg-blue-50 text-blue-700",

  UNDER_REVIEW:
    "border-amber-200 bg-amber-50 text-amber-700",

  APPROVED:
    "border-emerald-200 bg-emerald-50 text-emerald-700",

  REJECTED:
    "border-red-200 bg-red-50 text-red-700",

  PUBLISHED:
    "border-purple-200 bg-purple-50 text-purple-700",
};

export function formatWorkflowStatus(
  status: ResourceWorkflowStatus
): string {
  return RESOURCE_STATUS_LABELS[status];
}
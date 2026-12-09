import type {
  ResourceWorkflowStatus,
} from "@/lib/types";

export const RESOURCE_WORKFLOW_TRANSITIONS: Record<
  ResourceWorkflowStatus,
  ResourceWorkflowStatus[]
> = {
  DRAFT: ["SUBMITTED"],

  SUBMITTED: [
    "UNDER_REVIEW",
    "DRAFT",
  ],

  UNDER_REVIEW: [
    "APPROVED",
    "REJECTED",
  ],

  APPROVED: [
    "PUBLISHED",
    "UNDER_REVIEW",
  ],

  REJECTED: [
    "DRAFT",
    "SUBMITTED",
  ],

  PUBLISHED: [
    "DRAFT",
  ],
};

export function canTransitionResource(
  fromStatus: ResourceWorkflowStatus,
  toStatus: ResourceWorkflowStatus
): boolean {
  return RESOURCE_WORKFLOW_TRANSITIONS[
    fromStatus
  ].includes(toStatus);
}

export function assertResourceTransition(
  fromStatus: ResourceWorkflowStatus,
  toStatus: ResourceWorkflowStatus
) {
  if (
    !canTransitionResource(
      fromStatus,
      toStatus
    )
  ) {
    throw new Error(
      `Resource cannot transition from ${fromStatus} to ${toStatus}.`
    );
  }
}
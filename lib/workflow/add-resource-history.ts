import type {
  ResourceWorkflowStatus,
} from "@/lib/types";

interface WorkflowActor {
  id: string;
  name?: string | null;
  email?: string | null;
}

interface AddResourceHistoryParams {
  action:
    | "CREATED"
    | "UPDATED"
    | "SUBMITTED"
    | "REVIEW_STARTED"
    | "APPROVED"
    | "REJECTED"
    | "PUBLISHED"
    | "RETURNED_TO_DRAFT";

  fromStatus?: ResourceWorkflowStatus;
  toStatus: ResourceWorkflowStatus;
  note?: string;
  actor: WorkflowActor;
}

export function createResourceHistoryItem({
  action,
  fromStatus,
  toStatus,
  note = "",
  actor,
}: AddResourceHistoryParams) {
  return {
    action,
    fromStatus,
    toStatus,
    note,
    actorId: actor.id,
    actorName: actor.name ?? "",
    actorEmail: actor.email ?? "",
    createdAt: new Date(),
  };
}
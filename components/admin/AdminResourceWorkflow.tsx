"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import {
  useMemo,
  useState,
} from "react";

import type {
  Resource,
  ResourceWorkflowStatus,
} from "@/lib/types";

interface AdminResourceWorkflowProps {
  resource: Resource;
}

type WorkflowAction =
  | "submit"
  | "review"
  | "approve"
  | "reject"
  | "publish";

type Message = {
  type: "success" | "error";
  text: string;
};

type UserRole =
  | "SUPER_ADMIN"
  | "ADMIN"
  | "EDITOR"
  | "REVIEWER"
  | "SUBMITTER"
  | string;

interface ActionConfiguration {
  action: WorkflowAction;
  label: string;
  description: string;
  buttonClass: string;
  requiresNote?: boolean;
  noteRequired?: boolean;
  noteLabel: string;
  notePlaceholder: string;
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

const STATUS_STYLES: Record<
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

function hasRole(
  role: UserRole | undefined,
  allowedRoles: UserRole[]
): boolean {
  if (!role) {
    return false;
  }

  return allowedRoles.includes(role);
}

function getErrorMessage(
  body: unknown,
  fallback: string
): string {
  if (
    typeof body !== "object" ||
    body === null
  ) {
    return fallback;
  }

  if (
    "message" in body &&
    typeof body.message === "string"
  ) {
    return body.message;
  }

  if (
    "error" in body &&
    typeof body.error === "string"
  ) {
    return body.error;
  }

  if (
    "error" in body &&
    typeof body.error === "object" &&
    body.error !== null &&
    "message" in body.error &&
    typeof body.error.message === "string"
  ) {
    return body.error.message;
  }

  return fallback;
}

export default function AdminResourceWorkflow({
  resource,
}: AdminResourceWorkflowProps) {
  const router = useRouter();

  const { data: session } =
    useSession();

  const role = session?.user
    ?.role as UserRole | undefined;

  const status =
    resource.workflowStatus ??
    (resource.published
      ? "PUBLISHED"
      : "DRAFT");

  const [selectedAction, setSelectedAction] =
    useState<ActionConfiguration | null>(
      null
    );

  const [note, setNote] =
    useState("");

  const [loadingAction, setLoadingAction] =
    useState<WorkflowAction | null>(
      null
    );

  const [message, setMessage] =
    useState<Message | null>(null);

  const availableActions =
    useMemo<ActionConfiguration[]>(
      () => {
        const actions:
          ActionConfiguration[] = [];

        if (
          status === "DRAFT" &&
          hasRole(role, [
            "SUPER_ADMIN",
            "ADMIN",
            "EDITOR",
            "SUBMITTER",
          ])
        ) {
          actions.push({
            action: "submit",
            label: "Submit for Review",
            description:
              "Send this resource to the review queue.",
            buttonClass:
              "bg-blue-700 text-white hover:bg-blue-800",
            requiresNote: true,
            noteLabel:
              "Submission Note",
            notePlaceholder:
              "Add any information the reviewer should know.",
          });
        }

        if (
          status === "REJECTED" &&
          hasRole(role, [
            "SUPER_ADMIN",
            "ADMIN",
            "EDITOR",
            "SUBMITTER",
          ])
        ) {
          actions.push({
            action: "submit",
            label: "Resubmit for Review",
            description:
              "Send the corrected resource back for review.",
            buttonClass:
              "bg-blue-700 text-white hover:bg-blue-800",
            requiresNote: true,
            noteLabel:
              "Correction Note",
            notePlaceholder:
              "Describe the corrections that were made.",
          });
        }

        if (
          status === "SUBMITTED" &&
          hasRole(role, [
            "SUPER_ADMIN",
            "ADMIN",
            "REVIEWER",
          ])
        ) {
          actions.push({
            action: "review",
            label: "Start Review",
            description:
              "Assign yourself as the reviewer and begin reviewing.",
            buttonClass:
              "bg-amber-600 text-white hover:bg-amber-700",
            requiresNote: true,
            noteLabel:
              "Review Note",
            notePlaceholder:
              "Add an optional note before starting the review.",
          });
        }

        if (
          status === "UNDER_REVIEW" &&
          hasRole(role, [
            "SUPER_ADMIN",
            "ADMIN",
            "REVIEWER",
          ])
        ) {
          actions.push({
            action: "approve",
            label: "Approve",
            description:
              "Approve this resource for publication.",
            buttonClass:
              "bg-emerald-700 text-white hover:bg-emerald-800",
            requiresNote: true,
            noteLabel:
              "Approval Note",
            notePlaceholder:
              "Add an optional approval note.",
          });

          actions.push({
            action: "reject",
            label: "Reject",
            description:
              "Return this resource to the submitter for correction.",
            buttonClass:
              "border border-red-200 bg-white text-red-700 hover:bg-red-50",
            requiresNote: true,
            noteRequired: true,
            noteLabel:
              "Rejection Reason",
            notePlaceholder:
              "Explain what must be corrected before resubmission.",
          });
        }

        if (
          status === "APPROVED" &&
          hasRole(role, [
            "SUPER_ADMIN",
            "ADMIN",
          ])
        ) {
          actions.push({
            action: "publish",
            label: "Publish Resource",
            description:
              "Make this resource available on the public website.",
            buttonClass:
              "bg-purple-700 text-white hover:bg-purple-800",
            requiresNote: true,
            noteLabel:
              "Publication Note",
            notePlaceholder:
              "Add an optional publication note.",
          });
        }

        return actions;
      },
      [role, status]
    );

  function openAction(
    action: ActionConfiguration
  ) {
    setMessage(null);
    setNote("");
    setSelectedAction(action);
  }

  function closeAction() {
    if (loadingAction) {
      return;
    }

    setSelectedAction(null);
    setNote("");
  }

  async function executeAction() {
    if (!selectedAction) {
      return;
    }

    const trimmedNote = note.trim();

    if (
      selectedAction.noteRequired &&
      trimmedNote.length < 5
    ) {
      setMessage({
        type: "error",
        text:
          "Please provide a clear rejection reason of at least five characters.",
      });

      return;
    }

    setLoadingAction(
      selectedAction.action
    );

    setMessage(null);

    try {
      const requestBody =
        selectedAction.action ===
        "reject"
          ? {
              reason: trimmedNote,
            }
          : {
              note: trimmedNote,
            };

      const response = await fetch(
        `/api/resources/${resource.slug}/${selectedAction.action}`,
        {
          method: "POST",
          headers: {
            "Content-Type":
              "application/json",
          },
          body: JSON.stringify(
            requestBody
          ),
        }
      );

      const body =
        (await response
          .json()
          .catch(() => null)) as unknown;

      if (!response.ok) {
        setMessage({
          type: "error",
          text: getErrorMessage(
            body,
            `Failed to ${selectedAction.action} the resource.`
          ),
        });

        return;
      }

      setMessage({
        type: "success",
        text:
          getErrorMessage(
            body,
            "Workflow action completed successfully."
          ),
      });

      setSelectedAction(null);
      setNote("");

      router.refresh();
    } catch (error) {
      console.error(
        "Resource workflow error:",
        error
      );

      setMessage({
        type: "error",
        text:
          "A network error occurred while updating the workflow.",
      });
    } finally {
      setLoadingAction(null);
    }
  }

  return (
    <section className="rounded-xl border border-gray-200 bg-white p-5">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div>
          <h2 className="text-sm font-bold text-gray-900">
            Approval Workflow
          </h2>

          <p className="mt-1 text-xs text-gray-500">
            Submit, review, approve and publish
            this resource.
          </p>
        </div>

        <span
          className={`inline-flex w-fit rounded-full border px-3 py-1 text-xs font-bold ${STATUS_STYLES[status]}`}
        >
          {STATUS_LABELS[status]}
        </span>
      </div>

      {resource.rejectionReason &&
        status === "REJECTED" && (
          <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3">
            <p className="text-xs font-bold text-red-700">
              Rejection Reason
            </p>

            <p className="mt-1 whitespace-pre-wrap text-sm text-red-700">
              {resource.rejectionReason}
            </p>
          </div>
        )}

      {message && (
        <div
          role="alert"
          className={`mt-4 rounded-lg border px-4 py-3 text-sm ${
            message.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-700"
              : "border-red-200 bg-red-50 text-red-700"
          }`}
        >
          {message.text}
        </div>
      )}

      {availableActions.length > 0 ? (
        <div className="mt-5 space-y-3">
          {availableActions.map(
            (action) => (
              <div
                key={action.action}
                className="flex flex-col justify-between gap-3 rounded-lg border border-gray-100 bg-gray-50 p-3 sm:flex-row sm:items-center"
              >
                <div>
                  <p className="text-sm font-semibold text-gray-800">
                    {action.label}
                  </p>

                  <p className="mt-0.5 text-xs text-gray-500">
                    {action.description}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    openAction(action)
                  }
                  disabled={
                    loadingAction !== null
                  }
                  className={`shrink-0 rounded-lg px-4 py-2 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${action.buttonClass}`}
                >
                  {action.label}
                </button>
              </div>
            )
          )}
        </div>
      ) : (
        <div className="mt-5 rounded-lg bg-gray-50 px-4 py-3">
          <p className="text-sm text-gray-600">
            No workflow actions are available
            for your role at the current stage.
          </p>
        </div>
      )}

      {selectedAction && (
        <div className="mt-5 rounded-xl border border-gray-200 bg-gray-50 p-4">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h3 className="text-sm font-bold text-gray-900">
                {selectedAction.label}
              </h3>

              <p className="mt-1 text-xs text-gray-500">
                {selectedAction.description}
              </p>
            </div>

            <button
              type="button"
              onClick={closeAction}
              disabled={
                loadingAction !== null
              }
              className="text-sm text-gray-400 hover:text-gray-700 disabled:opacity-50"
              aria-label="Close workflow action"
            >
              ✕
            </button>
          </div>

          {selectedAction.requiresNote && (
            <div className="mt-4">
              <label
                htmlFor="workflow-note"
                className="mb-1 block text-xs font-semibold text-gray-600"
              >
                {selectedAction.noteLabel}
                {selectedAction.noteRequired
                  ? " *"
                  : ""}
              </label>

              <textarea
                id="workflow-note"
                rows={4}
                value={note}
                onChange={(event) =>
                  setNote(
                    event.target.value
                  )
                }
                disabled={
                  loadingAction !== null
                }
                placeholder={
                  selectedAction.notePlaceholder
                }
                className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-800 outline-none transition focus:border-primary-400 focus:ring-2 focus:ring-primary-100 disabled:cursor-not-allowed disabled:opacity-60"
              />

              <p className="mt-1 text-right text-xs text-gray-400">
                {note.length}/3000
              </p>
            </div>
          )}

          <div className="mt-4 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={closeAction}
              disabled={
                loadingAction !== null
              }
              className="rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-semibold text-gray-600 hover:bg-gray-100 disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="button"
              onClick={executeAction}
              disabled={
                loadingAction !== null
              }
              className={`rounded-lg px-4 py-2 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${selectedAction.buttonClass}`}
            >
              {loadingAction ===
              selectedAction.action
                ? "Processing…"
                : `Confirm ${selectedAction.label}`}
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
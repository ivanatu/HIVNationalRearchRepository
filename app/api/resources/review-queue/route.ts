import {
  getResourcesByWorkflowStatus,
} from "@/lib/data/resources";

import {
  requireRole,
} from "@/lib/permissions";

import {
  successResponse,
} from "@/lib/api/responses";

import {
  withApiHandler,
} from "@/lib/api/route-handler";

export const GET =
  withApiHandler(async () => {
    await requireRole([
      "SUPER_ADMIN",
      "ADMIN",
      "REVIEWER",
    ]);

    const resources =
      await getResourcesByWorkflowStatus([
        "SUBMITTED",
        "UNDER_REVIEW",
        "APPROVED",
        "REJECTED",
      ]);

   return Response.json({
  data: resources,
  meta: {
    total: resources.length,
    submitted:
      resources.filter(
        (resource) =>
          resource.workflowStatus ===
          "SUBMITTED"
      ).length,
    underReview:
      resources.filter(
        (resource) =>
          resource.workflowStatus ===
          "UNDER_REVIEW"
      ).length,
    approved:
      resources.filter(
        (resource) =>
          resource.workflowStatus ===
          "APPROVED"
      ).length,
    rejected:
      resources.filter(
        (resource) =>
          resource.workflowStatus ===
          "REJECTED"
      ).length,
  },
});
  });
import { connectDB } from "@/lib/mongodb";
import ResourceModel from "@/models/Resource";

import {
    requireRole,
} from "@/lib/permissions";

import {
    NotFoundError,
    ValidationError,
} from "@/lib/api/errors";

import {
    successResponse,
} from "@/lib/api/responses";

import {
    withApiHandler,
} from "@/lib/api/route-handler";

import {
    workflowNoteSchema,
} from "@/lib/validators/resource-workflow";

import {
    assertResourceTransition,
} from "@/lib/workflow/resource-workflow";

import {
    createResourceHistoryItem,
} from "@/lib/workflow/add-resource-history";

import {
    getResourceBySlug,
} from "@/lib/data/resources";

import { logAudit } from "@/lib/audit";
import { ForbiddenError } from "@/lib/api/errors";

type RouteContext = {
    params: Promise<{
        slug: string;
    }>;
};

export const POST =
    withApiHandler(
        async (
            request: Request,
            context: RouteContext
        ) => {
            const session =
                await requireRole([
                    "SUPER_ADMIN",
                    "ADMIN",
                    "EDITOR",
                    "REVIEWER",
                    "SUBMITTER",
                ]);

            await connectDB();

            const { slug } =
                await context.params;

            const resource =
                await ResourceModel.findOne({
                    slug,
                });

            if (!resource) {
                throw new NotFoundError(
                    "Resource not found"
                );
            }

            if (
                session.user.role === "SUBMITTER" &&
                resource.createdBy?.toString() !== session.user.id &&
                resource.submittedBy?.toString() !== session.user.id
            ) {
                throw new ForbiddenError(
                    "You can only submit resources created by you."
                );
            }

            if (
                session.user.role === "SUBMITTER" &&
                (resource.published ||
                    resource.workflowStatus === "PUBLISHED")
            ) {
                throw new ForbiddenError(
                    "Published resources cannot be modified."
                );
            }

            const body =
                await request
                    .json()
                    .catch(() => ({}));

            const { note } =
                workflowNoteSchema.parse(body);

            const currentStatus =
                resource.workflowStatus ??
                "DRAFT";

            assertResourceTransition(
                currentStatus,
                "SUBMITTED"
            );
            const hasUploadedFile =
                Boolean(
                    resource.file?.key &&
                    resource.file?.url
                );

            const hasExternalUrl =
                Boolean(
                    resource.externalUrl
                        ?.trim()
                );

            if (
                !hasUploadedFile &&
                !hasExternalUrl
            ) {
                throw new ValidationError(
                    "Attach a file or provide an external URL before submitting this resource."
                );
            }
            if (
                !resource.title?.trim() ||
                !resource.author?.trim() ||
                !resource.dateOfIssue ||
                !resource.type?.trim() ||
                !resource.thematicArea?.trim() ||
                !resource.region?.trim() ||
                !resource.abstract?.trim() ||
                !resource.subjectKeywords?.some((keyword: string) => keyword.trim()) ||
                !resource.description?.trim()
            ) {
                throw new ValidationError(
                    "Author, title, date of issue, resource type, thematic area, region, subject keywords, abstract, and full description are required before submission."
                );
            }

            const now = new Date();

            resource.workflowStatus =
                "SUBMITTED";

            resource.published = false;

            resource.submittedBy =
                session.user.id;

            resource.submittedAt = now;

            resource.rejectionReason = "";

            resource.workflowHistory.push(
                createResourceHistoryItem({
                    action: "SUBMITTED",
                    fromStatus:
                        currentStatus,
                    toStatus: "SUBMITTED",
                    note,
                    actor: session.user,
                })
            );

            await resource.save();

            await logAudit({
                entity: "Resource",
                entityId:
                    resource._id.toString(),
                action: "SUBMIT",
                userId: session.user.id,
                userEmail:
                    session.user.email ?? "",
                changes: {
                    fromStatus:
                        currentStatus,
                    toStatus: "SUBMITTED",
                    note,
                },
            });

            const updated =
                await getResourceBySlug(
                    slug
                );

            return successResponse(
                updated,
                {
                    message:
                        "Resource submitted for review.",
                }
            );
        }
    );
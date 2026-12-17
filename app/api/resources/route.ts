import type {
  Resource,
} from "@/lib/types";

import {
  connectDB,
} from "@/lib/mongodb";

import ResourceModel from "@/models/Resource";
import CommunityModel from "@/models/Community";
import TaxonomyModel from "@/models/Taxonomy";

import {
  requireRole,
} from "@/lib/permissions";

import {
  resourceSchema,
} from "@/lib/validators/resource";

import {
  createdResponse,
} from "@/lib/api/responses";

import {
  withApiHandler,
} from "@/lib/api/route-handler";
import {
  ValidationError,
} from "@/lib/api/errors";

import {
  logAudit,
} from "@/lib/audit";

import {
  slugify,
} from "@/lib/utils/slug";

import {
  getAllResources,
  getResourceBySlug,
} from "@/lib/data/resources";
import { createResourceHistoryItem } from "@/lib/workflow/add-resource-history";

function parsePublicationDate(
  value?: string
): Date | null {
  if (!value) {
    return null;
  }

  const date = new Date(value);

  return Number.isNaN(
    date.getTime()
  )
    ? null
    : date;
}

export const GET =
  withApiHandler(async () => {
    const session =
      await requireRole([
        "SUPER_ADMIN",
        "ADMIN",
        "EDITOR",
        "REVIEWER",
        "SUBMITTER",
      ]);

    let resources =
      await getAllResources();

    if (session.user.role === "SUBMITTER") {
      resources = resources.filter(
        (resource) =>
          resource.createdBy === session.user.id ||
          resource.submittedBy === session.user.id
      );
    }

    return Response.json({
      data: resources,
      total: resources.length,
      page: 1,
      pageSize:
        resources.length,
    });
  });

export const POST =
  withApiHandler(
    async (
      request: Request
    ) => {
      const session =
        await requireRole([
          "SUPER_ADMIN",
          "ADMIN",
          "EDITOR",
          "SUBMITTER",
        ]);

      await connectDB();

      const body =
        await request.json();

      const validated =
        resourceSchema.parse(body);

      const taxonomy = await TaxonomyModel.findOne()
        .select("thematicAreas")
        .lean();
      const validThematicArea = taxonomy?.thematicAreas.some(
        (area: { slug: string }) => area.slug === validated.thematicArea
      );
      if (!validThematicArea) {
        throw new ValidationError("Select a valid thematic area.");
      }

      if (
        validated.communityId &&
        !(await CommunityModel.exists({ slug: validated.communityId }))
      ) {
        throw new ValidationError("Select a valid community.");
      }

      const baseSlug =
        slugify(
          validated.title
        );

      let slug = baseSlug;
      let counter = 2;

      while (
        await ResourceModel.exists({
          slug,
        })
      ) {
        slug =
          `${baseSlug}-${counter}`;

        counter += 1;
      }

      const relations =
        await (
          validated
        );

      const resource =
        await ResourceModel.create({
          ...validated,
          ...relations,
          slug,
          createdBy: session.user.id,

          published: false,
          workflowStatus: "DRAFT",

          summary: validated.abstract,
          thematicArea: validated.thematicArea,
          communityId: validated.communityId,
          region: validated.region,
          status: validated.status,
          dateOfIssue: parsePublicationDate(
            validated.dateOfIssue
          ),
          publicationDate:
            parsePublicationDate(
              validated.dateOfIssue
            ),

          workflowHistory: [
            createResourceHistoryItem({
              action: "CREATED",
              toStatus: "DRAFT",
              actor: session.user,
            }),
          ],
        });

      await logAudit({
        entity: "Resource",
        entityId:
          resource._id.toString(),
        action: "CREATE",
        userId:
          session.user.id,
        userEmail:
          session.user.email ?? "",
        changes: {
          title:
            validated.title,
          type:
            validated.type,
          slug,
        },
      });

      const created =
        await getResourceBySlug(
          slug
        );

      return createdResponse<
        Resource | null
      >(
        created,
        "Resource created successfully"
      );
    }
  );
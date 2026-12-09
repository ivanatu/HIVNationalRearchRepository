import type {
  Community,
} from "@/lib/types";

import {
  connectDB,
} from "@/lib/mongodb";

import CommunityModel from "@/models/Community";

import {
  requireRole,
} from "@/lib/permissions";

import {
  communitySchema,
} from "@/lib/validators/community";

import {
  createdResponse,
} from "@/lib/api/responses";

import {
  withApiHandler,
} from "@/lib/api/route-handler";

import {
  logAudit,
} from "@/lib/audit";

import {
  slugify,
} from "@/lib/utils/slug";

import {
  getAllCommunities,
  getCommunityBySlug,
} from "@/lib/data/communities";

export const GET =
  withApiHandler(async () => {
    const Communities =
      await getAllCommunities();
    return Response.json({
      data: Communities,
      total: Communities.length,
      page: 1,
      pageSize:
        Communities.length,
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
        ]);

      await connectDB();

      const body =
        await request.json();

      const validated =
        communitySchema.parse(body);

      const baseSlug =
        slugify(
          validated.name
        );

      let slug = baseSlug;
      let counter = 2;

      while (
        await CommunityModel.exists({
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

      const Community =
        await CommunityModel.create({
          ...validated,
          ...relations,
          slug,
        });

      

      await logAudit({
        entity: "Community",
        entityId:
          Community._id.toString(),
        action: "CREATE",
        userId:
          session.user.id,
        userEmail:
          session.user.email ?? "",
        changes: {
          name:
            validated.name,
          type:
            validated.type,
          slug,
        },
      });

      const created =
        await getCommunityBySlug(
          slug
        );

      return createdResponse<
        Community | null
      >(
        created,
        "Community created successfully"
      );
    }
  );
// // Site Config API — GET, PUT
// import { NextRequest, NextResponse } from "next/server";
// import { getSiteConfig, updateSiteConfig } from "@/lib/data/site-config";
// import { requireAdminSession } from "@/lib/auth/session";

// export async function GET() {
//   const config = await getSiteConfig();
//   return NextResponse.json({ data: config });
// }

// export async function PUT(req: NextRequest) {
//   try {
//     await requireAdminSession();
//     const body = await req.json();
//     const updated = await updateSiteConfig(body);
//     return NextResponse.json({ data: updated });
//   } catch (err) {
//     if (err instanceof Error && err.message === "Unauthorized") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
//     return NextResponse.json({ error: "Failed to update site config" }, { status: 500 });
//   }
// }
import { NextRequest } from "next/server";
import mongoose from "mongoose";

import { connectDB } from "@/lib/mongodb";
import { requireRole } from "@/lib/permissions";
import { transformDocument } from "@/lib/api/transformers";
import { siteConfigSchema } from "@/lib/validators/site-config";
import { logAudit } from "@/lib/audit";

import SiteConfig from "@/models/SiteConfig";

export async function GET(_req: NextRequest) {
  await connectDB();

  let config = await SiteConfig.findOne()
    .populate("featuredResourceIds")
    .populate("featuredCommunityIds");

  if (!config) {
    config = await SiteConfig.create({
      siteName: "Uganda HIV Research Repository",
      siteDescription: "",
      hero: {
        title: "",
        subtitle: "",
        ctaText: "",
        ctaHref: "",
        backgroundImage: "",
      },
      about: {
        title: "",
        summary: "",
      },
      contact: {
        email: "",
        phone: "",
        address: "",
      },
      socialLinks: {
        facebook: "",
        twitter: "",
        linkedin: "",
        youtube: "",
      },
      homepageStats: [],
      featured: {
        resourceIds: [],
        communityIds: [],
      },
    });
  }

  return Response.json(transformDocument(config));
}

export async function PUT(req: Request) {
  try {
    const session = await requireRole(["SUPER_ADMIN", "ADMIN"]);

    await connectDB();

    const body = await req.json();
    const validated = siteConfigSchema.parse(body);

    const payload = {
      ...validated,
      featured: {
        resourceIds: validated.featured.resourceIds.map(
          (id) => new mongoose.Types.ObjectId(id)
        ),
        communityIds: validated.featured.communityIds.map(
          (id) => new mongoose.Types.ObjectId(id)
        ),
      },
    };

    let existing = await SiteConfig.findOne();

    if (!existing) {
      existing = await SiteConfig.create(payload);
    } else {
      existing = await SiteConfig.findByIdAndUpdate(
        existing._id,
        payload,
        {
          new: true,
          runValidators: true,
        }
      )
        .populate("featuredResourceIds")
        .populate("featuredCommunityIds");
    }

    await logAudit({
      entity: "SiteConfig",
      entityId: existing!._id.toString(),
      action: "UPDATE",
      userId: session.user.id,
      userEmail: session.user.email || "",
      changes: validated,
    });

    return Response.json(transformDocument(existing));
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : "Failed to update site config" },
      { status: 400 }
    );
  }
}
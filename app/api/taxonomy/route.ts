// // Taxonomy API — GET, PUT
// import { NextRequest, NextResponse } from "next/server";
// import { getTaxonomy, updateTaxonomy } from "@/lib/data/taxonomy";
// import { requireAdminSession } from "@/lib/auth/session";

// export async function GET() {
//   const taxonomy = await getTaxonomy();
//   return NextResponse.json({ data: taxonomy });
// }

// export async function PUT(req: NextRequest) {
//   try {
//     await requireAdminSession();
//     const body = await req.json();
//     const updated = await updateTaxonomy(body);
//     return NextResponse.json({ data: updated });
//   } catch (err) {
//     if (err instanceof Error && err.message === "Unauthorized") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
//     return NextResponse.json({ error: "Failed to update taxonomy" }, { status: 500 });
//   }
// }

import { NextRequest } from "next/server";

import { connectDB } from "@/lib/mongodb";
import { requireRole } from "@/lib/permissions";
import { transformDocument } from "@/lib/api/transformers";
import { taxonomySchema } from "@/lib/validators/taxonomy";
import { logAudit } from "@/lib/audit";

import Taxonomy from "@/models/Taxonomy";

export async function GET(_req: NextRequest) {
  await connectDB();

  let taxonomy = await Taxonomy.findOne();

  if (!taxonomy) {
    taxonomy = await Taxonomy.create({
      projectStatuses: [],
      thematicAreas: [],
      communityTypes: [],
      resourceTypes: [],
      beneficiaryGroups: [],
      regions: [],
      districts: [],
    });
  }

  return Response.json(transformDocument(taxonomy));
}

export async function PUT(req: Request) {
  try {
    const session = await requireRole(["SUPER_ADMIN", "ADMIN"]);

    await connectDB();

    const body = await req.json();
    const validated = taxonomySchema.parse(body);

    let existing = await Taxonomy.findOne();

    if (!existing) {
      existing = await Taxonomy.create(validated);
    } else {
      existing = await Taxonomy.findByIdAndUpdate(
        existing._id,
        validated,
        {
          returnDocument: "after",
          runValidators: true,
        }
      );
    }

    await logAudit({
      entity: "Taxonomy",
      entityId: existing!._id.toString(),
      action: "UPDATE",
      userId: session.user.id,
      userEmail: session.user.email || "",
      changes: validated,
    });

    return Response.json(transformDocument(existing));
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : "Failed to update taxonomy" },
      { status: 400 }
    );
  }
}
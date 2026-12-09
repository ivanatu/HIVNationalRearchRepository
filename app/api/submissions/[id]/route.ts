
import { NextRequest } from "next/server";

import { connectDB } from "@/lib/mongodb";
import { requireRole } from "@/lib/permissions";
import { transformDocument } from "@/lib/api/transformers";
import { updateSubmissionSchema } from "@/lib/validators/submission";
import { logAudit } from "@/lib/audit";

import Submission from "@/models/Submission";
import { withApiHandler } from "@/lib/api/route-handler";
import { getSubmissionById } from "@/lib/data/submissions";
import { NotFoundError } from "@/lib/api/errors";
import { messageResponse, successResponse } from "@/lib/api/responses";

type SubmissionIdContext = {
  params: Promise<{
    id: string;
  }>;
};

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireRole(["SUPER_ADMIN", "ADMIN", "REVIEWER"]);

    await connectDB();

    const { id } = await params;
    const submission = await Submission.findById(id);

    if (!submission) {
      throw new NotFoundError("Submission not found");
    }

    return Response.json(transformDocument(submission));
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : "Unauthorized" },
      { status: 401 }
    );
  }
}

// export const GET =
//   withApiHandler(
//     async (
//       _request: Request,
//       context: SubmissionIdContext
//     ) => {
//       const { id } =
//         await context.params;

//          console.log("submission", id);

//       const submission =
//         await getSubmissionById(
//           id
//         );

//       if (!submission) {
//         throw new NotFoundError(
//           "Submission not found"
//         );
//       }
  
//       return successResponse(
//         submission
//       );
//     }
//   );

export const PUT =
  withApiHandler(
    async (
      request: Request,
      context: SubmissionIdContext
    ) => {
      const session =
        await requireRole([
          "SUPER_ADMIN",
          "ADMIN",
          "EDITOR",
        ]);

      await connectDB();

      const { id } =
        await context.params;

      const existing =
        await Submission.findOne({
          _id: id,
        });

      if (!existing) {
        throw new NotFoundError(
          "Submission not found"
        );
      }

      const body =
        await request.json();

      const validated =
        updateSubmissionSchema.parse(
          body
        );

      const updatePayload:
        Record<string, unknown> = {
          ...validated,
        };

      delete updatePayload.id;
      delete updatePayload.createdAt;
      delete updatePayload.updatedAt;

      await Submission.updateOne(
        {
          _id: existing._id,
        },
        {
          $set: updatePayload,
        },
        {
          runValidators: true,
        }
      );

      await logAudit({
        entity: "Submission",
        entityId:
          existing._id.toString(),
        action: "UPDATE",
        userId:
          session.user.id,
        userEmail:
          session.user.email || "",
        changes: validated,
      });

      const updated =
        await getSubmissionById(
          id
        );

      return successResponse(
        updated,
        {
          message:
            "Submission updated successfully",
        }
      );
    }
  );

export const PATCH = PUT;

export const DELETE =
  withApiHandler(
    async (
      _request: Request,
      context: SubmissionIdContext
    ) => {
      const session =
        await requireRole([
          "SUPER_ADMIN",
          "ADMIN",
        ]);

      await connectDB();

      const { id } =
        await context.params;

      const deleted =
        await Submission.findOneAndDelete({
          _id: id,
        });

      if (!deleted) {
        throw new NotFoundError(
          "Submission not found"
        );
      }

      await logAudit({
        entity: "Submission",
        entityId:
          deleted._id.toString(),
        action: "DELETE",
        userId:
          session.user.id,
        userEmail:
          session.user.email || "",
        changes: {
          id:
            deleted._id.toString(),
          name:
            deleted.name,
        },
      });

      return messageResponse(
        "Submission deleted successfully"
      );
    }
  );
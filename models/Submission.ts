import mongoose, { InferSchemaType, Schema } from "mongoose";
import { withBaseSchemaOptions } from "./helpers";
import { MODEL_NAMES } from "./names";

const SubmissionSchema = new Schema(
  {
    submissionType: { type: String, required: true, index: true },
    name: { type: String, required: true, trim: true },
    organisation: { type: String, default: "" },
    email: { type: String, required: true, trim: true, index: true },
    subject: { type: String, required: true, trim: true },
    message: { type: String, required: true },

    status: {
      type: String,
      enum: ["new", "read", "responded", "archived"],
      default: "new",
      index: true,
    },

    emailStatus: {
      type: String,
      enum: ["not_sent", "sent", "failed"],
      default: "not_sent",
      index: true,
    },

    adminNotes: { type: String, default: "" },
    submittedAt: { type: Date, default: Date.now },
  },
  withBaseSchemaOptions()
);

SubmissionSchema.index({
  name: "text",
  organisation: "text",
  email: "text",
  subject: "text",
  message: "text",
});


export type SubmissionDocument =
  InferSchemaType<
    typeof SubmissionSchema
  >;

const Submission =
  mongoose.models[
    MODEL_NAMES.SUBMISSION
  ] ||
  mongoose.model(
    MODEL_NAMES.SUBMISSION,
    SubmissionSchema
  );

export default Submission;

// export default mongoose.models.Submission ||
//   mongoose.model("Submission", SubmissionSchema);
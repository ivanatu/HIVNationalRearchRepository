import mongoose, {
  Schema,
} from "mongoose";

const EmailVerificationTokenSchema =
  new Schema(
    {
      userId: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true,
        unique: true,
      },
      tokenHash: {
        type: String,
        required: true,
        unique: true,
      },
      expiresAt: {
        type: Date,
        required: true,
        index: {
          expires: 0,
        },
      },
    },
    {
      timestamps: true,
      versionKey: false,
    }
  );

export default mongoose.models.EmailVerificationToken ||
  mongoose.model(
    "EmailVerificationToken",
    EmailVerificationTokenSchema
  );

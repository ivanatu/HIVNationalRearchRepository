import mongoose, { Schema }
  from "mongoose";

const AuditLogSchema =
  new Schema(
    {
      entity: String,

      entityId: String,

      action: String,

      userId: String,

      userEmail: String,

      changes: Schema.Types.Mixed,
    },
    {
      timestamps: true,
    }
  );

export default
  mongoose.models.AuditLog ||
  mongoose.model(
    "AuditLog",
    AuditLogSchema
  );
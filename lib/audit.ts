import AuditLog
  from "@/models/AuditLog";

export async function logAudit(
  payload: {
    entity: string;
    entityId: string;
    action: string;
    userId: string;
    userEmail: string;
    changes?: unknown;
  }
) {
  await AuditLog.create(payload);
}
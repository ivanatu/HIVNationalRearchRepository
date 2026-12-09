import { z } from "zod";

export const createSubmissionSchema = z.object({
  submissionType: z.string().default("contact"),
  name: z.string().min(2),
  organisation: z.string().optional().default(""),
  email: z.string().email(),
  subject: z.string().min(2),
  message: z.string().min(5),
});

export const updateSubmissionSchema = z.object({
  status: z
    .enum(["new", "read", "responded", "archived"])
    .optional(),

  emailStatus: z
    .enum(["not_sent", "sent", "failed"])
    .optional(),

  adminNotes: z.string().optional(),
});
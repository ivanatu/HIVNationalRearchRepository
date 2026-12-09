import { z } from "zod";

export const workflowNoteSchema = z.object({
  note: z
    .string()
    .trim()
    .max(
      3000,
      "The workflow note is too long."
    )
    .optional()
    .default(""),
});

export const rejectResourceSchema = z.object({
  reason: z
    .string()
    .trim()
    .min(
      5,
      "Provide a reason for rejecting the resource."
    )
    .max(
      3000,
      "The rejection reason is too long."
    ),
});

export const approveResourceSchema = z.object({
  note: z
    .string()
    .trim()
    .max(
      3000,
      "The approval note is too long."
    )
    .optional()
    .default(""),
});
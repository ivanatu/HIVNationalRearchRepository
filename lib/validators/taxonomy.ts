import { z } from "zod";

const taxonomyItemSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(1),
  slug: z.string().min(1),
  description: z.string().optional().default(""),
});

export const taxonomySchema = z.object({
  thematicAreas: z.array(taxonomyItemSchema).default([]),

  resourceTypes: z
    .array(taxonomyItemSchema)
    .default([]),

  communityTypes: z
    .array(taxonomyItemSchema)
    .default([]),

  beneficiaryTags: z
    .array(taxonomyItemSchema)
    .default([]),
});
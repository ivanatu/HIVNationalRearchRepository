import { z } from "zod";

const taxonomyItemSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(1),
  slug: z.string().min(1),
});

export const taxonomySchema = z.object({
  valueChains: z.array(taxonomyItemSchema).default([]),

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
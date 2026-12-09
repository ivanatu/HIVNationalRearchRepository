import {
  z,
} from "zod";
import {
  RESOURCE_IDENTIFIER_TYPES,
} from "@/lib/resource-constants";
import {
  UGANDA_REGIONS,
} from "@/lib/geography/nominatim";

const optionalUrlSchema = z
  .string()
  .trim()
  .refine(
    (value) => {
      if (!value) {
        return true;
      }

      if (value.startsWith("/")) {
        return true;
      }

      try {
        new URL(value);
        return true;
      } catch {
        return false;
      }
    },
    {
      message:
        "Enter a valid URL or local path.",
    }
  );

const publicationDateSchema = z
  .string()
  .trim()
  .refine(
    (value) => {
      if (!value) {
        return true;
      }

      return !Number.isNaN(
        Date.parse(value)
      );
    },
    {
      message:
        "Enter a valid publication date.",
    }
  );

const dateOfIssueSchema = z
  .string()
  .trim()
  .min(1, "Date of issue is required.")
  .refine(
    (value) => !Number.isNaN(Date.parse(value)),
    { message: "Enter a valid date of issue." }
  );

export const resourceSchema =
  z.object({
    author: z.string().trim().min(1, "Author is required."),
    otherAuthors: z.array(z.string().trim()).default([]),
    title: z
      .string()
      .trim()
      .min(
        2,
        "Resource title is required."
      ),

    otherTitles: z.array(z.string().trim()).default([]),

    dateOfIssue: dateOfIssueSchema,

    publisher: z.string().trim().optional().default(""),
    placeOfPublication: z.string().trim().optional().default(""),
    citation: z.string().trim().optional().default(""),
    seriesReportNumbers: z.array(z.string().trim()).default([]),
    identifiers: z.array(z.object({
      type: z.enum(RESOURCE_IDENTIFIER_TYPES),
      value: z.string().trim().min(1, "Identifier number is required."),
    })).default([]),

    type: z
      .string()
      .trim()
      .min(
        1,
        "Resource type is required."
      ),

    summary: z
      .string()
      .trim()
      .optional()
      .default(""),

    abstract: z.string().trim().min(2, "Abstract is required."),

    subjectKeywords: z.array(
      z.string().trim().min(1, "Subject keywords cannot be empty.")
    ).min(1, "At least one subject keyword is required."),

    sponsors: z.array(z.string().trim()).default([]),

    thematicArea: z.string().trim().min(1, "Thematic area is required."),
    communityId: z.string().trim().optional().default(""),
    region: z.enum(UGANDA_REGIONS, {
      message: "Select a valid Uganda region.",
    }),
    status: z.string().trim().optional().default(""),

    description: z
      .string()
      .trim()
      .min(2, "Full description is required."),

    fileUrl: optionalUrlSchema
      .optional()
      .default(""),

    externalUrl: optionalUrlSchema
      .optional()
      .default(""),

    publicationDate:
      publicationDateSchema
        .optional()
        .default(""),

    featured: z
      .boolean()
      .default(false),

    published: z
      .boolean()
      .default(false),
  })

export const updateResourceSchema =
  resourceSchema.partial();
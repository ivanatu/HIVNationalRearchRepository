import {
  z,
} from "zod";

const optionalUrlSchema = z
  .string()
  .trim()
  .max(500)
  .refine(
    (value) => {
      if (!value) {
        return true;
      }

      try {
        const url = new URL(value);

        return [
          "http:",
          "https:",
        ].includes(url.protocol);
      } catch {
        return false;
      }
    },
    {
      message:
        "Enter a valid HTTP or HTTPS URL.",
    }
  );

const optionalEmailSchema = z
  .string()
  .trim()
  .max(200)
  .refine(
    (value) => {
      if (!value) {
        return true;
      }

      return z
        .string()
        .email()
        .safeParse(value)
        .success;
    },
    {
      message:
        "Enter a valid email address.",
    }
  );

export const communitySchema =
  z.object({
    name:
      z.string()
        .trim()
        .min(2),

    type:
      z.string()
        .trim()
        .min(2),
        
    summary:
      z.string()
        .trim()
        .min(2),

    description:
      z.string()
        .optional()
        .default(""),

    website:
      optionalUrlSchema.default(""),

    email:
      optionalEmailSchema.default(""),

    phone:
      z.string()
        .trim()
        .optional()
        .default(""),

    logo:
      optionalUrlSchema.default(""),
        
    region:
      z.string()
        .optional()
        .default(""),

    district:
      z.string()
        .optional()
        .default(""),

    regions:
      z.array(
        z.string()
      ).default([]),

    districtCoverage:
      z.array(
        z.string()
      ).default([]),

    featured:
      z.boolean()
        .default(false),

    published:
      z.boolean()
        .default(false),
  });

export const updateCommunitySchema =
  communitySchema.partial();
import { z } from "zod";

export const siteConfigSchema = z.object({
  siteName: z.string().optional().default("Uganda HIV Research Repository"),
  siteDescription: z.string().optional().default(""),

  hero: z.object({
    title: z.string().optional().default(""),
    subtitle: z.string().optional().default(""),
    ctaText: z.string().optional().default(""),
    ctaHref: z.string().optional().default(""),
    backgroundImage: z.string().optional().default(""),
  }).optional().default({
  title: "",
  subtitle: "",
  ctaText: "",
  ctaHref: "",
  backgroundImage: "",
}),

  about: z.object({
    title: z.string().optional().default(""),
    summary: z.string().optional().default(""),
 }).optional().default({
  title: "",
  summary: "",
}),

  contact: z.object({
    email: z.string().optional().default(""),
    phone: z.string().optional().default(""),
    address: z.string().optional().default(""),
 }).optional().default({
  email: "",
  phone: "",
  address: "",
}),

  socialLinks: z.object({
    facebook: z.string().optional().default(""),
    twitter: z.string().optional().default(""),
    linkedin: z.string().optional().default(""),
    youtube: z.string().optional().default(""),
}).optional().default({
  facebook: "",
  twitter: "",
  linkedin: "",
  youtube: "",
}),

  homepageStats: z.array(
    z.object({
      label: z.string().optional().default(""),
      value: z.string().optional().default(""),
    })
  ).default([]),

  featured: z.object({
    resourceIds: z.array(z.string()).default([]),
    communityIds: z.array(z.string()).default([]),
  }).default({
    resourceIds: [],
    communityIds: [],
  }),
});
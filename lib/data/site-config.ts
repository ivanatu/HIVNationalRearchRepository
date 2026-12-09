// ============================================================
// Site Config Data Service — persisted in MongoDB.
// ============================================================
import { connectDB } from "@/lib/mongodb";
import SiteConfigModel from "@/models/SiteConfig";
import { SiteConfig } from "@/lib/types";

const DEFAULT_CONFIG: SiteConfig = {
  hero: {
    title: "Uganda's National HIV Research Knowledge Platform",
    subtitle:
      "Explore HIV research, thematic areas, community organisations, and resources from across Uganda.",
    ctaLabel: "Explore Resources",
    ctaUrl: "/resources",
    backgroundImage: "",
  },
  stats: {
    communities: 0,
    resources: 0,
    districts: 0,
  },
  featuredCommunityIds: [],
  featuredResourceIds: [],
  contactEmail: "uac@uac.go.ug",
  contactPhone: "+256 414 288065",
  aboutSummary:
    "The Uganda HIV Research Repository is a national digital platform for HIV and AIDS research, programme evidence, policy and learning.",
};

function mapSiteConfig(config: Record<string, unknown> | null): SiteConfig {
  if (!config) return DEFAULT_CONFIG;

  const idList = (value: unknown): string[] =>
    Array.isArray(value) ? value.map((id) => String(id)) : [];
  const hero = config.hero as Partial<SiteConfig["hero"]> | undefined;
  const stats = config.stats as Partial<SiteConfig["stats"]> | undefined;

  return {
    hero: { ...DEFAULT_CONFIG.hero, ...hero },
    stats: { ...DEFAULT_CONFIG.stats, ...stats },
    featuredCommunityIds: idList(config.featuredCommunityIds),
    featuredResourceIds: idList(config.featuredResourceIds),
    contactEmail:
      typeof config.contactEmail === "string"
        ? config.contactEmail
        : DEFAULT_CONFIG.contactEmail,
    contactPhone:
      typeof config.contactPhone === "string"
        ? config.contactPhone
        : DEFAULT_CONFIG.contactPhone,
    aboutSummary:
      typeof config.aboutSummary === "string"
        ? config.aboutSummary
        : DEFAULT_CONFIG.aboutSummary,
  };
}

export async function getSiteConfig(): Promise<SiteConfig> {
  await connectDB();
  const config = await SiteConfigModel.findOne().lean();
  return mapSiteConfig(config as Record<string, unknown> | null);
}

export async function updateSiteConfig(
  data: Partial<SiteConfig>
): Promise<SiteConfig> {
  await connectDB();
  const existing = await getSiteConfig();
  const updated: SiteConfig = { ...existing, ...data };
  const saved = await SiteConfigModel.findOneAndUpdate(
    {},
    updated,
    {
      upsert: true,
      new: true,
      runValidators: true,
      setDefaultsOnInsert: true,
    }
  ).lean();
  return mapSiteConfig(saved as Record<string, unknown> | null);
}

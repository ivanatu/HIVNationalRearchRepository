// ============================================================
// Taxonomy Data Service — persisted in MongoDB.
// ============================================================
import { connectDB } from "@/lib/mongodb";
import TaxonomyModel from "@/models/Taxonomy";
import { Taxonomy } from "@/lib/types";

const DEFAULT_TAXONOMY: Taxonomy = {
  thematicAreas: [],
  resourceTypes: [],
  communityTypes: [],
  beneficiaryTags: [],
};

function mapTaxonomy(
  taxonomy: Record<string, unknown> | null
): Taxonomy {
  if (!taxonomy) return DEFAULT_TAXONOMY;

  const mapItems = (items: unknown): Taxonomy["thematicAreas"] =>
    Array.isArray(items)
      ? items.map((item) => {
          const value = item as {
            _id?: { toString(): string };
            id?: string;
            name?: string;
            slug?: string;
            description?: string;
          };
          return {
            id: value.id ?? value._id?.toString() ?? "",
            name: value.name ?? "",
            slug: value.slug ?? "",
            description: value.description ?? "",
          };
        })
      : [];

  return {
    thematicAreas: mapItems(taxonomy.thematicAreas ?? taxonomy.valueChains),
    resourceTypes: mapItems(taxonomy.resourceTypes),
    communityTypes: mapItems(taxonomy.communityTypes),
    beneficiaryTags: mapItems(taxonomy.beneficiaryTags),
  };
}

export async function getTaxonomy(): Promise<Taxonomy> {
  await connectDB();
  const taxonomy = await TaxonomyModel.findOne().lean();
  return mapTaxonomy(taxonomy as Record<string, unknown> | null);
}

export async function updateTaxonomy(
  data: Partial<Taxonomy>
): Promise<Taxonomy> {
  await connectDB();
  const existing = await getTaxonomy();
  const updated: Taxonomy = { ...existing, ...data };
  const saved = await TaxonomyModel.findOneAndUpdate(
    {},
    updated,
    {
      upsert: true,
      new: true,
      runValidators: true,
      setDefaultsOnInsert: true,
    }
  ).lean();
  return mapTaxonomy(saved as Record<string, unknown> | null);
}

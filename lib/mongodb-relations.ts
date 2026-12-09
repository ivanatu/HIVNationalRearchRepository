import mongoose from "mongoose";
import Community from "@/models/Community";
import Resource from "@/models/Resource";

type SlugDocument = { _id: mongoose.Types.ObjectId; slug: string };
type SlugModel = { find: (filter: Record<string, unknown>) => { select: (fields: string) => { lean: () => Promise<SlugDocument[]> } } };

export async function resolveSlugsToIds(model: SlugModel, slugs: string[] | undefined, relationshipName = "relationship") {
  const cleanSlugs = Array.from(new Set((slugs ?? []).map((slug) => slug.trim()).filter(Boolean)));
  if (!cleanSlugs.length) return [];
  const documents = await model.find({ slug: { $in: cleanSlugs } }).select("_id slug").lean();
  const idBySlug = new Map(documents.map((document) => [document.slug, document._id]));
  const unresolved = cleanSlugs.filter((slug) => !idBySlug.has(slug));
  if (unresolved.length) throw new Error(`Unknown ${relationshipName}: ${unresolved.join(", ")}`);
  return cleanSlugs.map((slug) => idBySlug.get(slug)!);
}


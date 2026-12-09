// // ============================================================
// // Communities Data Service
// // ============================================================
// import path from "path";
// import { v4 as uuidv4 } from "uuid";
// import { Community, CommunityFilters } from "@/lib/types";
// import {
//   DATA_DIR,
//   readAllJsonFromDir,
//   readJsonFile,
//   writeJsonFile,
//   deleteJsonFile,
// } from "./base";
// import { uniqueSlug } from "@/lib/utils/slug";

// const PARTNERS_DIR = path.join(DATA_DIR, "communities");

// function communityPath(slug: string) {
//   return path.join(PARTNERS_DIR, `${slug}.json`);
// }

// export async function getAllCommunities(): Promise<Community[]> {
//   const items = await readAllJsonFromDir<Community>(PARTNERS_DIR);
//   return items.sort((a, b) => a.name.localeCompare(b.name));
// }

// export async function getPublishedCommunities(): Promise<Community[]> {
//   return (await getAllCommunities()).filter((p) => p.published);
// }

// export async function getCommunityBySlug(slug: string): Promise<Community | null> {
//   return readJsonFile<Community>(communityPath(slug));
// }

// export async function filterCommunities(
//   filters: CommunityFilters,
//   publishedOnly = true
// ): Promise<Community[]> {
//   let items = publishedOnly
//     ? await getPublishedCommunities()
//     : await getAllCommunities();

//   if (filters.search) {
//     const q = filters.search.toLowerCase();
//     items = items.filter(
//       (p) =>
//         p.name.toLowerCase().includes(q) ||
//         p.summary.toLowerCase().includes(q) ||
//         p.type.toLowerCase().includes(q)
//     );
//   }
//   if (filters.type) {
//     items = items.filter(
//       (p) => p.type.toLowerCase() === filters.type!.toLowerCase()
//     );
//   }
//   if (filters.region) {
//     items = items.filter((p) =>
//       p.regions.some(
//         (r) => r.toLowerCase() === filters.region!.toLowerCase()
//       )
//     );
//   }
//   if (filters.featured !== undefined) {
//     items = items.filter((p) => p.featured === filters.featured);
//   }
//   return items;
// }

// export async function createCommunity(
//   data: Omit<Community, "id" | "slug" | "updatedAt">
// ): Promise<Community> {
//   const existing = await getAllCommunities();
//   const existingSlugs = existing.map((p) => p.slug);
//   const id = uuidv4();
//   const slug = uniqueSlug(data.name, existingSlugs);
//   const community: Community = {
//     ...data,
//     id,
//     slug,
//     updatedAt: new Date().toISOString(),
//   };
//   await writeJsonFile(communityPath(slug), community);
//   return community;
// }

// export async function updateCommunity(
//   slug: string,
//   data: Partial<Community>
// ): Promise<Community | null> {
//   const existing = await getCommunityBySlug(slug);
//   if (!existing) return null;
//   const updated: Community = {
//     ...existing,
//     ...data,
//     id: existing.id,
//     slug: existing.slug,
//     updatedAt: new Date().toISOString(),
//   };
//   await writeJsonFile(communityPath(slug), updated);
//   return updated;
// }

// export async function deleteCommunity(slug: string): Promise<boolean> {
//   return deleteJsonFile(communityPath(slug));
// }

// export async function getFeaturedCommunities(limit = 4): Promise<Community[]> {
//   const items = await getPublishedCommunities();
//   return items.filter((p) => p.featured).slice(0, limit);
// }


// ============================================================
// Communities Data Service — MongoDB-backed compatibility layer
// Preserves the existing slug-based frontend contract.
// ============================================================

import "@/models/register";

import type {
  Community,
  CommunityFilters,
} from "@/lib/types";

import {
  connectDB,
} from "@/lib/mongodb";

import CommunityModel from "@/models/Community";

type PopulatedSlug = {
  slug?: string;
};

type CommunityDatabaseObject = {
  _id: unknown;
  slug: string;
  name: string;
  type?: string;
  summary?: string;
  description?: string;
  website?: string;
  email?: string;
  phone?: string;
  logo?: string;
  region?: string;
  district?: string;
  regions?: string[];
  districtCoverage?: string[];


  featured?: boolean;
  published?: boolean;
  createdBy?: unknown;
  updatedBy?: unknown;
  updatedAt?: Date | string;
};

function relationshipToSlug(
  value: PopulatedSlug | string | unknown
): string {
  if (
    typeof value === "object" &&
    value !== null &&
    "slug" in value &&
    typeof value.slug === "string"
  ) {
    return value.slug;
  }

  return String(value);
}

function mapCommunity(
  community: CommunityDatabaseObject
): Community {
  return {
    id: String(community._id),
    slug: community.slug,
    name: community.name,
    type: community.type ?? "",
    summary: community.summary ?? "",
    description:
      community.description ?? "",

    website: community.website ?? "",
    email: community.email ?? "",
    phone: community.phone ?? "",
    logo: community.logo ?? "",
    region: community.region ?? "",
    district: community.district ?? "",
    regions: community.regions ?? [],
    districtCoverage:
      community.districtCoverage ?? [],

    featured:
      community.featured ?? false,

    published:
      community.published ?? false,

    updatedAt:
      community.updatedAt instanceof Date
        ? community.updatedAt.toISOString()
        : community.updatedAt ??
          new Date(0).toISOString(),
  };
}

function communityQuery() {
  return CommunityModel.find({})
    
    ;
}

export async function getAllCommunities(): Promise<
  Community[]
> {
  await connectDB();

  const communities =
    await communityQuery()
      .sort({
        updatedAt: -1,
      })
      .lean();

  return (
    communities as unknown as CommunityDatabaseObject[]
  ).map(mapCommunity);
}

export async function getPublishedCommunities(): Promise<
  Community[]
> {
  await connectDB();

  const communities =
    await CommunityModel.find({
      published: true,
    })
      
      
      .sort({
        updatedAt: -1,
      })
      .lean();

  return (
    communities as unknown as CommunityDatabaseObject[]
  ).map(mapCommunity);
}

export async function getCommunityBySlug(
  slug: string
): Promise<Community | null> {
  await connectDB();

  const community =
    await CommunityModel.findOne({
      slug,
    })
      
      
      .lean();

  if (!community) {
    return null;
  }

  return mapCommunity(
    community as unknown as CommunityDatabaseObject
  );
}

export async function filterCommunities(
  filters: CommunityFilters,
  publishedOnly = true
): Promise<Community[]> {
  await connectDB();

  const query: Record<string, unknown> = {};

  if (publishedOnly) {
    query.published = true;
  }

  if (filters.search?.trim()) {
    query.$text = {
      $search: filters.search.trim(),
    };
  }

  if (filters.region) {
    const region =
      filters.region.trim();

    query.$or = [
      {
        region: {
          $regex: region,
          $options: "i",
        },
      },
      {
        regions: {
          $regex: region,
          $options: "i",
        },
      },
      {
        region: "National",
      },
    ];
  }

  if (
    filters.featured !== undefined
  ) {
    query.featured =
      filters.featured;
  }

  if (
    filters.published !== undefined
  ) {
    query.published =
      filters.published;
  }


  const communities =
      await CommunityModel.find(query)
        
        
        .sort({
          updatedAt: -1,
        })
        .lean();
  
    let mapped = (
      communities as unknown as CommunityDatabaseObject[]
    ).map(mapCommunity);

  return mapped;
}

export async function getFeaturedCommunities(
  limit = 3
): Promise<Community[]> {
  await connectDB();

  const communities =
    await CommunityModel.find({
      published: true,
      featured: true,
    })
      
      
      .sort({
        publicationDate: -1,
        updatedAt: -1,
      })
      .limit(limit)
      .lean();

  return (
    communities as unknown as CommunityDatabaseObject[]
  ).map(mapCommunity);
}

export async function getCommunityByRegion(): Promise<
  Record<string, Community[]>
> {
  const communities =
    await getPublishedCommunities();

  const grouped:
    Record<string, Community[]> = {};

  for (const community of communities) {
    const region =
      community.region || "Unknown";

    grouped[region] ??= [];
    grouped[region].push(community);
  }

  return grouped;
}

function escapeRegex(
  value: string
) {
  return value.replace(
    /[.*+?^${}()|[\]\\]/g,
    "\\$&"
  );
}
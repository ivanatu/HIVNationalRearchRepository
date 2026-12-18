import "@/models/register";

import type {
  Resource,
  ResourceFilters,
  ResourceWorkflowHistoryItem,
  ResourceWorkflowStatus,
} from "@/lib/types";
import type {
  ResourceFileType,
} from "@/lib/resource-constants";

import {
  connectDB,
} from "@/lib/mongodb";

import ResourceModel from "@/models/Resource";

type PopulatedReference = {
  _id?: unknown;
  slug?: string;
};

type WorkflowHistoryDatabaseObject = {
  _id?: unknown;
  action: ResourceWorkflowHistoryItem["action"];
  fromStatus?: ResourceWorkflowStatus;
  toStatus: ResourceWorkflowStatus;
  note?: string;
  actorId?: string;
  actorName?: string;
  actorEmail?: string;
  createdAt?: Date | string;
};

type ResourceFileDatabaseObject = {
  key?: string;
  fileType?: string;
  url?: string;
  originalName?: string;
  storedName?: string;
  mimeType?: string;
  size?: number;
  storageDriver?:
  | "local"
  | "s3";

  uploadedBy?: unknown;
  createdAt?: Date | string;

  uploadedAt?:
  | Date
  | string;
};

type ResourceDatabaseObject = {
  _id: unknown;
  slug: string;
  title: string;
  author?: string;
  otherAuthors?: string[];
  otherTitles?: string[];
  dateOfIssue?: Date | string | null;
  publisher?: string;
  placeOfPublication?: string;
  citation?: string;
  seriesReportNumbers?: string[];
  identifiers?: Resource["identifiers"];
  type?: string;
  summary?: string;
  abstract?: string;
  subjectKeywords?: string[];
  sponsors?: string[];
  thematicArea?: string;
  communityId?: string;
  region?: string;
  status?: string;
  description?: string;
  file?:
  | ResourceFileDatabaseObject
  | null;
  files?: ResourceFileDatabaseObject[];
  fileUrl?: string;
  externalUrl?: string;

  publicationDate?:
  | Date
  | string
  | null;

  featured?: boolean;
  published?: boolean;
  createdAt?: Date | string;
  updatedAt?: Date | string;
  workflowStatus?: ResourceWorkflowStatus;
  createdBy?: unknown;

  submittedBy?: unknown;
  submittedAt?: Date | string | null;

  reviewedBy?: unknown;
  reviewedAt?: Date | string | null;

  approvedBy?: unknown;
  approvedAt?: Date | string | null;

  rejectedBy?: unknown;
  rejectedAt?: Date | string | null;

  publishedBy?: unknown;
  publishedAt?: Date | string | null;

  reviewNotes?: string;
  rejectionReason?: string;

  workflowHistory?: WorkflowHistoryDatabaseObject[];
};

function referenceToSlug(
  value:
    | PopulatedReference
    | string
    | unknown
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

function mapResourceFile(
  file:
    | ResourceFileDatabaseObject
    | null
    | undefined
): Resource["file"] {
  if (
    !file ||
    !file.key ||
    !file.url
  ) {
    return undefined;
  }

  return {
    key: file.key,
    url: file.url,
    fileType: (file.fileType || "Other") as ResourceFileType,

    originalName:
      file.originalName ?? "",

    storedName:
      file.storedName ?? "",

    mimeType:
      file.mimeType ??
      "application/octet-stream",

    size:
      file.size ?? 0,

    storageDriver:
      file.storageDriver ??
      "local",

    uploadedBy:
      optionalReferenceToString(
        file.uploadedBy
      ) ?? "",

    uploadedAt:
      optionalDateToString(
        file.uploadedAt
      ) ??
      new Date(0).toISOString(),
  };
}

function dateToString(
  value:
    | Date
    | string
    | null
    | undefined
): string {
  if (!value) {
    return "";
  }

  if (value instanceof Date) {
    return value
      .toISOString()
      .slice(0, 10);
  }

  const parsed = new Date(value);

  if (Number.isNaN(parsed.getTime())) {
    return "";
  }

  return parsed
    .toISOString()
    .slice(0, 10);
}

function updatedAtToString(
  value:
    | Date
    | string
    | undefined
): string {
  if (value instanceof Date) {
    return value.toISOString();
  }

  if (typeof value === "string") {
    return value;
  }

  return new Date(0).toISOString();
}

function optionalDateToString(
  value?: Date | string | null
): string | undefined {
  if (!value) {
    return undefined;
  }

  const date =
    value instanceof Date
      ? value
      : new Date(value);

  if (
    Number.isNaN(date.getTime())
  ) {
    return undefined;
  }

  return date.toISOString();
}

function optionalReferenceToString(
  value: unknown
): string | undefined {
  if (!value) {
    return undefined;
  }

  if (
    typeof value === "object" &&
    value !== null &&
    "_id" in value
  ) {
    return String(value._id);
  }

  return String(value);
}

function mapWorkflowHistory(
  item: WorkflowHistoryDatabaseObject
): ResourceWorkflowHistoryItem {
  return {
    id: String(item._id ?? ""),
    action: item.action,
    fromStatus: item.fromStatus,
    toStatus: item.toStatus,
    note: item.note ?? "",
    actorId: item.actorId ?? "",
    actorName: item.actorName ?? "",
    actorEmail: item.actorEmail ?? "",
    createdAt:
      optionalDateToString(
        item.createdAt
      ) ?? new Date(0).toISOString(),
  };
}

function mapResource(
  resource: ResourceDatabaseObject
): Resource {
  return {
    id: String(resource._id),
    slug: resource.slug,
    author: resource.author ?? "",
    otherAuthors: resource.otherAuthors ?? [],
    title: resource.title,
    otherTitles: resource.otherTitles ?? [],
    dateOfIssue: dateToString(resource.dateOfIssue ?? resource.publicationDate),
    publisher: resource.publisher ?? "",
    placeOfPublication: resource.placeOfPublication ?? "",
    citation: resource.citation ?? "",
    seriesReportNumbers: resource.seriesReportNumbers ?? [],
    identifiers: resource.identifiers ?? [],
    type: resource.type ?? "",
    abstract: resource.abstract ?? resource.summary ?? "",
    summary: resource.summary ?? resource.abstract ?? "",
    subjectKeywords: resource.subjectKeywords ?? [],
    sponsors: resource.sponsors ?? [],
    thematicArea: resource.thematicArea ?? "",
    communityId: resource.communityId ?? "",
    region: resource.region ?? "",
    status: resource.status ?? "",
    description:
      resource.description ?? "",
    file:
      mapResourceFile(
        resource.file
      ),
    files: (resource.files ?? [])
      .map((file) => mapResourceFile(file))
      .filter((file): file is NonNullable<Resource["file"]> => Boolean(file)),

    fileUrl:
      resource.file?.url ??
      resource.fileUrl ??
      "",
    externalUrl:
      resource.externalUrl ?? "",

    publicationDate:
      dateToString(
        resource.publicationDate ?? resource.dateOfIssue
      ),

    featured:
      resource.featured ?? false,

    published:
      resource.published ?? false,

    updatedAt:
      updatedAtToString(
        resource.updatedAt
      ),
    createdAt:
      resource.createdAt instanceof Date
        ? resource.createdAt.toISOString()
        : resource.createdAt ?? new Date(0).toISOString(),
    workflowStatus:
      resource.workflowStatus ??
      (resource.published
        ? "PUBLISHED"
        : "DRAFT"),

    createdBy:
      optionalReferenceToString(
        resource.createdBy
      ),

    submittedBy:
      optionalReferenceToString(
        resource.submittedBy
      ),

    submittedAt:
      optionalDateToString(
        resource.submittedAt
      ),

    reviewedBy:
      optionalReferenceToString(
        resource.reviewedBy
      ),

    reviewedAt:
      optionalDateToString(
        resource.reviewedAt
      ),

    approvedBy:
      optionalReferenceToString(
        resource.approvedBy
      ),

    approvedAt:
      optionalDateToString(
        resource.approvedAt
      ),

    rejectedBy:
      optionalReferenceToString(
        resource.rejectedBy
      ),

    rejectedAt:
      optionalDateToString(
        resource.rejectedAt
      ),

    publishedBy:
      optionalReferenceToString(
        resource.publishedBy
      ),

    publishedAt:
      optionalDateToString(
        resource.publishedAt
      ),

    reviewNotes:
      resource.reviewNotes ?? "",

    rejectionReason:
      resource.rejectionReason ?? "",

    workflowHistory: (
      resource.workflowHistory ?? []
    ).map(mapWorkflowHistory),
  };
}

export async function getAllResources(): Promise<
  Resource[]
> {
  await connectDB();

  const resources =
    await ResourceModel.find({})
      
      
      .sort({
        updatedAt: -1,
      })
      .lean();

  return (
    resources as unknown as ResourceDatabaseObject[]
  ).map(mapResource);
}

export async function getPublishedResources(): Promise<
  Resource[]
> {
  await connectDB();

  const resources =
    await ResourceModel.find({
      published: true,
    })
      
      
      .sort({
        publicationDate: -1,
        updatedAt: -1,
      })
      .lean();

  return (
    resources as unknown as ResourceDatabaseObject[]
  ).map(mapResource);
}

export async function getResourceBySlug(
  slug: string
): Promise<Resource | null> {
  await connectDB();

  const resource =
    await ResourceModel.findOne({
      slug,
    })
      
      
      .lean();

  if (!resource) {
    return null;
  }

  return mapResource(
    resource as unknown as ResourceDatabaseObject
  );
}

export async function getFeaturedResources(
  limit = 3
): Promise<Resource[]> {
  await connectDB();

  const resources =
    await ResourceModel.find({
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
    resources as unknown as ResourceDatabaseObject[]
  ).map(mapResource);
}

export async function filterResources(
  filters: ResourceFilters,
  publishedOnly = true
): Promise<Resource[]> {
  await connectDB();

  const conditions: Record<
    string,
    unknown
  >[] = [];

  if (publishedOnly) {
    conditions.push({
      published: true,
    });
  }

  if (
    filters.published !== undefined
  ) {
    conditions.push({
      published:
        filters.published,
    });
  }

  if (
    filters.featured !== undefined
  ) {
    conditions.push({
      featured:
        filters.featured,
    });
  }

  if (filters.type?.trim()) {
    conditions.push({
      type: filters.type.trim(),
    });
  }

  if (filters.thematicArea?.trim()) {
    conditions.push({
      thematicArea: filters.thematicArea.trim(),
    });
  }

  if (filters.communityId?.trim()) {
    conditions.push({
      communityId: filters.communityId.trim(),
    });
  }

  if (filters.region?.trim()) {
    conditions.push({
      region: filters.region.trim(),
    });
  }

  if (filters.status?.trim()) {
    conditions.push({
      status: filters.status.trim(),
    });
  }

  if (filters.author?.trim()) {
    conditions.push({
      author: {
        $regex: filters.author.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
        $options: "i",
      },
    });
  }

  if (filters.search?.trim()) {
    conditions.push({
      $text: {
        $search:
          filters.search.trim(),
      },
    });
  }

  const query =
    conditions.length > 0
      ? {
        $and: conditions,
      }
      : {};

  const resources =
    await ResourceModel.find(query)
      
      
      .sort({
        publicationDate: -1,
        updatedAt: -1,
      })
      .lean();

  return (
    resources as unknown as ResourceDatabaseObject[]
  ).map(mapResource);
}


export async function getResourcesByWorkflowStatus(
  statuses: ResourceWorkflowStatus[]
): Promise<Resource[]> {
  await connectDB();

  const resources =
    await ResourceModel.find({
      workflowStatus: {
        $in: statuses,
      },
    })
      
      
      .sort({
        submittedAt: 1,
        updatedAt: -1,
      })
      .lean();

  return (
    resources as unknown as ResourceDatabaseObject[]
  ).map(mapResource);
}

export async function getReviewerQueue(): Promise<
  Resource[]
> {
  return getResourcesByWorkflowStatus([
    "SUBMITTED",
    "UNDER_REVIEW",
  ]);
}

export async function getApprovedResourceQueue(): Promise<
  Resource[]
> {
  return getResourcesByWorkflowStatus([
    "APPROVED",
  ]);
}
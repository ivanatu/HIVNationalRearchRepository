// Uganda HIV Research Repository — Type Definitions
import type { ResourceFileType, ResourceIdentifierType } from '@/lib/resource-constants';
export interface Coordinates { lat:number; lng:number }
export interface Community { id:string; slug:string; name:string; type:string; summary:string; description:string; website:string; email:string; phone:string; logo:string; region:string; district:string; regions:string[]; districtCoverage:string[]; featured:boolean; published:boolean; updatedAt:string; createdBy?:string; updatedBy?:string }
export interface Resource { id:string; slug:string; author:string; otherAuthors:string[]; title:string; otherTitles:string[]; dateOfIssue:string; publisher:string; placeOfPublication:string; citation:string; seriesReportNumbers:string[]; identifiers:ResourceIdentifier[]; type:string; subjectKeywords:string[]; abstract:string; sponsors:string[]; thematicArea:string; communityId:string; region:string; status:string; summary:string; description:string; fileUrl:string; externalUrl:string; publicationDate:string; featured:boolean; published:boolean; publishedBy?:string; publishedAt?:string; updatedAt:string; createdAt:string; createdBy?:string; workflowStatus:ResourceWorkflowStatus; submittedBy?:string; submittedAt?:string; reviewedBy?:string; reviewedAt?:string; approvedBy?:string; approvedAt?:string; rejectedBy?:string; rejectedAt?:string; rejectionReason:string; reviewNotes:string; workflowHistory:ResourceWorkflowHistoryItem[]; file?:ResourceFile }
export interface ResourceIdentifier { type:ResourceIdentifierType; value:string }
export interface TaxonomyItem { id:string; name:string; slug:string }
export interface Taxonomy { valueChains:TaxonomyItem[]; resourceTypes:TaxonomyItem[]; communityTypes:TaxonomyItem[]; beneficiaryTags:TaxonomyItem[] }
export interface HeroConfig { title:string; subtitle:string; ctaLabel:string; ctaUrl:string; backgroundImage:string }
export interface StatsConfig { communities:number; resources:number; districts:number }
export interface SiteConfig { hero:HeroConfig; stats:StatsConfig; featuredCommunityIds:string[]; featuredResourceIds:string[]; contactEmail:string; contactPhone:string; aboutSummary:string }
export interface CommunityFilters { search?:string; type?:string; region?:string; district?:string; featured?:boolean; published?:boolean }
export interface ResourceFilters { search?:string; author?:string; type?:string; thematicArea?:string; communityId?:string; region?:string; status?:string; featured?:boolean; published?:boolean }
export type ResourceWorkflowStatus='DRAFT'|'SUBMITTED'|'UNDER_REVIEW'|'APPROVED'|'REJECTED'|'PUBLISHED';
export type ResourceWorkflowAction='CREATED'|'UPDATED'|'SUBMITTED'|'REVIEW_STARTED'|'APPROVED'|'REJECTED'|'PUBLISHED'|'RETURNED_TO_DRAFT';
export interface ResourceWorkflowHistoryItem { id?:string; action:ResourceWorkflowAction; fromStatus?:ResourceWorkflowStatus|null; toStatus:ResourceWorkflowStatus; note:string; actorId:string; actorName:string; actorEmail:string; createdAt:string }
export type EmailDeliveryStatus = 'not_sent' | 'sent' | 'failed';
export type SubmissionStatus = 'new' | 'read' | 'responded' | 'archived';
export interface Submission { id:string; name:string; email:string; organisation?:string; subject:string; submissionType?:string; message:string; status:SubmissionStatus; adminNotes?:string; emailStatus:'not_sent'|'sent'|'failed'; submittedAt?:string; createdAt?:string; updatedAt:string }

export interface SessionUser { username:string; isLoggedIn:boolean }

export interface ResourceFile { key:string; fileType:ResourceFileType; url:string; originalName:string; storedName:string; mimeType:string; size:number; storageDriver:'local'|'s3'; uploadedBy:string; uploadedAt:string }
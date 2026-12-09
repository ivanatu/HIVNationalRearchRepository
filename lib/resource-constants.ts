export const RESOURCE_IDENTIFIER_TYPES = [
  "ISSN",
  "ISMN",
  "Government Document",
  "URI",
  "ISBN",
] as const;

export const RESOURCE_FILE_TYPES = [
  "PDF document",
  "Word document",
  "Spreadsheet",
  "CSV dataset",
  "Presentation",
  "Image",
  "Audio",
  "Video",
  "Other",
] as const;

export type ResourceIdentifierType =
  (typeof RESOURCE_IDENTIFIER_TYPES)[number];

export type ResourceFileType =
  (typeof RESOURCE_FILE_TYPES)[number];

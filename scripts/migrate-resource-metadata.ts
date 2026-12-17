import dotenv from "dotenv";
import path from "path";
import mongoose from "mongoose";
import "@/models/register";
import { connectDB } from "@/lib/mongodb";
import Resource from "@/models/Resource";
import Taxonomy from "@/models/Taxonomy";

dotenv.config({ path: path.join(process.cwd(), ".env.local") });

async function run() {
  await connectDB();

  const taxonomy = await Taxonomy.findOne().select("thematicAreas resourceTypes").lean();
  if (!taxonomy?.thematicAreas?.length) {
    throw new Error("Cannot migrate resources: no thematic areas are configured in MongoDB.");
  }

  const missingMetadataFilter = {
    $or: [
      { author: { $exists: false } },
      { otherAuthors: { $exists: false } },
      { otherTitles: { $exists: false } },
      { dateOfIssue: { $exists: false } },
      { publisher: { $exists: false } },
      { placeOfPublication: { $exists: false } },
      { citation: { $exists: false } },
      { seriesReportNumbers: { $exists: false } },
      { identifiers: { $exists: false } },
      { abstract: { $exists: false } },
      { subjectKeywords: { $exists: false } },
      { sponsors: { $exists: false } },
      { thematicArea: { $exists: false } },
      { communityId: { $exists: false } },
      { region: { $exists: false } },
      { status: { $exists: false } },
      {
        $and: [
          { file: { $ne: null } },
          { "file.fileType": { $exists: false } },
        ],
      },
    ],
  };

  const result = await Resource.updateMany(
    missingMetadataFilter,
    [
      {
        $set: {
          author: { $ifNull: ["$author", ""] },
          otherAuthors: { $ifNull: ["$otherAuthors", []] },
          otherTitles: { $ifNull: ["$otherTitles", []] },
          dateOfIssue: { $ifNull: ["$dateOfIssue", "$publicationDate"] },
          publisher: { $ifNull: ["$publisher", ""] },
          placeOfPublication: { $ifNull: ["$placeOfPublication", ""] },
          citation: { $ifNull: ["$citation", ""] },
          seriesReportNumbers: { $ifNull: ["$seriesReportNumbers", []] },
          identifiers: { $ifNull: ["$identifiers", []] },
          abstract: { $ifNull: ["$abstract", "$summary"] },
          subjectKeywords: { $ifNull: ["$subjectKeywords", []] },
          sponsors: { $ifNull: ["$sponsors", []] },
          thematicArea: { $ifNull: ["$thematicArea", ""] },
          communityId: { $ifNull: ["$communityId", ""] },
          region: { $ifNull: ["$region", ""] },
          status: { $ifNull: ["$status", ""] },
          summary: { $ifNull: ["$summary", "$abstract"] },
          file: {
            $cond: [
              { $eq: [{ $ifNull: ["$file", null] }, null] },
              "$file",
              {
                $mergeObjects: [
                  "$file",
                  { fileType: { $ifNull: ["$file.fileType", ""] } },
                ],
              },
            ],
          },
        },
      },
    ],
    { updatePipeline: true }
  );

  const [total, missingFields, missingClassification] = await Promise.all([
    Resource.countDocuments(),
    Resource.countDocuments({
      $or: [
        { author: { $exists: false } },
        { otherAuthors: { $exists: false } },
        { otherTitles: { $exists: false } },
        { dateOfIssue: { $exists: false } },
        { publisher: { $exists: false } },
        { placeOfPublication: { $exists: false } },
        { citation: { $exists: false } },
        { seriesReportNumbers: { $exists: false } },
        { identifiers: { $exists: false } },
        { abstract: { $exists: false } },
        { subjectKeywords: { $exists: false } },
        { sponsors: { $exists: false } },
        { thematicArea: { $exists: false } },
        { communityId: { $exists: false } },
        { region: { $exists: false } },
        { status: { $exists: false } },
      ],
    }),
    Resource.countDocuments({
      $or: [
        { thematicArea: "" },
        { region: "" },
      ],
    }),
  ]);

  if (missingFields) {
    throw new Error(`${missingFields} resource records are missing migrated metadata fields.`);
  }

  console.log(JSON.stringify({
    matchedResources: result.matchedCount,
    updatedResources: result.modifiedCount,
    remainingResourcesMissingMetadataFields: missingFields,
    resourcesNeedingHumanClassification: missingClassification,
    configuredThematicAreas: taxonomy.thematicAreas.length,
    configuredResourceTypes: taxonomy.resourceTypes?.length ?? 0,
    totalResources: total,
  }, null, 2));
}

run()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });

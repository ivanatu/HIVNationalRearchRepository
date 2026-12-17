import dotenv from "dotenv";
import path from "path";
import mongoose from "mongoose";
import { connectDB } from "@/lib/mongodb";
import Taxonomy from "@/models/Taxonomy";

dotenv.config({ path: path.join(process.cwd(), ".env.local") });

async function run() {
  await connectDB();

  const legacyRecords = await Taxonomy.collection
    .find({ valueChains: { $exists: true } })
    .toArray();
  let migrated = 0;

  for (const record of legacyRecords) {
    await Taxonomy.collection.updateOne(
      { _id: record._id },
      {
        $set: {
          thematicAreas: record.thematicAreas ?? record.valueChains ?? [],
        },
        $unset: { valueChains: "" },
      }
    );
    migrated += 1;
  }

  console.log(
    JSON.stringify(
      {
        taxonomyRecordsWithLegacyThematicAreas: legacyRecords.length,
        migratedTaxonomyRecords: migrated,
      },
      null,
      2
    )
  );
}

run()
  .catch((error) => {
    console.error("Thematic area migration failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });

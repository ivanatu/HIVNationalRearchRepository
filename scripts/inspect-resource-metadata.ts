import dotenv from "dotenv";
import path from "path";
import mongoose from "mongoose";
import "@/models/register";
import { connectDB } from "@/lib/mongodb";
import Resource from "@/models/Resource";
import Taxonomy from "@/models/Taxonomy";
import Community from "@/models/Community";

dotenv.config({ path: path.join(process.cwd(), ".env.local") });

async function run() {
  await connectDB();
  const [taxonomy, totalResources, resourcesMissing, communityCount] = await Promise.all([
    Taxonomy.findOne().lean(),
    Resource.countDocuments(),
    Resource.find({
      $or: [
        { thematicArea: { $exists: false } },
        { thematicArea: "" },
        { region: { $exists: false } },
        { region: "" },
      ],
    }).select("title thematicArea region status").lean(),
    Community.countDocuments(),
  ]);
  console.log(JSON.stringify({
    thematicAreas: taxonomy?.thematicAreas ?? taxonomy?.valueChains ?? [],
    projectStatuses: taxonomy?.projectStatuses ?? [],
    resourceTypes: taxonomy?.resourceTypes ?? [],
    totalResources,
    community: communityCount,
    resourcesMissingClassification: resourcesMissing,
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

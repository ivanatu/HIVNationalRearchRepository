import dotenv from "dotenv";
import path from "path";
import fs from "fs/promises";
import mongoose from "mongoose";

dotenv.config({ path: path.join(process.cwd(), ".env.local") });
import { connectDB } from "../lib/mongodb";
import Community from "../models/Community";
import Resource from "../models/Resource";
import Submission from "../models/Submission";
import Taxonomy from "../models/Taxonomy";
import SiteConfig from "../models/SiteConfig";

type RecordValue = { [key: string]: unknown };

async function readFolder(folder: string): Promise<RecordValue[]> {
  const dir = path.join(process.cwd(), "data", folder);
  try {
    const files = await fs.readdir(dir);
    const records: RecordValue[] = [];
    for (const file of files.filter((name) => name.endsWith(".json"))) {
      records.push(JSON.parse(await fs.readFile(path.join(dir, file), "utf8")));
    }
    return records;
  } catch {
    return [];
  }
}

async function readJson(file: string): Promise<any> {
  try { return JSON.parse(await fs.readFile(path.join(process.cwd(), "data", file), "utf8")); } catch { return null; }
}

(async () => {
  await connectDB();
  console.log("Connected to MongoDB");

  const [communities, resources, submissions, taxonomy, siteConfig] = await Promise.all([
    readFolder("communities"),
    readFolder("resources"),
    readFolder("submissions"),
    readJson(path.join("taxonomy", "taxonomy.json")),
    readJson(path.join("site", "config.json")),
  ]);

  if (process.argv.includes("--clear")) {
    await Promise.all([
      Community.deleteMany({}),
      Resource.deleteMany({}),
      Submission.deleteMany({}),
      Taxonomy.deleteMany({}),
      SiteConfig.deleteMany({}),
    ]);
  }

  if (communities.length) await Community.insertMany(communities, { ordered: false });
  if (resources.length) await Resource.insertMany(resources, { ordered: false });
  if (submissions.length) await Submission.insertMany(submissions, { ordered: false });
  if (taxonomy) await Taxonomy.findOneAndUpdate({}, taxonomy, { upsert: true, returnDocument: "after" });
  if (siteConfig) await SiteConfig.findOneAndUpdate({}, siteConfig, { upsert: true, returnDocument: "after" });

  console.log(`Migrated ${communities.length} communities, ${resources.length} resources`);
  await mongoose.disconnect();
})().catch(async (error) => {
  console.error(error);
  await mongoose.disconnect();
  process.exit(1);
});

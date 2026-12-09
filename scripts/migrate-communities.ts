import dotenv from "dotenv";
import fs from "node:fs/promises";
import path from "node:path";
import mongoose from "mongoose";

dotenv.config({ path: path.join(process.cwd(), ".env.local") });

import { connectDB } from "../lib/mongodb";
import Community from "../models/Community";
import { communitySchema } from "../lib/validators/community";

async function run() {
  const directory = path.join(process.cwd(), "data", "communities");
  const files = (await fs.readdir(directory))
    .filter((file) => file.endsWith(".json"))
    .sort();

  const communities = await Promise.all(
    files.map(async (file) => {
      const contents = await fs.readFile(path.join(directory, file), "utf8");
      const record: unknown = JSON.parse(contents);

      if (typeof record !== "object" || record === null || !("slug" in record)) {
        throw new Error(`Invalid community record in ${file}: missing slug.`);
      }

      const slug = record.slug;
      if (typeof slug !== "string" || !slug.trim()) {
        throw new Error(`Invalid community record in ${file}: slug must be a non-empty string.`);
      }

      return {
        slug: slug.trim(),
        data: communitySchema.parse(record),
      };
    })
  );

  await connectDB();

  const results = await Promise.all(
    communities.map(({ slug, data }) =>
      Community.updateOne(
        { slug },
        { $set: { slug, ...data } },
        { upsert: true, runValidators: true }
      )
    )
  );

  const inserted = results.filter((result) => result.upsertedCount > 0).length;
  const updated = results.length - inserted;
  console.log(
    `Migrated ${communities.length} communities to MongoDB (${inserted} inserted, ${updated} updated).`
  );
}

run()
  .catch((error) => {
    console.error("Community migration failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });

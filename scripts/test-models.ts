import dotenv from "dotenv";
import path from "path";
import mongoose from "mongoose";

dotenv.config({
  path: path.join(
    process.cwd(),
    ".env.local"
  ),
});

import "@/models/register";

import {
  connectDB,
} from "../lib/mongodb";

async function run() {
  await connectDB();

  const requiredModels = [
    "User",
    "AuditLog",
    "Community",
    "Technology",
    "Theme",
    "Resource",
    "Submission",
    "Taxonomy",
    "SiteConfig",
  ];

  const registeredModels =
    mongoose.modelNames();

  console.log(
    "Registered models:",
    registeredModels
  );

  const missing =
    requiredModels.filter(
      (model) =>
        !registeredModels.includes(
          model
        )
    );

  if (missing.length > 0) {
    throw new Error(
      `Missing models: ${missing.join(", ")}`
    );
  }

  console.log(
    "All models are registered correctly."
  );
}

run()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
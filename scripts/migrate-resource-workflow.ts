import dotenv from "dotenv";
import path from "path";
import mongoose from "mongoose";

dotenv.config({
  path: path.join(
    process.cwd(),
    ".env.local"
  ),
});

import { connectDB } from "@/lib/mongodb";
import ResourceModel from "@/models/Resource";

async function run() {
  await connectDB();

  const result =
  await ResourceModel.updateMany(
    {
      workflowStatus: {
        $exists: false,
      },
    },
    [
      {
        $set: {
          workflowStatus: {
            $cond: [
              {
                $eq: [
                  "$published",
                  true,
                ],
              },
              "PUBLISHED",
              "DRAFT",
            ],
          },

          reviewNotes: {
            $ifNull: [
              "$reviewNotes",
              "",
            ],
          },

          rejectionReason: {
            $ifNull: [
              "$rejectionReason",
              "",
            ],
          },

          workflowHistory: {
            $ifNull: [
              "$workflowHistory",
              [],
            ],
          },
        },
      },
    ],
    {
      updatePipeline: true,
    }
  );

  console.log(
    `Matched ${result.matchedCount} resources.`
  );

  console.log(
    `Updated ${result.modifiedCount} resources.`
  );

  process.exit(0);
}

run()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
import dotenv from "dotenv";
import path from "path";
import mongoose from "mongoose";

dotenv.config({
  path: path.join(
    process.cwd(),
    ".env.local"
  ),
});

import {
  connectDB,
} from "../lib/mongodb";

import User from "../models/User";
import Resource from "../models/Resource";

async function run() {
  await connectDB();

  const selfCreatedReviewers =
    await User.updateMany(
      {
        role: "REVIEWER",
        createdBy: null,
      },
      {
        $set: {
          role: "SUBMITTER",
        },
      }
    );

  const resources =
    await Resource.find({
      createdBy: null,
    });

  let backfilled = 0;

  for (const resource of resources) {
    let ownerId =
      resource.submittedBy;

    if (!ownerId) {
      const createdHistory =
        resource.workflowHistory?.find(
          (history: {
            action: string;
            actorId?: string;
          }) =>
            history.action === "CREATED"
        );

      if (
        createdHistory?.actorId &&
        mongoose.isValidObjectId(
          createdHistory.actorId
        )
      ) {
        ownerId =
          new mongoose.Types.ObjectId(
            createdHistory.actorId
          );
      }
    }

    if (ownerId) {
      await Resource.updateOne(
        {
          _id: resource._id,
        },
        {
          $set: {
            createdBy: ownerId,
          },
        }
      );

      backfilled += 1;
    }
  }

  console.log(
    JSON.stringify(
      {
        submittersUpdated:
          selfCreatedReviewers.modifiedCount,
        resourceOwnersBackfilled:
          backfilled,
      },
      null,
      2
    )
  );
}

run()
  .catch((error) => {
    console.error(
      "Submitter role migration failed:",
      error
    );
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });

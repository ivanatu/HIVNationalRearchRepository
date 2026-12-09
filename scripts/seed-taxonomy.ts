import dotenv from "dotenv";
import mongoose from "mongoose";

dotenv.config({ path: ".env.local" });

import { connectDB } from "../lib/mongodb";
import Taxonomy from "../models/Taxonomy";

async function run() {
  await connectDB();

  const taxonomy = {
    valueChains: [
      {
        name: "Coffee",
        slug: "coffee",
      },
      {
        name: "Dairy",
        slug: "dairy",
      },
      {
        name: "Maize",
        slug: "maize",
      },
      {
        name: "Poultry",
        slug: "poultry",
      },
    ],

    projectStatuses: [
      {
        name: "Planned",
        slug: "planned",
      },
      {
        name: "Active",
        slug: "active",
      },
      {
        name: "Completed",
        slug: "completed",
      },
      {
        name: "Suspended",
        slug: "suspended",
      },
    ],

    resourceTypes: [
      {
        name: "Report",
        slug: "report",
      },
      {
        name: "Guide",
        slug: "guide",
      },
      {
        name: "Toolkit",
        slug: "toolkit",
      },
      {
        name: "Policy Brief",
        slug: "policy-brief",
      },
    ],

    communityTypes: [
      {
        name: "Government",
        slug: "government",
      },
      {
        name: "NGO",
        slug: "ngo",
      },
      {
        name: "Private Sector",
        slug: "private-sector",
      },
      {
        name: "Development Community",
        slug: "development-community",
      },
    ],

    beneficiaryTags: [
      {
        name: "Farmers",
        slug: "farmers",
      },
      {
        name: "Women",
        slug: "women",
      },
      {
        name: "Youth",
        slug: "youth",
      },
      {
        name: "Cooperatives",
        slug: "cooperatives",
      },
    ],
  };

  const result = await Taxonomy.findOneAndUpdate(
    {},
    taxonomy,
    {
      upsert: true,
      new: true,
      runValidators: true,
    }
  );

  console.log("Taxonomy seeded successfully");
  console.log(result);
}

run()
  .catch((error) => {
    console.error("Taxonomy seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
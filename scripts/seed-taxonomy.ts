import dotenv from "dotenv";
import mongoose from "mongoose";

dotenv.config({ path: ".env.local" });

import { connectDB } from "../lib/mongodb";
import Taxonomy from "../models/Taxonomy";

async function run() {
  await connectDB();

  const taxonomy = {
    thematicAreas: [
      {
        name: "HIV prevention",
        slug: "hiv-prevention",
        description: "Biomedical, behavioural and structural prevention research.",
      },
      {
        name: "Care and treatment",
        slug: "care-and-treatment",
        description: "Clinical care, treatment and retention in care evidence.",
      },
      {
        name: "Social support and protection",
        slug: "social-support-and-protection",
        description: "Social, economic and community support for people affected by HIV.",
      },
      {
        name: "Systems strengthening",
        slug: "systems-strengthening",
        description: "Health systems, governance, workforce and service delivery research.",
      },
      {
        name: "Monitoring and evaluation",
        slug: "monitoring-and-evaluation",
        description: "Surveillance, indicators, programme performance and impact evidence.",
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
      returnDocument: "after",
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
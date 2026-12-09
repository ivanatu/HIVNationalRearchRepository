import dotenv from "dotenv";
import mongoose from "mongoose";

dotenv.config({ path: ".env.local" });

import { connectDB } from "../lib/mongodb";
import SiteConfig from "../models/SiteConfig";

async function run() {
  await connectDB();

  const config = {
    hero: {
      title: "Powering Agriculture with Sustainable Energy",
      subtitle:
        "Explore communities and resources across Uganda.",
      ctaLabel: "Explore Projects",
      backgroundImage: "/uploads/images/hero.jpg",
    },

    stats: {
      projects: 0,
      technologies: 0,
      themes: 0,
      communities: 0,
      resources: 0,
      districts: 0,
    },

    featuredTechnologyIds: [],
    featuredThemeIds: [],
    featuredCommunityIds: [],
    featuredResourceIds: [],

    contactEmail: "info@example.com",
    contactPhone: "+256700000000",

    aboutSummary:
      "Agri-Energy Desk is a knowledge platform for agricultural energy technologies, initiatives, communities and resources in Uganda.",
  };

  const result = await SiteConfig.findOneAndUpdate(
    {},
    config,
    {
      upsert: true,
      new: true,
      runValidators: true,
    }
  );

  console.log("Site configuration seeded successfully");
  console.log(result);
}

run()
  .catch((error) => {
    console.error("Site configuration seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
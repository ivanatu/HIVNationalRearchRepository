import dotenv from "dotenv";
import path from "path";
import bcrypt from "bcryptjs";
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

async function run() {
  const email =
    process.env.ADMIN_EMAIL
      ?.trim()
      .toLowerCase();

  const password =
    process.env.ADMIN_PASSWORD;

  if (!email) {
    throw new Error(
      "ADMIN_EMAIL is missing from .env.local"
    );
  }

  if (!password) {
    throw new Error(
      "ADMIN_PASSWORD is missing from .env.local"
    );
  }

  await connectDB();

  const passwordHash =
    await bcrypt.hash(
      password,
      12
    );

  const admin =
    await User.findOneAndUpdate(
      {
        email,
      },
      {
        $set: {
          name:
            "Super Administrator",
          email,
          passwordHash,
          role:
            "SUPER_ADMIN",
          active: true,
          passwordChangedAt:
            new Date(),
        },
      },
      {
        upsert: true,
        returnDocument: "after",
        runValidators: true,
      }
    );

  console.log(
    `Super administrator ready: ${admin.email}`
  );
}

run()
  .catch((error) => {
    console.error(
      "Admin creation failed:",
      error
    );

    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
import mongoose from "mongoose";

type MongooseCache = {
  connection:
    typeof mongoose | null;

  promise:
    Promise<typeof mongoose> | null;
};

declare global {
  // eslint-disable-next-line no-var
  var mongooseCache:
    MongooseCache | undefined;
}

const cache:
  MongooseCache =
  global.mongooseCache ?? {
    connection: null,
    promise: null,
  };

export async function connectDB() {
  const uri =
    process.env.MONGODB_URI;

  if (!uri) {
    throw new Error(
      "MONGODB_URI is missing. Add it to .env.local."
    );
  }

  if (cache.connection) {
    return cache.connection;
  }

  if (!cache.promise) {
    cache.promise =
      mongoose.connect(uri, {
        bufferCommands: false,
      });
  }

  try {
    cache.connection =
      await cache.promise;

    global.mongooseCache =
      cache;

    return cache.connection;
  } catch (error) {
    cache.promise = null;
    throw error;
  }
}
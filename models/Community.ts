import mongoose, {
  InferSchemaType,
  Schema,
} from "mongoose";

import {
  MODEL_NAMES,
} from "@/models/names";

const CommunitySchema = new Schema(
  {
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      index: true,
    },

    name: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },

    type: {
      type: String,
      default: "",
      index: true,
    },

    summary: {
      type: String,
      default: "",
    },

    description: {
      type: String,
      default: "",
    },

    website: {
      type: String,
      default: "",
    },

    email: {
      type: String,
      default: "",
      lowercase: true,
      trim: true,
    },

    phone: {
      type: String,
      default: "",
    },

    logo: {
      type: String,
      default: "",
    },

    region: {
      type: String,
      default: "",
      index: true,
    },

    district: {
      type: String,
      default: "",
      index: true,
    },

    regions: {
      type: [String],
      default: [],
    },

    districtCoverage: {
      type: [String],
      default: [],
    },

    featured: {
      type: Boolean,
      default: false,
      index: true,
    },

    published: {
      type: Boolean,
      default: false,
      index: true,
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
      index: true,
    },

    updatedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

CommunitySchema.index({
  name: "text",
  summary: "text",
  description: "text",
});

CommunitySchema.index({
  published: 1,
  status: 1,
  featured: -1,
  name: 1,
});


export type CommunityDocument =
  InferSchemaType<typeof CommunitySchema>;

const Community =
  mongoose.models[
    MODEL_NAMES.COMMUNITY
  ] ||
  mongoose.model(
    MODEL_NAMES.COMMUNITY,
    CommunitySchema
  );

export default Community;
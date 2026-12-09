import mongoose, { Schema } from "mongoose";
import { withBaseSchemaOptions } from "./helpers";

const HeroSchema = new Schema(
  {
    title: {
      type: String,
      default: "",
    },

    subtitle: {
      type: String,
      default: "",
    },

    ctaLabel: {
      type: String,
      default: "",
    },

    ctaUrl: {
      type: String,
      default: "",
    },

    backgroundImage: {
      type: String,
      default: "",
    },
  },
  {
    _id: false,
  }
);

const StatsSchema = new Schema(
  {    
    communities: {
      type: Number,
      default: 0,
    },

    resources: {
      type: Number,
      default: 0,
    },

    districts: {
      type: Number,
      default: 0,
    },
  },
  {
    _id: false,
  }
);

const SiteConfigSchema = new Schema(
  {
    hero: {
      type: HeroSchema,
      default: () => ({}),
    },

    stats: {
      type: StatsSchema,
      default: () => ({}),
    },

    featuredCommunityIds: [
      {
        type: Schema.Types.ObjectId,
        ref: "Community",
      },
    ],

    featuredResourceIds: [
      {
        type: Schema.Types.ObjectId,
        ref: "Resource",
      },
    ],

    contactEmail: {
      type: String,
      default: "",
    },

    contactPhone: {
      type: String,
      default: "",
    },

    aboutSummary: {
      type: String,
      default: "",
    },
  },
  withBaseSchemaOptions()
);

export default mongoose.models.SiteConfig ||
  mongoose.model("SiteConfig", SiteConfigSchema);
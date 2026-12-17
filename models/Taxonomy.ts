import mongoose, { Schema } from "mongoose";
import { withBaseSchemaOptions } from "./helpers";

const TaxonomyItemSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    slug: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      default: "",
      trim: true,
    },
  },
  {
    _id: true,
  }
);

const TaxonomySchema = new Schema(
  {
    thematicAreas: {
      type: [TaxonomyItemSchema],
      default: [],
    },

    resourceTypes: {
      type: [TaxonomyItemSchema],
      default: [],
    },

    communityTypes: {
      type: [TaxonomyItemSchema],
      default: [],
    },

    beneficiaryTags: {
      type: [TaxonomyItemSchema],
      default: [],
    },

    geography: {
      type: Schema.Types.Mixed,
      default: {},
    },
  },
  withBaseSchemaOptions()
);

export default mongoose.models.Taxonomy ||
  mongoose.model("Taxonomy", TaxonomySchema);
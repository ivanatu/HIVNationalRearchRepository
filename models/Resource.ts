import mongoose, {
  InferSchemaType,
  Schema,
} from "mongoose";

import {
  MODEL_NAMES,
} from "@/models/names";
import {
  RESOURCE_FILE_TYPES,
  RESOURCE_IDENTIFIER_TYPES,
} from "@/lib/resource-constants";

const workflowHistorySchema = new Schema(
  {
    action: {
      type: String,
      required: true,
      enum: [
        "CREATED",
        "UPDATED",
        "SUBMITTED",
        "REVIEW_STARTED",
        "APPROVED",
        "REJECTED",
        "PUBLISHED",
        "RETURNED_TO_DRAFT",
      ],
    },

    fromStatus: {
      type: String,
      enum: [
        "DRAFT",
        "SUBMITTED",
        "UNDER_REVIEW",
        "APPROVED",
        "REJECTED",
        "PUBLISHED",
      ],
      default: null,
    },

    toStatus: {
      type: String,
      required: true,
      enum: [
        "DRAFT",
        "SUBMITTED",
        "UNDER_REVIEW",
        "APPROVED",
        "REJECTED",
        "PUBLISHED",
      ],
    },

    note: {
      type: String,
      default: "",
      trim: true,
    },

    actorId: {
      type: String,
      required: true,
    },

    actorName: {
      type: String,
      default: "",
    },

    actorEmail: {
      type: String,
      default: "",
    },

    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    _id: true,
  }
);

const resourceFileSchema =
  new Schema(
    {
      key: {
        type: String,
        required: true,
        trim: true,
      },

      url: {
        type: String,
        required: true,
        trim: true,
      },

      originalName: {
        type: String,
        required: true,
        trim: true,
      },

      fileType: {
        type: String,
        enum: [...RESOURCE_FILE_TYPES, ""],
        default: "",
        trim: true,
      },

      storedName: {
        type: String,
        required: true,
        trim: true,
      },

      mimeType: {
        type: String,
        required: true,
        trim: true,
      },

      size: {
        type: Number,
        required: true,
        min: 0,
      },

      storageDriver: {
        type: String,
        enum: ["local", "s3"],
        required: true,
      },

      uploadedBy: {
        type:
          Schema.Types.ObjectId,

        ref: MODEL_NAMES.USER,
        default: null,
      },

      uploadedAt: {
        type: Date,
        default: Date.now,
      },
    },
    {
      _id: false,
    }
  );


const resourceSchema = new Schema(
  {
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      index: true,
    },

    title: {
      type: String,
      required: true,
      trim: true,
    },

    author: {
      type: String,
      default: "",
      trim: true,
    },

    otherAuthors: {
      type: [String],
      default: [],
    },

    otherTitles: {
      type: [String],
      default: [],
    },

    dateOfIssue: {
      type: Date,
      default: null,
      index: true,
    },

    publisher: {
      type: String,
      default: "",
      trim: true,
    },

    placeOfPublication: {
      type: String,
      default: "",
      trim: true,
    },

    citation: {
      type: String,
      default: "",
      trim: true,
    },

    seriesReportNumbers: {
      type: [String],
      default: [],
    },

    identifiers: {
      type: [{
        type: {
          type: String,
          enum: RESOURCE_IDENTIFIER_TYPES,
        },
        value: {
          type: String,
          trim: true,
        },
      }],
      default: [],
    },

    type: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },

    summary: {
      type: String,
      required: true,
      trim: true,
    },

    abstract: {
      type: String,
      default: "",
      trim: true,
    },

    subjectKeywords: {
      type: [String],
      default: [],
    },

    sponsors: {
      type: [String],
      default: [],
    },

    thematicArea: {
      type: String,
      trim: true,
      index: true,
    },

    communityId: {
      type: String,
      default: "",
      trim: true,
      index: true,
    },

    region: {
      type: String,
      trim: true,
      index: true,
    },

    status: {
      type: String,
      default: "",
      trim: true,
      index: true,
    },

    description: {
      type: String,
      default: "",
    },

    file: {
        type: resourceFileSchema,
        default: null,
    },

    files: {
      type: [resourceFileSchema],
      default: [],
    },

    fileUrl: {
      type: String,
      default: "",
      trim: true,
    },

    externalUrl: {
      type: String,
      default: "",
      trim: true,
    },

    publicationDate: {
      type: Date,
      default: null,
      index: true,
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
    workflowStatus: {
  type: String,
  enum: [
    "DRAFT",
    "SUBMITTED",
    "UNDER_REVIEW",
    "APPROVED",
    "REJECTED",
    "PUBLISHED",
  ],
  default: "DRAFT",
  index: true,
},

submittedBy: {
  type: Schema.Types.ObjectId,
  ref: MODEL_NAMES.USER,
  default: null,
},

createdBy: {
  type: Schema.Types.ObjectId,
  ref: MODEL_NAMES.USER,
  default: null,
  index: true,
},

submittedAt: {
  type: Date,
  default: null,
},

reviewedBy: {
  type: Schema.Types.ObjectId,
  ref: MODEL_NAMES.USER,
  default: null,
},

reviewedAt: {
  type: Date,
  default: null,
},

approvedBy: {
  type: Schema.Types.ObjectId,
  ref: MODEL_NAMES.USER,
  default: null,
},

approvedAt: {
  type: Date,
  default: null,
},

rejectedBy: {
  type: Schema.Types.ObjectId,
  ref: MODEL_NAMES.USER,
  default: null,
},

rejectedAt: {
  type: Date,
  default: null,
},

publishedBy: {
  type: Schema.Types.ObjectId,
  ref: MODEL_NAMES.USER,
  default: null,
},

publishedAt: {
  type: Date,
  default: null,
},

reviewNotes: {
  type: String,
  default: "",
},

rejectionReason: {
  type: String,
  default: "",
},

workflowHistory: {
  type: [workflowHistorySchema],
  default: [],
},

  },
  {
    timestamps: true,
    collection: "resources",
  }
);

resourceSchema.index({
  title: "text",
  summary: "text",
  description: "text",
});

resourceSchema.index({
  published: 1,
  featured: 1,
  publicationDate: -1,
  workflowStatus: 1,
  submittedAt: -1,
});

export type ResourceDocument =
  InferSchemaType<
    typeof resourceSchema
  >;

  const Resource =
    mongoose.models[
      MODEL_NAMES.RESOURCE
    ] ||
    mongoose.model(
      MODEL_NAMES.RESOURCE,
      resourceSchema
    );

// const ResourceModel =
//   models[MODEL_NAMES.Resource] ||
//   model(
//     MODEL_NAMES.Resource,
//     resourceSchema
//   );

export default Resource;
import mongoose, {
  InferSchemaType,
  Schema,
} from "mongoose";

export const USER_ROLES = [
  "SUPER_ADMIN",
  "ADMIN",
  "EDITOR",
  "REVIEWER",
  "SUBMITTER",
] as const;

export type UserRole =
  (typeof USER_ROLES)[number];

export const AUTH_PROVIDERS = [
  "credentials",
  "google",
] as const;

const UserSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },

    image: {
      type: String,
      default: "",
    },

    /*
     * Google-only users may not have a password.
     * Credentials users must have one.
     */
    passwordHash: {
      type: String,
      default: null,
      select: false,
    },

    role: {
      type: String,
      enum: USER_ROLES,
      default: "REVIEWER",
      required: true,
      index: true,
    },

    active: {
      type: Boolean,
      default: true,
      index: true,
    },

    authProviders: {
      type: [
        {
          type: String,
          enum: AUTH_PROVIDERS,
        },
      ],
      default: [],
    },

    emailVerifiedAt: {
      type: Date,
      default: null,
    },

    lastLoginAt: {
      type: Date,
      default: null,
    },

    passwordChangedAt: {
      type: Date,
      default: null,
    },

    createdBy: {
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

UserSchema.index({
  name: "text",
  email: "text",
});

export type UserDocument =
  InferSchemaType<typeof UserSchema>;

export default mongoose.models.User ||
  mongoose.model("User", UserSchema);
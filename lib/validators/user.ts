import { z } from "zod";

export const userRoleSchema =
  z.enum([
    "SUPER_ADMIN",
    "ADMIN",
    "EDITOR",
    "REVIEWER",
    "SUBMITTER",
  ]);

export const passwordSchema =
  z.string()
    .min(
      8,
      "Password must contain at least 8 characters"
    )
    .max(128)
    .regex(
      /[a-z]/,
      "Password must contain a lowercase letter"
    )
    .regex(
      /[A-Z]/,
      "Password must contain an uppercase letter"
    )
    .regex(
      /\d/,
      "Password must contain a number"
    );

export const createUserSchema =
  z.object({
    name: z.string()
      .trim()
      .min(2)
      .max(120),

    email: z.string()
      .trim()
      .email()
      .transform((value) =>
        value.toLowerCase()
      ),

    password: passwordSchema,

    role: userRoleSchema
      .default("EDITOR"),

    active: z.boolean()
      .default(true),
  });

export const updateUserSchema =
  z.object({
    name: z.string()
      .trim()
      .min(2)
      .max(120)
      .optional(),

    email: z.string()
      .trim()
      .email()
      .transform((value) =>
        value.toLowerCase()
      )
      .optional(),

    role: userRoleSchema.optional(),

    active: z.boolean().optional(),
  })
  .refine(
    (value) =>
      Object.keys(value).length > 0,
    {
      message:
        "At least one field must be provided",
    }
  );

export const adminResetPasswordSchema =
  z.object({
    newPassword: passwordSchema,
  });

export const changePasswordSchema =
  z.object({
    currentPassword:
      z.string().min(1),

    newPassword:
      passwordSchema,

    confirmPassword:
      z.string().min(1),
  })
  .refine(
    (value) =>
      value.newPassword ===
      value.confirmPassword,
    {
      message:
        "New passwords do not match",
      path: ["confirmPassword"],
    }
  )
  .refine(
    (value) =>
      value.currentPassword !==
      value.newPassword,
    {
      message:
        "The new password must be different from the current password",
      path: ["newPassword"],
    }
  );
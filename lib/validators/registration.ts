import { z } from "zod";

import {
  passwordSchema,
} from "@/lib/validators/user";

export const registerAccountSchema =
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
    confirmPassword: z.string(),
  }).refine(
    (value) =>
      value.password ===
      value.confirmPassword,
    {
      message: "Passwords do not match",
      path: ["confirmPassword"],
    }
  );

export const emailVerificationSchema =
  z.object({
    token: z.string().regex(/^[a-f0-9]{64}$/i),
  });

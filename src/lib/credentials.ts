import { z } from "zod";

/**
 * Rules for a sign-in email and password. The login form and the demo account in the
 * environment share them, so the app refuses at startup a demo password that no one could type
 * into the form.
 */
export const emailSchema = z.string().trim().toLowerCase().pipe(z.email());

export const passwordSchema = z
  .string()
  .min(8, "must have at least 8 characters")
  .max(128, "must have at most 128 characters")
  .regex(/^\S+$/, "must not contain spaces");

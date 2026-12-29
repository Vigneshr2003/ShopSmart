import { z } from "zod";

export const requestSignupOtpSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Full name must be at least 2 characters.")
    .max(80, "Full name is too long."),
  email: z.string().trim().email("Please enter a valid email address.").toLowerCase(),
  password: z
    .string()
    .min(6, "Password must be at least 6 characters.")
    .max(100, "Password is too long."),
});

export const resendOtpSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address.").toLowerCase(),
});

export const verifySignupOtpSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address.").toLowerCase(),
  otp: z
    .string()
    .trim()
    .regex(/^\d{6}$/, "Please enter the 6-digit verification code."),
});

export const loginSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address.").toLowerCase(),
  password: z.string().min(1, "Password is required."),
  portal: z.enum(["client", "admin"]).optional(),
});

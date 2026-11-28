import { z } from "zod";

export const loginSchema = z.object({
  identifier: z.string().trim().min(3).max(254),
  password: z.string().min(1).max(200),
});

export const passwordSchema = z.object({
  password: z.string().min(10, "Use at least 10 characters").max(128)
    .refine((v) => /[A-Za-z]/.test(v) && /[0-9]/.test(v), "Include at least one letter and one number"),
  confirm: z.string(),
}).refine((v) => v.password === v.confirm, { path: ["confirm"], message: "Passwords do not match" });

export const registerSchema = z.object({
  fullName: z.string().trim().min(2, "Enter your complete name").max(120),
  email: z.string().trim().pipe(z.email("Enter a valid email address")),
  phone: z.string().trim().regex(/^\+?[0-9][0-9\s()-]{6,18}$/, "Enter a valid contact number"),
  username: z.string().trim().toLowerCase().regex(/^[a-z0-9_.-]{3,40}$/, "3 to 40 letters, numbers, dots, dashes or underscores"),
  businessName: z.string().trim().max(120),
  businessType: z.string().trim().max(60),
}).and(passwordSchema);


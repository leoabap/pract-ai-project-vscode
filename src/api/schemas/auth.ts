import { z } from "zod";

// Schema for login request
export const loginSchema = z.object({
  email: z.email("Invalid email format").max(255),
  password: z.string().min(1, "Password is required"),
});

// Schema for refresh token request
export const refreshTokenSchema = z.object({
  refreshToken: z.string().min(1, "Refresh token is required"),
});

// Schema for auth response
export const authResponseSchema = z.object({
  accessToken: z.string(),
  refreshToken: z.string(),
  provider: z.object({
    id: z.number(),
    name: z.string(),
    businessName: z.string(),
    slug: z.string(),
    email: z.string(),
  }),
});

// TypeScript types inferred from schemas
export type LoginInput = z.infer<typeof loginSchema>;
export type RefreshTokenInput = z.infer<typeof refreshTokenSchema>;
export type AuthResponse = z.infer<typeof authResponseSchema>;

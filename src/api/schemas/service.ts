import { z } from "zod";
import { paginatedResponseSchema } from "./common";

// Schema for creating a new service
export const createServiceSchema = z.object({
  name: z.string().min(1, "Name is required").max(255),
  description: z.string().max(1000).nullish(),
  durationMinutes: z
    .number()
    .int("Duration must be an integer")
    .positive("Duration must be positive")
    .min(1, "Duration must be at least 1 minute")
    .max(1440, "Duration cannot exceed 24 hours (1440 minutes)"),
  price: z
    .number()
    .positive("Price must be positive")
    .multipleOf(0.01, "Price must have at most 2 decimal places")
    .min(0.01, "Price must be at least 0.01"),
  isActive: z.boolean().default(true),
  // providerId removed - will be set from authenticated user
});

// Schema for updating an existing service
export const updateServiceSchema = z.object({
  name: z.string().min(1, "Name is required").max(255).optional(),
  description: z.string().max(1000).nullish(),
  durationMinutes: z
    .number()
    .int("Duration must be an integer")
    .positive("Duration must be positive")
    .min(1, "Duration must be at least 1 minute")
    .max(1440, "Duration cannot exceed 24 hours (1440 minutes)")
    .optional(),
  price: z
    .number()
    .positive("Price must be positive")
    .multipleOf(0.01, "Price must have at most 2 decimal places")
    .min(0.01, "Price must be at least 0.01")
    .optional(),
  isActive: z.boolean().optional(),
});

// Schema for service response
export const serviceResponseSchema = z.object({
  id: z.number().int().positive(),
  name: z.string(),
  description: z.string().nullable(),
  durationMinutes: z.number().int().positive(),
  price: z.number(),
  isActive: z.boolean(),
  providerId: z.number().int().positive(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

// Schema for service list response
export const serviceListResponseSchema = paginatedResponseSchema(
  serviceResponseSchema
);

// TypeScript types inferred from schemas
export type CreateServiceInput = z.infer<typeof createServiceSchema>;
export type UpdateServiceInput = z.infer<typeof updateServiceSchema>;
export type ServiceResponse = z.infer<typeof serviceResponseSchema>;
export type ServiceListResponse = z.infer<typeof serviceListResponseSchema>;

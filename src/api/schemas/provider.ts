import { z } from "zod";
import { paginatedResponseSchema } from "./common";

// Schema for creating a new provider
export const createProviderSchema = z.object({
  name: z.string().min(1, "Name is required").max(255),
  businessName: z.string().min(1, "Business name is required").max(255),
  email: z.email("Invalid email format").max(255),
  phone: z
    .string()
    .min(10, "Phone must have at least 10 characters")
    .max(20, "Phone must not exceed 20 characters"),
  address: z.string().min(1, "Address is required").max(500),
  password: z.string().min(8, "Password must have at least 8 characters"),
});

// Schema for updating an existing provider
export const updateProviderSchema = z.object({
  name: z.string().min(1, "Name is required").max(255).optional(),
  businessName: z
    .string()
    .min(1, "Business name is required")
    .max(255)
    .optional(),
  email: z.email("Invalid email format").max(255).optional(),
  phone: z
    .string()
    .min(10, "Phone must have at least 10 characters")
    .max(20, "Phone must not exceed 20 characters")
    .optional(),
  address: z.string().max(500).nullable().optional(),
  password: z
    .string()
    .min(8, "Password must have at least 8 characters")
    .optional(),
});

// Schema for provider response
export const providerResponseSchema = z.object({
  id: z.number().int().positive(),
  name: z.string(),
  businessName: z.string(),
  slug: z.string(),
  email: z.email(),
  phone: z.string(),
  address: z.string().nullable(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

// Schema for provider list response
export const providerListResponseSchema = paginatedResponseSchema(
  providerResponseSchema
);

// Schema for revenue query params
export const revenueQuerySchema = z.object({
  month: z
    .string()
    .regex(/^\d{4}-\d{2}$/, "Month must be in YYYY-MM format")
    .refine((val) => {
      const [year, month] = val.split("-").map(Number);
      return (
        month !== undefined &&
        year !== undefined &&
        month >= 1 &&
        month <= 12 &&
        year >= 2000 &&
        year <= 2100
      );
    }, "Invalid month or year"),
});

// Schema for revenue response
export const revenueResponseSchema = z.object({
  total: z.number(),
  byDay: z.array(
    z.object({
      date: z.string(),
      revenue: z.number(),
    })
  ),
  byWeek: z.array(
    z.object({
      week: z.number(),
      revenue: z.number(),
    })
  ),
  byMonth: z.object({
    month: z.string(),
    revenue: z.number(),
  }),
});

// Schema for dashboard response
export const dashboardResponseSchema = z.object({
  totalAppointments: z.number(),
  attendanceRate: z.number(),
  upcomingAppointments: z.array(
    z.object({
      id: z.number(),
      date: z.date(),
      time: z.string(),
      clientName: z.string(),
      serviceName: z.string(),
      status: z.string(),
    })
  ),
});

// TypeScript types inferred from schemas
export type CreateProviderInput = z.infer<typeof createProviderSchema>;
export type UpdateProviderInput = z.infer<typeof updateProviderSchema>;
export type ProviderResponse = z.infer<typeof providerResponseSchema>;
export type ProviderListResponse = z.infer<typeof providerListResponseSchema>;
export type RevenueQuery = z.infer<typeof revenueQuerySchema>;
export type RevenueResponse = z.infer<typeof revenueResponseSchema>;
export type DashboardResponse = z.infer<typeof dashboardResponseSchema>;

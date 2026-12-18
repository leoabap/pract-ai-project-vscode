import { z } from "zod";
import { AppointmentStatus } from "@/generated/prisma/client";
import { paginatedResponseSchema } from "./common";

// Schema for creating a new appointment
export const createAppointmentSchema = z.object({
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be in YYYY-MM-DD format"),
  time: z.string().regex(/^\d{2}:\d{2}$/, "Time must be in HH:mm format"),
  clientName: z.string().min(1, "Client name is required").max(255),
  clientEmail: z.email("Invalid email format").max(255),
  clientPhone: z
    .string()
    .min(10, "Phone must have at least 10 characters")
    .max(20)
    .optional(),
  notes: z.string().max(1000).optional(),
});

// Schema for updating appointment status
export const updateAppointmentStatusSchema = z.object({
  status: z.enum(AppointmentStatus, {
    message: "Invalid status",
  }),
});

// Schema for appointment response
export const appointmentResponseSchema = z.object({
  id: z.number().int().positive(),
  date: z.date(),
  time: z.string(),
  status: z.enum(AppointmentStatus),
  clientName: z.string(),
  clientEmail: z.string(),
  clientPhone: z.string().nullable(),
  notes: z.string().nullable(),
  createdAt: z.date(),
  updatedAt: z.date(),
  providerId: z.number().int().positive(),
  serviceId: z.number().int().positive(),
  service: z
    .object({
      id: z.number().int().positive(),
      name: z.string(),
      description: z.string().nullable(),
      durationMinutes: z.number().int().positive(),
      price: z.number(),
    })
    .optional(),
});

// Schema for appointment list response
export const appointmentListResponseSchema = paginatedResponseSchema(
  appointmentResponseSchema
);

// Type exports
export type CreateAppointmentInput = z.infer<typeof createAppointmentSchema>;
export type UpdateAppointmentStatusInput = z.infer<
  typeof updateAppointmentStatusSchema
>;
export type AppointmentResponse = z.infer<typeof appointmentResponseSchema>;
export type AppointmentListResponse = z.infer<
  typeof appointmentListResponseSchema
>;

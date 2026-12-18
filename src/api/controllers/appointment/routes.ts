import type { FastifyInstance } from "fastify";
import {
  createAppointment,
  getAppointmentById,
  listAppointmentsByProvider,
  updateAppointmentStatus,
} from "./appointment";
import {
  createAppointmentSchema,
  updateAppointmentStatusSchema,
  appointmentResponseSchema,
  appointmentListResponseSchema,
} from "@/api/schemas/appointment";
import {
  messageResponseSchema,
  idParamSchema,
  paginationQuerySchema,
} from "@/api/schemas/common";
import { z } from "zod";
import { AppointmentStatus } from "@/generated/prisma/client";

// Query schema for appointment filters
const appointmentQuerySchema = paginationQuerySchema.extend({
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional(),
  status: z.enum(AppointmentStatus).optional(),
});

export async function appointmentRoutes(app: FastifyInstance) {
  // POST /api/services/:serviceId/appointments - Create a new appointment
  app.post(
    "/services/:serviceId/appointments",
    {
      schema: {
        params: z.object({
          serviceId: z.coerce.number().int().positive(),
        }),
        body: createAppointmentSchema,
        response: {
          201: appointmentResponseSchema,
          404: messageResponseSchema,
          400: messageResponseSchema,
        },
        tags: ["appointments"],
        description: "Create a new appointment for a service",
        summary: "Create appointment",
      },
    },
    createAppointment
  );

  // GET /api/appointments/:id - Get an appointment by ID
  app.get(
    "/appointments/:id",
    {
      schema: {
        params: idParamSchema,
        response: {
          200: appointmentResponseSchema,
          404: messageResponseSchema,
        },
        tags: ["appointments"],
        description: "Get an appointment by ID",
        summary: "Get appointment",
      },
    },
    getAppointmentById
  );

  // GET /api/providers/:providerId/appointments - List appointments for a provider
  app.get(
    "/providers/:providerId/appointments",
    {
      schema: {
        params: z.object({
          providerId: z.coerce.number().int().positive(),
        }),
        querystring: appointmentQuerySchema,
        response: {
          200: appointmentListResponseSchema,
        },
        tags: ["appointments"],
        description:
          "List all appointments for a provider with optional filters",
        summary: "List provider appointments",
      },
    },
    listAppointmentsByProvider
  );

  // PATCH /api/appointments/:id/status - Update appointment status
  app.patch(
    "/appointments/:id/status",
    {
      schema: {
        params: idParamSchema,
        body: updateAppointmentStatusSchema,
        response: {
          200: appointmentResponseSchema,
          404: messageResponseSchema,
        },
        tags: ["appointments"],
        description: "Update the status of an appointment",
        summary: "Update appointment status",
      },
    },
    updateAppointmentStatus
  );
}

import type { FastifyInstance } from "fastify";
import {
  createSchedule,
  getScheduleById,
  listSchedules,
  updateSchedule,
  deleteSchedule,
  listSchedulesByProvider,
} from "./schedule";
import {
  createScheduleSchema,
  updateScheduleSchema,
  scheduleResponseSchema,
  scheduleListResponseSchema,
} from "@/api/schemas/schedule";
import {
  messageResponseSchema,
  idParamSchema,
  paginationQuerySchema,
} from "@/api/schemas/common";
import { authenticate } from "@/api/handlers/authenticate";
import { z } from "zod";

// Extended pagination query schema with optional filters
const scheduleQuerySchema = paginationQuerySchema.extend({
  providerId: z.coerce.number().int().positive().optional(),
  dayOfWeek: z.string().optional(),
});

// Query schema for filtering schedules by provider
const providerScheduleQuerySchema = z.object({
  dayOfWeek: z.string().optional(),
});

export async function scheduleRoutes(app: FastifyInstance) {
  // POST /api/schedules - Create a new schedule (protected)
  app.post(
    "/",
    {
      preHandler: [authenticate],
      schema: {
        body: createScheduleSchema,
        response: {
          201: scheduleResponseSchema,
          404: messageResponseSchema,
          409: messageResponseSchema,
        },
        tags: ["schedules"],
        description:
          "Create a new schedule for a provider. Validates for time overlaps.",
        summary: "Create schedule",
      },
    },
    createSchedule
  );

  // GET /api/schedules - List all schedules with pagination and optional filters (public)
  app.get(
    "/",
    {
      schema: {
        querystring: scheduleQuerySchema,
        response: {
          200: scheduleListResponseSchema,
          404: messageResponseSchema,
        },
        tags: ["schedules"],
        description:
          "List all schedules with pagination. Can be filtered by providerId and dayOfWeek",
        summary: "List schedules",
      },
    },
    listSchedules
  );

  // GET /api/schedules/:id - Get a schedule by ID (public)
  app.get(
    "/:id",
    {
      schema: {
        params: idParamSchema,
        response: {
          200: scheduleResponseSchema,
          404: messageResponseSchema,
        },
        tags: ["schedules"],
        description: "Get a schedule by ID",
        summary: "Get schedule",
      },
    },
    getScheduleById
  );

  // PUT /api/schedules/:id - Update a schedule by ID (protected)
  app.put(
    "/:id",
    {
      preHandler: [authenticate],
      schema: {
        params: idParamSchema,
        body: updateScheduleSchema,
        response: {
          200: scheduleResponseSchema,
          404: messageResponseSchema,
          409: messageResponseSchema,
        },
        tags: ["schedules"],
        description: "Update a schedule by ID. Validates for time overlaps.",
        summary: "Update schedule",
      },
    },
    updateSchedule
  );

  // DELETE /api/schedules/:id - Delete a schedule by ID (protected)
  app.delete(
    "/:id",
    {
      preHandler: [authenticate],
      schema: {
        params: idParamSchema,
        response: {
          204: z.null(),
          404: messageResponseSchema,
        },
        tags: ["schedules"],
        description: "Delete a schedule by ID",
        summary: "Delete schedule",
      },
    },
    deleteSchedule
  );
}

export async function providerScheduleRoutes(app: FastifyInstance) {
  // GET /api/providers/:providerId/schedules - List all schedules for a specific provider
  app.get(
    "/:providerId/schedules",
    {
      schema: {
        params: z.object({
          providerId: z.coerce.number().int().positive(),
        }),
        querystring: providerScheduleQuerySchema,
        response: {
          200: z.array(scheduleResponseSchema),
          404: messageResponseSchema,
        },
        tags: ["providers", "schedules"],
        description:
          "List all schedules for a specific provider. Can be filtered by dayOfWeek",
        summary: "List provider schedules",
      },
    },
    listSchedulesByProvider
  );
}

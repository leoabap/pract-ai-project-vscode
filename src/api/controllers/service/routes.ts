import type { FastifyInstance } from "fastify";
import {
  createService,
  getServiceById,
  listServices,
  updateService,
  deleteService,
  listServicesByProvider,
} from "./service";
import {
  createServiceSchema,
  updateServiceSchema,
  serviceResponseSchema,
  serviceListResponseSchema,
} from "@/api/schemas/service";
import {
  messageResponseSchema,
  idParamSchema,
  paginationQuerySchema,
} from "@/api/schemas/common";
import { authenticate } from "@/api/handlers/authenticate";
import { z } from "zod";

// Extended pagination query schema with optional providerId filter
const serviceQuerySchema = paginationQuerySchema.extend({
  providerId: z.coerce.number().int().positive().optional(),
});

export async function serviceRoutes(app: FastifyInstance) {
  // POST /api/services - Create a new service (protected)
  app.post(
    "/",
    {
      preHandler: [authenticate],
      schema: {
        body: createServiceSchema,
        response: {
          201: serviceResponseSchema,
          404: messageResponseSchema,
        },
        tags: ["services"],
        description: "Create a new service for a provider",
        summary: "Create service",
      },
    },
    createService
  );

  // GET /api/services - List all services with pagination and optional provider filter (public)
  app.get(
    "/",
    {
      schema: {
        querystring: serviceQuerySchema,
        response: {
          200: serviceListResponseSchema,
          404: messageResponseSchema,
        },
        tags: ["services"],
        description:
          "List all services with pagination. Can be filtered by providerId",
        summary: "List services",
      },
    },
    listServices
  );

  // GET /api/services/:id - Get a service by ID (public)
  app.get(
    "/:id",
    {
      schema: {
        params: idParamSchema,
        response: {
          200: serviceResponseSchema,
          404: messageResponseSchema,
        },
        tags: ["services"],
        description: "Get a service by ID",
        summary: "Get service",
      },
    },
    getServiceById
  );

  // PUT /api/services/:id - Update a service by ID (protected)
  app.put(
    "/:id",
    {
      preHandler: [authenticate],
      schema: {
        params: idParamSchema,
        body: updateServiceSchema,
        response: {
          200: serviceResponseSchema,
          404: messageResponseSchema,
        },
        tags: ["services"],
        description: "Update a service by ID",
        summary: "Update service",
      },
    },
    updateService
  );

  // DELETE /api/services/:id - Delete a service by ID (protected)
  app.delete(
    "/:id",
    {
      preHandler: [authenticate],
      schema: {
        params: idParamSchema,
        response: {
          204: z.undefined(),
          404: messageResponseSchema,
        },
        tags: ["services"],
        description: "Delete a service by ID",
        summary: "Delete service",
      },
    },
    deleteService
  );
}

// Separate route registration for provider-nested services
export async function providerServiceRoutes(app: FastifyInstance) {
  // GET /api/providers/:providerId/services - List all services for a provider
  app.get(
    "/:providerId/services",
    {
      schema: {
        params: z.object({
          providerId: z.coerce.number().int().positive(),
        }),
        response: {
          200: z.array(serviceResponseSchema),
          404: messageResponseSchema,
        },
        tags: ["providers", "services"],
        description: "List all services for a specific provider",
        summary: "List provider services",
      },
    },
    listServicesByProvider
  );
}

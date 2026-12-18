import type { FastifyInstance } from "fastify";
import {
  createProvider,
  getProviderById,
  listProviders,
  updateProvider,
  deleteProvider,
  getProviderRevenue,
  getProviderDashboard,
} from "./provider";
import {
  createProviderSchema,
  updateProviderSchema,
  providerResponseSchema,
  providerListResponseSchema,
  revenueQuerySchema,
  revenueResponseSchema,
  dashboardResponseSchema,
} from "@/api/schemas/provider";
import {
  messageResponseSchema,
  idParamSchema,
  paginationQuerySchema,
} from "@/api/schemas/common";
import { authenticate } from "@/api/handlers/authenticate";

export async function providerRoutes(app: FastifyInstance) {
  // POST /api/providers - Create a new provider (public - for registration)
  app.post(
    "/",
    {
      schema: {
        body: createProviderSchema,
        response: {
          201: providerResponseSchema,
          409: messageResponseSchema,
        },
        tags: ["providers"],
        description: "Create a new provider",
        summary: "Create provider",
      },
    },
    createProvider
  );

  // GET /api/providers - List all providers with pagination (public)
  app.get(
    "/",
    {
      schema: {
        querystring: paginationQuerySchema,
        response: {
          200: providerListResponseSchema,
        },
        tags: ["providers"],
        description: "List all providers with pagination",
        summary: "List providers",
      },
    },
    listProviders
  );

  // GET /api/providers/revenue - Get revenue statistics (protected)
  // Must be before /:id route to avoid conflict
  app.get(
    "/revenue",
    {
      preHandler: [authenticate],
      schema: {
        querystring: revenueQuerySchema,
        response: {
          200: revenueResponseSchema,
          400: messageResponseSchema,
        },
        tags: ["providers"],
        description:
          "Get revenue statistics for authenticated provider by month",
        summary: "Get provider revenue",
      },
    },
    getProviderRevenue
  );

  // GET /api/providers/dashboard - Get dashboard statistics (protected)
  // Must be before /:id route to avoid conflict
  app.get(
    "/dashboard",
    {
      preHandler: [authenticate],
      schema: {
        response: {
          200: dashboardResponseSchema,
        },
        tags: ["providers"],
        description: "Get dashboard statistics for authenticated provider",
        summary: "Get provider dashboard",
      },
    },
    getProviderDashboard
  );

  // GET /api/providers/:id - Get a provider by ID (public)
  app.get(
    "/:id",
    {
      schema: {
        params: idParamSchema,
        response: {
          200: providerResponseSchema,
          404: messageResponseSchema,
        },
        tags: ["providers"],
        description: "Get a provider by ID",
        summary: "Get provider",
      },
    },
    getProviderById
  );

  // PUT /api/providers/:id - Update a provider by ID (protected)
  app.put(
    "/:id",
    {
      preHandler: [authenticate],
      schema: {
        params: idParamSchema,
        body: updateProviderSchema,
        response: {
          200: providerResponseSchema,
          404: messageResponseSchema,
          409: messageResponseSchema,
        },
        tags: ["providers"],
        description: "Update a provider by ID",
        summary: "Update provider",
      },
    },
    updateProvider
  );

  // DELETE /api/providers/:id - Delete a provider by ID (protected)
  app.delete(
    "/:id",
    {
      preHandler: [authenticate],
      schema: {
        params: idParamSchema,
        response: {
          204: {
            type: "null",
            description: "Provider deleted successfully",
          },
          404: messageResponseSchema,
        },
        tags: ["providers"],
        description: "Delete a provider by ID",
        summary: "Delete provider",
      },
    },
    deleteProvider
  );
}

import type { FastifyReply, FastifyRequest } from "fastify";
import { serviceRepository } from "@/lib/service-repository";
import { providerRepository } from "@/lib/provider-repository";
import type {
  CreateServiceInput,
  UpdateServiceInput,
} from "@/api/schemas/service";
import { Prisma, type Service } from "@/generated/prisma/client";

/**
 * Helper function to transform Service to plain object with number price
 */
function transformService(service: Service) {
  return {
    ...service,
    price: Number(service.price),
  };
}

/**
 * POST /api/services
 * Create a new service
 */
export async function createService(
  request: FastifyRequest,
  reply: FastifyReply
) {
  const data = request.body as CreateServiceInput;

  // Get authenticated provider ID
  const providerId = request.user.sub;

  try {
    const service = await serviceRepository.create({
      ...data,
      providerId,
    } as CreateServiceInput & { providerId: number });

    return reply.status(201).send(transformService(service));
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === "P2003") {
        return reply.status(404).send({
          message: "Provider not found",
        });
      }
    }
    throw error;
  }
}

/**
 * GET /api/services/:id
 * Get a service by ID
 */
export async function getServiceById(
  request: FastifyRequest,
  reply: FastifyReply
) {
  const { id } = request.params as { id: number };

  const service = await serviceRepository.findById(id);

  if (!service) {
    return reply.status(404).send({
      message: "Service not found",
    });
  }

  return reply.status(200).send(transformService(service));
}

/**
 * GET /api/services
 * List all services with pagination
 */
export async function listServices(
  request: FastifyRequest,
  reply: FastifyReply
) {
  const { page, limit, providerId } = request.query as {
    page: number;
    limit: number;
    providerId?: number;
  };

  // If providerId is provided, validate that provider exists
  if (providerId) {
    const provider = await providerRepository.findById(providerId);
    if (!provider) {
      return reply.status(404).send({
        message: "Provider not found",
      });
    }
  }

  const result = await serviceRepository.findAll(page, limit, providerId);

  return reply.status(200).send({
    data: result.data.map(transformService),
    pagination: result.pagination,
  });
}

/**
 * GET /api/providers/:providerId/services
 * List all services for a specific provider
 */
export async function listServicesByProvider(
  request: FastifyRequest,
  reply: FastifyReply
) {
  const { providerId } = request.params as { providerId: number };

  // Check if provider exists
  const provider = await providerRepository.findById(providerId);
  if (!provider) {
    return reply.status(404).send({
      message: "Provider not found",
    });
  }

  const services = await serviceRepository.findByProviderId(providerId);

  return reply.status(200).send(services.map(transformService));
}

/**
 * PUT /api/services/:id
 * Update a service by ID
 */
export async function updateService(
  request: FastifyRequest,
  reply: FastifyReply
) {
  const { id } = request.params as { id: number };
  const data = request.body as UpdateServiceInput;

  // Get authenticated provider ID
  const authenticatedProviderId = request.user.sub;

  try {
    // Check if service exists
    const existingService = await serviceRepository.findById(id);
    if (!existingService) {
      return reply.status(404).send({
        message: "Service not found",
      });
    }

    // Check if the service belongs to the authenticated provider
    if (existingService.providerId !== authenticatedProviderId) {
      return reply.status(403).send({
        error: "Forbidden",
        message: "You don't have permission to update this service",
      });
    }

    const updatedService = await serviceRepository.update(id, data);

    return reply.status(200).send(transformService(updatedService));
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === "P2025") {
        return reply.status(404).send({
          message: "Service not found",
        });
      }
    }
    throw error;
  }
}

/**
 * DELETE /api/services/:id
 * Delete a service by ID
 */
export async function deleteService(
  request: FastifyRequest,
  reply: FastifyReply
) {
  const { id } = request.params as { id: number };

  // Get authenticated provider ID
  const authenticatedProviderId = request.user.sub;

  try {
    // Check if service exists
    const existingService = await serviceRepository.findById(id);
    if (!existingService) {
      return reply.status(404).send({
        message: "Service not found",
      });
    }

    // Check if the service belongs to the authenticated provider
    if (existingService.providerId !== authenticatedProviderId) {
      return reply.status(403).send({
        error: "Forbidden",
        message: "You don't have permission to delete this service",
      });
    }

    await serviceRepository.delete(id);

    return reply.status(204).send();
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === "P2025") {
        return reply.status(404).send({
          message: "Service not found",
        });
      }
    }
    throw error;
  }
}

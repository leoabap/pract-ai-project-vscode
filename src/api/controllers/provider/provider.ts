import type { FastifyReply, FastifyRequest } from "fastify";
import { providerRepository } from "@/lib/provider-repository";
import type {
  CreateProviderInput,
  UpdateProviderInput,
  RevenueQuery,
} from "@/api/schemas/provider";
import { Prisma } from "@/generated/prisma/client";

/**
 * POST /api/providers
 * Create a new provider
 */
export async function createProvider(
  request: FastifyRequest<{ Body: CreateProviderInput }>,
  reply: FastifyReply
) {
  const data = request.body;

  try {
    // Check if email is already in use
    const existingProvider = await providerRepository.findByEmail(data.email);
    if (existingProvider) {
      return reply.status(409).send({
        message: "Email is already in use",
      });
    }

    // Hash password before storing
    const hashedPassword = await providerRepository.hashPassword(data.password);

    const provider = await providerRepository.create({
      ...data,
      password: hashedPassword,
    });

    // Remove password from response
    const { password: _, ...providerWithoutPassword } = provider;

    return reply.status(201).send(providerWithoutPassword);
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === "P2002") {
        return reply.status(409).send({
          message: "A provider with this email or slug already exists",
        });
      }
    }
    throw error;
  }
}

/**
 * GET /api/providers/:id
 * Get a provider by ID
 */
export async function getProviderById(
  request: FastifyRequest<{ Params: { id: number } }>,
  reply: FastifyReply
) {
  const id = request.params.id;

  const provider = await providerRepository.findById(id);

  if (!provider) {
    return reply.status(404).send({
      message: "Provider not found",
    });
  }

  // Remove password from response
  const { password: _, ...providerWithoutPassword } = provider;

  return reply.status(200).send(providerWithoutPassword);
}

/**
 * GET /api/providers
 * List all providers with pagination
 */
export async function listProviders(
  request: FastifyRequest<{
    Querystring: { page: number; limit: number };
  }>,
  reply: FastifyReply
) {
  const page = request.query.page;
  const limit = request.query.limit;

  const result = await providerRepository.findAll(page, limit);

  // Remove password from all providers
  const dataWithoutPasswords = result.data.map(
    ({ password: _, ...provider }) => provider
  );

  return reply.status(200).send({
    ...result,
    data: dataWithoutPasswords,
  });
}

/**
 * PUT /api/providers/:id
 * Update a provider by ID
 */
export async function updateProvider(
  request: FastifyRequest,
  reply: FastifyReply
) {
  const id = (request.params as { id: number }).id;
  const data = request.body as UpdateProviderInput;

  // Get authenticated provider ID
  const authenticatedProviderId = request.user.sub;

  try {
    // Check if the authenticated provider is trying to update their own profile
    if (id !== authenticatedProviderId) {
      return reply.status(403).send({
        error: "Forbidden",
        message: "You can only update your own profile",
      });
    }

    // Check if provider exists
    const existingProvider = await providerRepository.findById(id);
    if (!existingProvider) {
      return reply.status(404).send({
        message: "Provider not found",
      });
    }

    // Check if email is being changed and is already in use
    if (data.email && data.email !== existingProvider.email) {
      const emailTaken = await providerRepository.isEmailTaken(data.email, id);
      if (emailTaken) {
        return reply.status(409).send({
          message: "Email is already in use",
        });
      }
    }

    const updatedProvider = await providerRepository.update(id, data);

    // Remove password from response
    const { password: _, ...providerWithoutPassword } = updatedProvider;

    return reply.status(200).send(providerWithoutPassword);
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === "P2002") {
        return reply.status(409).send({
          message: "A provider with this email or slug already exists",
        });
      }
      if (error.code === "P2025") {
        return reply.status(404).send({
          message: "Provider not found",
        });
      }
    }
    throw error;
  }
}

/**
 * DELETE /api/providers/:id
 * Delete a provider by ID
 */
export async function deleteProvider(
  request: FastifyRequest,
  reply: FastifyReply
) {
  const id = (request.params as { id: number }).id;

  // Get authenticated provider ID
  const authenticatedProviderId = request.user.sub;

  try {
    // Check if the authenticated provider is trying to delete their own profile
    if (id !== authenticatedProviderId) {
      return reply.status(403).send({
        error: "Forbidden",
        message: "You can only delete your own profile",
      });
    }

    await providerRepository.delete(id);

    return reply.status(204).send();
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === "P2025") {
        return reply.status(404).send({
          message: "Provider not found",
        });
      }
    }
    throw error;
  }
}

/**
 * GET /api/providers/revenue
 * Get revenue statistics for authenticated provider
 */
export async function getProviderRevenue(
  request: FastifyRequest,
  reply: FastifyReply
) {
  const { month } = request.query as RevenueQuery;

  // Get authenticated provider ID
  const authenticatedProviderId = request.user.sub;

  try {
    // Parse year and month from the query string
    const [year, monthNum] = month.split("-").map(Number);

    if (
      !year ||
      !monthNum ||
      monthNum < 1 ||
      monthNum > 12 ||
      year < 2000 ||
      year > 2100
    ) {
      return reply.status(400).send({
        message: "Invalid month format. Use YYYY-MM",
      });
    }

    const revenue = await providerRepository.calculateRevenue(
      authenticatedProviderId,
      year,
      monthNum
    );

    return reply.status(200).send(revenue);
  } catch (error) {
    throw error;
  }
}

/**
 * GET /api/providers/dashboard
 * Get dashboard statistics for authenticated provider
 */
export async function getProviderDashboard(
  request: FastifyRequest,
  reply: FastifyReply
) {
  // Get authenticated provider ID
  const authenticatedProviderId = request.user.sub;

  try {
    const stats = await providerRepository.getDashboardStats(
      authenticatedProviderId
    );

    return reply.status(200).send(stats);
  } catch (error) {
    throw error;
  }
}

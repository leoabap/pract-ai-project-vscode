import { prisma } from "@/lib/prisma";
import type {
  CreateServiceInput,
  UpdateServiceInput,
} from "@/api/schemas/service";
import type { Service } from "@/generated/prisma/client";

export class ServiceRepository {
  /**
   * Create a new service
   */
  async create(
    data: CreateServiceInput & { providerId: number }
  ): Promise<Service> {
    return await prisma.service.create({
      data: {
        name: data.name,
        description: data.description ?? null,
        durationMinutes: data.durationMinutes,
        price: data.price,
        isActive: data.isActive ?? true,
        providerId: data.providerId,
      },
    });
  }

  /**
   * Update an existing service by ID
   */
  async update(id: number, data: UpdateServiceInput): Promise<Service> {
    const updateData: Record<string, unknown> = {};

    if (data.name !== undefined) updateData.name = data.name;
    if (data.description !== undefined)
      updateData.description = data.description;
    if (data.durationMinutes !== undefined)
      updateData.durationMinutes = data.durationMinutes;
    if (data.price !== undefined) updateData.price = data.price;
    if (data.isActive !== undefined) updateData.isActive = data.isActive;

    return await prisma.service.update({
      where: { id },
      data: updateData,
    });
  }

  /**
   * Find a service by ID
   */
  async findById(id: number): Promise<Service | null> {
    return await prisma.service.findUnique({
      where: { id },
    });
  }

  /**
   * Find all services with optional filtering by provider and pagination
   */
  async findAll(
    page: number = 1,
    limit: number = 20,
    providerId?: number
  ): Promise<{
    data: Service[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
    };
  }> {
    const skip = (page - 1) * limit;

    const where = providerId ? { providerId } : {};

    const [data, total] = await Promise.all([
      prisma.service.findMany({
        where,
        skip,
        take: limit,
        orderBy: {
          createdAt: "desc",
        },
      }),
      prisma.service.count({ where }),
    ]);

    return {
      data,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * Find all services by provider ID (without pagination)
   */
  async findByProviderId(providerId: number): Promise<Service[]> {
    return await prisma.service.findMany({
      where: { providerId },
      orderBy: {
        createdAt: "desc",
      },
    });
  }

  /**
   * Delete a service by ID
   */
  async delete(id: number): Promise<Service> {
    return await prisma.service.delete({
      where: { id },
    });
  }

  /**
   * Check if a service exists
   */
  async exists(id: number): Promise<boolean> {
    const service = await prisma.service.findUnique({
      where: { id },
      select: { id: true },
    });
    return service !== null;
  }

  /**
   * Check if a service belongs to a specific provider
   */
  async belongsToProvider(
    serviceId: number,
    providerId: number
  ): Promise<boolean> {
    const service = await prisma.service.findFirst({
      where: {
        id: serviceId,
        providerId,
      },
      select: { id: true },
    });
    return service !== null;
  }
}

// Export a singleton instance
export const serviceRepository = new ServiceRepository();

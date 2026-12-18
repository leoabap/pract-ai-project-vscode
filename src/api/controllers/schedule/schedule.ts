import type { FastifyReply, FastifyRequest } from "fastify";
import { scheduleRepository } from "@/lib/schedule-repository";
import { providerRepository } from "@/lib/provider-repository";
import type {
  CreateScheduleInput,
  UpdateScheduleInput,
} from "@/api/schemas/schedule";
import { Prisma } from "@/generated/prisma/client";

/**
 * POST /api/schedules
 * Create a new schedule
 */
export async function createSchedule(
  request: FastifyRequest<{ Body: CreateScheduleInput }>,
  reply: FastifyReply
) {
  const data = request.body;

  // Get authenticated provider ID
  const providerId = request.user.sub;

  try {
    const schedule = await scheduleRepository.create({
      ...data,
      providerId,
    } as CreateScheduleInput & { providerId: number });

    return reply.status(201).send(schedule);
  } catch (error) {
    if (error instanceof Error && error.message.includes("overlaps")) {
      return reply.status(409).send({
        message: error.message,
      });
    }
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
 * GET /api/schedules/:id
 * Get a schedule by ID
 */
export async function getScheduleById(
  request: FastifyRequest<{ Params: { id: number } }>,
  reply: FastifyReply
) {
  const id = request.params.id;

  const schedule = await scheduleRepository.findById(id);

  if (!schedule) {
    return reply.status(404).send({
      message: "Schedule not found",
    });
  }

  return reply.status(200).send(schedule);
}

/**
 * GET /api/schedules
 * List all schedules with pagination
 */
export async function listSchedules(
  request: FastifyRequest<{
    Querystring: {
      page: number;
      limit: number;
      providerId?: number;
      dayOfWeek?: string;
    };
  }>,
  reply: FastifyReply
) {
  const { page, limit, providerId, dayOfWeek } = request.query;

  // If providerId is provided, validate that provider exists
  if (providerId) {
    const provider = await providerRepository.findById(providerId);
    if (!provider) {
      return reply.status(404).send({
        message: "Provider not found",
      });
    }

    // If dayOfWeek is also provided, filter by both
    if (dayOfWeek) {
      const schedules = await scheduleRepository.findByProviderIdAndDay(
        providerId,
        dayOfWeek
      );
      return reply.status(200).send({
        data: schedules,
        pagination: {
          page: 1,
          limit: schedules.length,
          total: schedules.length,
          totalPages: 1,
        },
      });
    }

    // Otherwise, just filter by providerId
    const schedules = await scheduleRepository.findByProviderId(providerId);
    return reply.status(200).send({
      data: schedules,
      pagination: {
        page: 1,
        limit: schedules.length,
        total: schedules.length,
        totalPages: 1,
      },
    });
  }

  const result = await scheduleRepository.findAll(page, limit);

  return reply.status(200).send({
    data: result.data,
    pagination: result.pagination,
  });
}

/**
 * GET /api/providers/:providerId/schedules
 * List all schedules for a specific provider
 */
export async function listSchedulesByProvider(
  request: FastifyRequest<{
    Params: { providerId: number };
    Querystring: { dayOfWeek?: string };
  }>,
  reply: FastifyReply
) {
  const { providerId } = request.params;
  const { dayOfWeek } = request.query;

  // Check if provider exists
  const provider = await providerRepository.findById(providerId);
  if (!provider) {
    return reply.status(404).send({
      message: "Provider not found",
    });
  }

  // Filter by day if provided
  if (dayOfWeek) {
    const schedules = await scheduleRepository.findByProviderIdAndDay(
      providerId,
      dayOfWeek
    );
    return reply.status(200).send(schedules);
  }

  const schedules = await scheduleRepository.findByProviderId(providerId);

  return reply.status(200).send(schedules);
}

/**
 * PUT /api/schedules/:id
 * Update a schedule by ID
 */
export async function updateSchedule(
  request: FastifyRequest<{
    Params: { id: number };
    Body: UpdateScheduleInput;
  }>,
  reply: FastifyReply
) {
  const id = request.params.id;
  const data = request.body;

  // Get authenticated provider ID
  const authenticatedProviderId = request.user.sub;

  try {
    // Check if schedule exists
    const existingSchedule = await scheduleRepository.findById(id);
    if (!existingSchedule) {
      return reply.status(404).send({
        message: "Schedule not found",
      });
    }

    // Check if the schedule belongs to the authenticated provider
    if (existingSchedule.providerId !== authenticatedProviderId) {
      return reply.status(403).send({
        error: "Forbidden",
        message: "You don't have permission to update this schedule",
      });
    }

    const schedule = await scheduleRepository.update(id, data);

    return reply.status(200).send(schedule);
  } catch (error) {
    if (error instanceof Error) {
      if (error.message.includes("overlaps")) {
        return reply.status(409).send({
          message: error.message,
        });
      }
      if (error.message === "Schedule not found") {
        return reply.status(404).send({
          message: error.message,
        });
      }
    }
    throw error;
  }
}

/**
 * DELETE /api/schedules/:id
 * Delete a schedule by ID
 */
export async function deleteSchedule(
  request: FastifyRequest<{ Params: { id: number } }>,
  reply: FastifyReply
) {
  const id = request.params.id;

  // Get authenticated provider ID
  const authenticatedProviderId = request.user.sub;

  try {
    // Check if schedule exists
    const existingSchedule = await scheduleRepository.findById(id);
    if (!existingSchedule) {
      return reply.status(404).send({
        message: "Schedule not found",
      });
    }

    // Check if the schedule belongs to the authenticated provider
    if (existingSchedule.providerId !== authenticatedProviderId) {
      return reply.status(403).send({
        error: "Forbidden",
        message: "You don't have permission to delete this schedule",
      });
    }

    await scheduleRepository.delete(id);

    return reply.status(204).send();
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === "P2025") {
        return reply.status(404).send({
          message: "Schedule not found",
        });
      }
    }
    throw error;
  }
}

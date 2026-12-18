import { prisma } from "@/lib/prisma";
import type {
  CreateScheduleInput,
  UpdateScheduleInput,
} from "@/api/schemas/schedule";
import type { Schedule } from "@/generated/prisma/client";

export class ScheduleRepository {
  /**
   * Helper to convert time string (HH:mm) to minutes
   */
  private timeToMinutes(time: string): number {
    const parts = time.split(":").map(Number);
    const hours = parts[0] ?? 0;
    const minutes = parts[1] ?? 0;
    return hours * 60 + minutes;
  }

  /**
   * Check if two time ranges overlap
   */
  private timesOverlap(
    start1: string,
    end1: string,
    start2: string,
    end2: string
  ): boolean {
    const start1Minutes = this.timeToMinutes(start1);
    const end1Minutes = this.timeToMinutes(end1);
    const start2Minutes = this.timeToMinutes(start2);
    const end2Minutes = this.timeToMinutes(end2);

    // Check if ranges overlap: (start1 < end2) AND (start2 < end1)
    return start1Minutes < end2Minutes && start2Minutes < end1Minutes;
  }

  /**
   * Check if a new schedule would overlap with existing schedules for the same provider and day
   */
  async checkOverlap(
    providerId: number,
    dayOfWeek: string,
    startTime: string,
    endTime: string,
    excludeId?: number
  ): Promise<boolean> {
    const existingSchedules = await prisma.schedule.findMany({
      where: {
        providerId,
        dayOfWeek,
        ...(excludeId && { id: { not: excludeId } }),
      },
    });

    return existingSchedules.some((schedule) =>
      this.timesOverlap(
        startTime,
        endTime,
        schedule.startTime,
        schedule.endTime
      )
    );
  }

  /**
   * Create a new schedule
   */
  async create(
    data: CreateScheduleInput & { providerId: number }
  ): Promise<Schedule> {
    // Check for overlapping schedules
    const hasOverlap = await this.checkOverlap(
      data.providerId,
      data.dayOfWeek,
      data.startTime,
      data.endTime
    );

    if (hasOverlap) {
      throw new Error(
        `Schedule overlaps with an existing schedule for ${data.dayOfWeek}`
      );
    }

    return await prisma.schedule.create({
      data: {
        dayOfWeek: data.dayOfWeek,
        startTime: data.startTime,
        endTime: data.endTime,
        providerId: data.providerId,
      },
    });
  }

  /**
   * Update an existing schedule by ID
   */
  async update(id: number, data: UpdateScheduleInput): Promise<Schedule> {
    // Get current schedule to check providerId and dayOfWeek
    const currentSchedule = await prisma.schedule.findUnique({
      where: { id },
    });

    if (!currentSchedule) {
      throw new Error("Schedule not found");
    }

    // Determine final values for overlap check
    const finalDayOfWeek = data.dayOfWeek ?? currentSchedule.dayOfWeek;
    const finalStartTime = data.startTime ?? currentSchedule.startTime;
    const finalEndTime = data.endTime ?? currentSchedule.endTime;

    // Check for overlapping schedules (excluding current schedule)
    const hasOverlap = await this.checkOverlap(
      currentSchedule.providerId,
      finalDayOfWeek,
      finalStartTime,
      finalEndTime,
      id
    );

    if (hasOverlap) {
      throw new Error(
        `Schedule overlaps with an existing schedule for ${finalDayOfWeek}`
      );
    }

    const updateData: Record<string, unknown> = {};

    if (data.dayOfWeek !== undefined) updateData.dayOfWeek = data.dayOfWeek;
    if (data.startTime !== undefined) updateData.startTime = data.startTime;
    if (data.endTime !== undefined) updateData.endTime = data.endTime;

    return await prisma.schedule.update({
      where: { id },
      data: updateData,
    });
  }

  /**
   * Find a schedule by ID
   */
  async findById(id: number): Promise<Schedule | null> {
    return await prisma.schedule.findUnique({
      where: { id },
    });
  }

  /**
   * Find all schedules for a specific provider
   */
  async findByProviderId(providerId: number): Promise<Schedule[]> {
    return await prisma.schedule.findMany({
      where: { providerId },
      orderBy: [{ dayOfWeek: "asc" }, { startTime: "asc" }],
    });
  }

  /**
   * Find schedules for a specific provider and day
   */
  async findByProviderIdAndDay(
    providerId: number,
    dayOfWeek: string
  ): Promise<Schedule[]> {
    return await prisma.schedule.findMany({
      where: {
        providerId,
        dayOfWeek,
      },
      orderBy: { startTime: "asc" },
    });
  }

  /**
   * Find all schedules with pagination
   */
  async findAll(
    page: number = 1,
    limit: number = 10
  ): Promise<{
    data: Schedule[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
    };
  }> {
    const skip = (page - 1) * limit;

    const [data, total] = await Promise.all([
      prisma.schedule.findMany({
        skip,
        take: limit,
        orderBy: [
          { providerId: "asc" },
          { dayOfWeek: "asc" },
          { startTime: "asc" },
        ],
      }),
      prisma.schedule.count(),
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
   * Delete a schedule by ID
   */
  async delete(id: number): Promise<Schedule> {
    return await prisma.schedule.delete({
      where: { id },
    });
  }

  /**
   * Delete all schedules for a specific provider
   */
  async deleteByProviderId(providerId: number): Promise<{ count: number }> {
    return await prisma.schedule.deleteMany({
      where: { providerId },
    });
  }

  /**
   * Check if a schedule exists by ID
   */
  async exists(id: number): Promise<boolean> {
    const count = await prisma.schedule.count({
      where: { id },
    });
    return count > 0;
  }
}

// Export a singleton instance
export const scheduleRepository = new ScheduleRepository();

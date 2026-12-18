import { prisma } from "@/lib/prisma";
import type {
  CreateAppointmentInput,
  UpdateAppointmentStatusInput,
} from "@/api/schemas/appointment";
import type { Appointment, AppointmentStatus } from "@/generated/prisma/client";

export class AppointmentRepository {
  /**
   * Create a new appointment
   */
  async create(
    data: CreateAppointmentInput,
    serviceId: number,
    providerId: number
  ): Promise<Appointment> {
    return await prisma.appointment.create({
      data: {
        date: new Date(data.date),
        time: data.time,
        clientName: data.clientName,
        clientEmail: data.clientEmail,
        clientPhone: data.clientPhone ?? null,
        notes: data.notes ?? null,
        serviceId,
        providerId,
        status: "SCHEDULED",
      },
    });
  }

  /**
   * Update appointment status
   */
  async updateStatus(
    id: number,
    status: AppointmentStatus
  ): Promise<Appointment> {
    return await prisma.appointment.update({
      where: { id },
      data: { status },
    });
  }

  /**
   * Find an appointment by ID
   */
  async findById(id: number): Promise<Appointment | null> {
    return await prisma.appointment.findUnique({
      where: { id },
      include: {
        service: true,
      },
    });
  }

  /**
   * Find all appointments by provider ID with pagination and optional filters
   */
  async findByProviderId(
    providerId: number,
    page: number = 1,
    limit: number = 20,
    filters?: {
      date?: string;
      status?: AppointmentStatus;
    }
  ): Promise<{
    data: Appointment[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
    };
  }> {
    const skip = (page - 1) * limit;

    const where: any = { providerId };

    if (filters?.date) {
      where.date = new Date(filters.date);
    }

    if (filters?.status) {
      where.status = filters.status;
    }

    const [data, total] = await Promise.all([
      prisma.appointment.findMany({
        where,
        skip,
        take: limit,
        include: {
          service: true,
        },
        orderBy: [{ date: "asc" }, { time: "asc" }],
      }),
      prisma.appointment.count({ where }),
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
   * Find appointments by service and date range
   */
  async findByServiceAndDateRange(
    serviceId: number,
    startDate: Date,
    endDate: Date
  ): Promise<Appointment[]> {
    return await prisma.appointment.findMany({
      where: {
        serviceId,
        date: {
          gte: startDate,
          lte: endDate,
        },
      },
      orderBy: [{ date: "asc" }, { time: "asc" }],
    });
  }

  /**
   * Delete an appointment by ID
   */
  async delete(id: number): Promise<Appointment> {
    return await prisma.appointment.delete({
      where: { id },
    });
  }
}

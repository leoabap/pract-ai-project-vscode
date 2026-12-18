import { prisma } from "@/lib/prisma";
import type {
  CreateProviderInput,
  UpdateProviderInput,
} from "@/api/schemas/provider";
import type { Provider } from "@/generated/prisma/client";
import { generateSlug, generateUniqueSlug } from "@/lib/slug";
import bcrypt from "bcrypt";

export class ProviderRepository {
  /**
   * Create a new provider
   */
  async create(data: CreateProviderInput): Promise<Provider> {
    // Generate slug from business name
    const baseSlug = generateSlug(data.businessName);
    const slug = await generateUniqueSlug(baseSlug, (s) => this.isSlugTaken(s));

    return await prisma.provider.create({
      data: {
        name: data.name,
        businessName: data.businessName,
        slug,
        email: data.email,
        phone: data.phone,
        address: data.address,
        password: data.password,
      },
    });
  }

  /**
   * Update an existing provider by ID
   */
  async update(id: number, data: UpdateProviderInput): Promise<Provider> {
    const updateData: Record<string, unknown> = {};

    if (data.name !== undefined) updateData.name = data.name;
    if (data.businessName !== undefined) {
      updateData.businessName = data.businessName;
      // Regenerate slug if business name changes
      const baseSlug = generateSlug(data.businessName);
      const slug = await generateUniqueSlug(baseSlug, (s) =>
        this.isSlugTaken(s, id)
      );
      updateData.slug = slug;
    }
    if (data.email !== undefined) updateData.email = data.email;
    if (data.phone !== undefined) updateData.phone = data.phone;
    if (data.address !== undefined) updateData.address = data.address;
    if (data.password !== undefined) {
      updateData.password = await this.hashPassword(data.password);
    }

    return await prisma.provider.update({
      where: { id },
      data: updateData,
    });
  }

  /**
   * Find a provider by ID
   */
  async findById(id: number): Promise<Provider | null> {
    return await prisma.provider.findUnique({
      where: { id },
    });
  }

  /**
   * Find a provider by slug
   */
  async findBySlug(slug: string): Promise<Provider | null> {
    return await prisma.provider.findUnique({
      where: { slug },
    });
  }

  /**
   * Find a provider by email
   */
  async findByEmail(email: string): Promise<Provider | null> {
    return await prisma.provider.findUnique({
      where: { email },
    });
  }

  /**
   * Find all providers with pagination
   */
  async findAll(
    page: number = 1,
    limit: number = 20
  ): Promise<{
    data: Provider[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
    };
  }> {
    const skip = (page - 1) * limit;

    const [data, total] = await Promise.all([
      prisma.provider.findMany({
        skip,
        take: limit,
        orderBy: {
          createdAt: "desc",
        },
      }),
      prisma.provider.count(),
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
   * Delete a provider by ID
   */
  async delete(id: number): Promise<Provider> {
    return await prisma.provider.delete({
      where: { id },
    });
  }

  /**
   * Check if a slug is already in use by another provider
   */
  async isSlugTaken(slug: string, excludeId?: number): Promise<boolean> {
    const provider = await prisma.provider.findFirst({
      where: {
        slug,
        ...(excludeId && { id: { not: excludeId } }),
      },
    });
    return provider !== null;
  }

  /**
   * Check if an email is already in use by another provider
   */
  async isEmailTaken(email: string, excludeId?: number): Promise<boolean> {
    const provider = await prisma.provider.findFirst({
      where: {
        email,
        ...(excludeId && { id: { not: excludeId } }),
      },
    });
    return provider !== null;
  }

  /**
   * Hash a password using bcrypt
   */
  async hashPassword(password: string): Promise<string> {
    const saltRounds = 10;
    return await bcrypt.hash(password, saltRounds);
  }

  /**
   * Verify a password against a hash
   */
  async verifyPassword(password: string, hash: string): Promise<boolean> {
    return await bcrypt.compare(password, hash);
  }

  /**
   * Calculate revenue for a provider in a specific month
   * Grouped by day, week, or month
   */
  async calculateRevenue(
    providerId: number,
    year: number,
    month: number
  ): Promise<{
    total: number;
    byDay: Array<{ date: string; revenue: number }>;
    byWeek: Array<{ week: number; revenue: number }>;
    byMonth: { month: string; revenue: number };
  }> {
    // Get first and last day of the month
    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0);

    // Get all appointments for the month with status SCHEDULED or COMPLETED
    const appointments = await prisma.appointment.findMany({
      where: {
        providerId,
        date: {
          gte: startDate,
          lte: endDate,
        },
        status: {
          in: ["SCHEDULED", "COMPLETED"],
        },
      },
      include: {
        service: true,
      },
      orderBy: {
        date: "asc",
      },
    });

    // Calculate total revenue
    const total = appointments.reduce(
      (sum, appointment) => sum + Number(appointment.service.price),
      0
    );

    // Group by day
    const byDayMap = new Map<string, number>();
    appointments.forEach((appointment) => {
      const dateStr = appointment.date.toISOString().split("T")[0] as string;
      const currentRevenue = byDayMap.get(dateStr) || 0;
      byDayMap.set(dateStr, currentRevenue + Number(appointment.service.price));
    });

    const byDay = Array.from(byDayMap.entries())
      .map(([date, revenue]) => ({ date, revenue }))
      .sort((a, b) => a.date.localeCompare(b.date));

    // Group by week (ISO week number)
    const byWeekMap = new Map<number, number>();
    appointments.forEach((appointment) => {
      const weekNumber = this.getISOWeekNumber(appointment.date);
      const currentRevenue = byWeekMap.get(weekNumber) || 0;
      byWeekMap.set(
        weekNumber,
        currentRevenue + Number(appointment.service.price)
      );
    });

    const byWeek = Array.from(byWeekMap.entries())
      .map(([week, revenue]) => ({ week, revenue }))
      .sort((a, b) => a.week - b.week);

    // Group by month (just the total for this month)
    const monthStr = `${year}-${String(month).padStart(2, "0")}`;
    const byMonth = { month: monthStr, revenue: total };

    return {
      total,
      byDay,
      byWeek,
      byMonth,
    };
  }

  /**
   * Get dashboard statistics for a provider
   */
  async getDashboardStats(providerId: number): Promise<{
    totalAppointments: number;
    attendanceRate: number;
    upcomingAppointments: Array<{
      id: number;
      date: Date;
      time: string;
      clientName: string;
      serviceName: string;
      status: string;
    }>;
  }> {
    const now = new Date();
    const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const lastDayOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);

    // Get all appointments for current month
    const appointments = await prisma.appointment.findMany({
      where: {
        providerId,
        date: {
          gte: firstDayOfMonth,
          lte: lastDayOfMonth,
        },
      },
    });

    const totalAppointments = appointments.length;

    // Calculate attendance rate (completed / (completed + no_show))
    const completed = appointments.filter(
      (a) => a.status === "COMPLETED"
    ).length;
    const noShow = appointments.filter((a) => a.status === "NO_SHOW").length;
    const attendanceRate =
      completed + noShow > 0 ? (completed / (completed + noShow)) * 100 : 0;

    // Get upcoming appointments (scheduled, today or future)
    const todayStr = now.toISOString().split("T")[0] as string;
    const upcomingAppointmentsData = await prisma.appointment.findMany({
      where: {
        providerId,
        status: "SCHEDULED",
        date: {
          gte: new Date(todayStr),
        },
      },
      include: {
        service: true,
      },
      orderBy: [{ date: "asc" }, { time: "asc" }],
      take: 10,
    });

    const upcomingAppointments = upcomingAppointmentsData.map((apt) => ({
      id: apt.id,
      date: apt.date,
      time: apt.time,
      clientName: apt.clientName,
      serviceName: apt.service.name,
      status: apt.status,
    }));

    return {
      totalAppointments,
      attendanceRate: Math.round(attendanceRate * 100) / 100, // Round to 2 decimals
      upcomingAppointments,
    };
  }

  /**
   * Get ISO week number for a date
   */
  private getISOWeekNumber(date: Date): number {
    const target = new Date(date.valueOf());
    const dayNr = (date.getDay() + 6) % 7;
    target.setDate(target.getDate() - dayNr + 3);
    const firstThursday = target.valueOf();
    target.setMonth(0, 1);
    if (target.getDay() !== 4) {
      target.setMonth(0, 1 + ((4 - target.getDay() + 7) % 7));
    }
    return 1 + Math.ceil((firstThursday - target.valueOf()) / 604800000);
  }
}

// Export a singleton instance
export const providerRepository = new ProviderRepository();

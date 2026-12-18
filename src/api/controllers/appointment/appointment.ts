import type { FastifyReply, FastifyRequest } from "fastify";
import { AppointmentRepository } from "@/lib/appointment-repository";
import { ServiceRepository } from "@/lib/service-repository";
import { ScheduleRepository } from "@/lib/schedule-repository";
import { ProviderRepository } from "@/lib/provider-repository";
import type {
  CreateAppointmentInput,
  UpdateAppointmentStatusInput,
} from "@/api/schemas/appointment";
import type { Appointment, AppointmentStatus } from "@/generated/prisma/client";
import { validateAppointmentAvailability } from "@/lib/availability";
import {
  sendAppointmentConfirmationEmail,
  sendAppointmentNotificationEmail,
} from "@/lib/mailer";

const appointmentRepository = new AppointmentRepository();
const serviceRepository = new ServiceRepository();
const scheduleRepository = new ScheduleRepository();
const providerRepository = new ProviderRepository();

/**
 * Helper function to transform Appointment to plain object
 */
function transformAppointment(appointment: Appointment & { service?: any }) {
  const result: any = {
    ...appointment,
  };

  // Transform service price if present
  if (appointment.service) {
    result.service = {
      ...appointment.service,
      price: Number(appointment.service.price),
    };
  }

  return result;
}

/**
 * POST /api/services/:serviceId/appointments
 * Create a new appointment for a service
 */
export async function createAppointment(
  request: FastifyRequest<{
    Params: { serviceId: number };
    Body: CreateAppointmentInput;
  }>,
  reply: FastifyReply
) {
  const { serviceId } = request.params;
  const data = request.body;

  try {
    // Check if service exists and get it
    const service = await serviceRepository.findById(serviceId);
    if (!service) {
      return reply.status(404).send({
        message: "Service not found",
      });
    }

    // Get provider's schedules
    const schedules = await scheduleRepository.findByProviderId(
      service.providerId
    );

    // Validate availability
    // Parse date in local timezone to avoid timezone issues
    const [year, month, day] = data.date.split("-").map(Number);
    if (!year || !month || !day) {
      return reply.status(400).send({
        message: "Invalid date format",
      });
    }
    const appointmentDate = new Date(year, month - 1, day);
    const validation = await validateAppointmentAvailability(
      appointmentDate,
      data.time,
      service,
      schedules
    );

    if (!validation.valid) {
      return reply.status(400).send({
        message: validation.error || "Invalid appointment time",
      });
    }

    // Create appointment
    const appointment = await appointmentRepository.create(
      data,
      serviceId,
      service.providerId
    );

    // Fetch the created appointment with service details
    const fullAppointment = await appointmentRepository.findById(
      appointment.id
    );

    // Get provider details for email
    const provider = await providerRepository.findById(service.providerId);

    if (fullAppointment && provider) {
      // Format date for email (DD/MM/YYYY)
      const formattedDate = new Date(fullAppointment.date).toLocaleDateString(
        "pt-BR",
        {
          day: "2-digit",
          month: "2-digit",
          year: "numeric",
        }
      );

      const price = Number(service.price).toFixed(2);

      // Send confirmation email to client (async, don't wait)
      sendAppointmentConfirmationEmail(fullAppointment.clientEmail, {
        clientName: fullAppointment.clientName,
        serviceName: service.name,
        providerName: provider.businessName,
        date: formattedDate,
        time: fullAppointment.time,
        price,
        address: provider.address || undefined,
        notes: fullAppointment.notes || undefined,
      }).catch((error) => {
        console.error("Failed to send confirmation email:", error);
      });

      // Send notification email to provider (async, don't wait)
      sendAppointmentNotificationEmail(provider.email, {
        providerName: provider.businessName,
        clientName: fullAppointment.clientName,
        clientEmail: fullAppointment.clientEmail,
        clientPhone: fullAppointment.clientPhone || undefined,
        serviceName: service.name,
        date: formattedDate,
        time: fullAppointment.time,
        price,
        notes: fullAppointment.notes || undefined,
      }).catch((error) => {
        console.error("Failed to send notification email:", error);
      });
    }

    return reply.status(201).send(transformAppointment(fullAppointment!));
  } catch (error) {
    throw error;
  }
}

/**
 * GET /api/appointments/:id
 * Get an appointment by ID
 */
export async function getAppointmentById(
  request: FastifyRequest<{ Params: { id: number } }>,
  reply: FastifyReply
) {
  const { id } = request.params;

  const appointment = await appointmentRepository.findById(id);

  if (!appointment) {
    return reply.status(404).send({
      message: "Appointment not found",
    });
  }

  return reply.status(200).send(transformAppointment(appointment));
}

/**
 * GET /api/providers/:providerId/appointments
 * List all appointments for a provider with optional filters
 */
export async function listAppointmentsByProvider(
  request: FastifyRequest<{
    Params: { providerId: number };
    Querystring: {
      page: number;
      limit: number;
      date?: string;
      status?: AppointmentStatus;
    };
  }>,
  reply: FastifyReply
) {
  const { providerId } = request.params;
  const { page, limit, date, status } = request.query;

  const filters: { date?: string; status?: AppointmentStatus } = {};
  if (date) filters.date = date;
  if (status) filters.status = status;

  const result = await appointmentRepository.findByProviderId(
    providerId,
    page,
    limit,
    filters
  );

  return reply.status(200).send({
    data: result.data.map(transformAppointment),
    pagination: result.pagination,
  });
}

/**
 * PATCH /api/appointments/:id/status
 * Update appointment status
 */
export async function updateAppointmentStatus(
  request: FastifyRequest<{
    Params: { id: number };
    Body: UpdateAppointmentStatusInput;
  }>,
  reply: FastifyReply
) {
  const { id } = request.params;
  const { status } = request.body;

  try {
    // Check if appointment exists
    const existingAppointment = await appointmentRepository.findById(id);
    if (!existingAppointment) {
      return reply.status(404).send({
        message: "Appointment not found",
      });
    }

    // Update status
    const appointment = await appointmentRepository.updateStatus(id, status);

    // Fetch updated appointment with service details
    const fullAppointment = await appointmentRepository.findById(
      appointment.id
    );

    return reply.status(200).send(transformAppointment(fullAppointment!));
  } catch (error) {
    throw error;
  }
}

import type { Schedule, Service } from "@/generated/prisma/client";

/**
 * Parse time string (HH:mm) to minutes since midnight
 */
export function timeToMinutes(time: string): number {
  const [hours, minutes] = time.split(":").map(Number);
  if (hours === undefined || minutes === undefined) {
    throw new Error(`Invalid time format: ${time}`);
  }
  return hours * 60 + minutes;
}

/**
 * Convert minutes since midnight to time string (HH:mm)
 */
export function minutesToTime(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return `${String(hours).padStart(2, "0")}:${String(mins).padStart(2, "0")}`;
}

/**
 * Get day of week from date (lowercase, e.g., 'monday', 'tuesday')
 */
export function getDayOfWeek(date: Date): string {
  const days = [
    "sunday",
    "monday",
    "tuesday",
    "wednesday",
    "thursday",
    "friday",
    "saturday",
  ];
  const day = days[date.getDay()];
  if (!day) {
    throw new Error(`Invalid day of week: ${date.getDay()}`);
  }
  return day;
}

/**
 * Check if a time slot is within provider's schedule
 */
export function isTimeWithinSchedule(
  time: string,
  serviceDurationMinutes: number,
  schedules: Schedule[],
  dayOfWeek: string
): boolean {
  const requestedTimeMinutes = timeToMinutes(time);
  const endTimeMinutes = requestedTimeMinutes + serviceDurationMinutes;

  // Find schedules for the specific day
  const daySchedules = schedules.filter((s) => s.dayOfWeek === dayOfWeek);

  if (daySchedules.length === 0) {
    return false;
  }

  // Check if the time slot fits within any of the day's schedules
  return daySchedules.some((schedule) => {
    const scheduleStartMinutes = timeToMinutes(schedule.startTime);
    const scheduleEndMinutes = timeToMinutes(schedule.endTime);

    return (
      requestedTimeMinutes >= scheduleStartMinutes &&
      endTimeMinutes <= scheduleEndMinutes
    );
  });
}

/**
 * Validate appointment availability
 * Checks if the requested time is within provider's schedule and service is active
 */
export async function validateAppointmentAvailability(
  date: Date,
  time: string,
  service: Service,
  schedules: Schedule[]
): Promise<{ valid: boolean; error?: string }> {
  // Check if service is active
  if (!service.isActive) {
    return {
      valid: false,
      error: "Service is not active",
    };
  }

  // Get day of week
  const dayOfWeek = getDayOfWeek(date);

  // Check if time is within schedule
  const withinSchedule = isTimeWithinSchedule(
    time,
    service.durationMinutes,
    schedules,
    dayOfWeek
  );

  if (!withinSchedule) {
    return {
      valid: false,
      error: "Requested time is outside provider's schedule",
    };
  }

  return { valid: true };
}

/**
 * Calculate available time slots for a specific date
 * Note: According to requirements, we don't need to check for existing appointments
 */
export function calculateAvailableTimeSlots(
  date: Date,
  service: Service,
  schedules: Schedule[]
): string[] {
  const dayOfWeek = getDayOfWeek(date);
  const daySchedules = schedules.filter((s) => s.dayOfWeek === dayOfWeek);

  if (daySchedules.length === 0) {
    return [];
  }

  const slots: string[] = [];
  const serviceDuration = service.durationMinutes;

  for (const schedule of daySchedules) {
    const startMinutes = timeToMinutes(schedule.startTime);
    const endMinutes = timeToMinutes(schedule.endTime);

    // Generate slots with service duration intervals
    for (
      let minutes = startMinutes;
      minutes + serviceDuration <= endMinutes;
      minutes += serviceDuration
    ) {
      slots.push(minutesToTime(minutes));
    }
  }

  return slots;
}

import { z } from "zod";
import { paginatedResponseSchema } from "./common";

// Valid days of the week
const DAYS_OF_WEEK = [
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
  "sunday",
] as const;

// Time format validation (HH:mm)
const timeRegex = /^([0-1][0-9]|2[0-3]):[0-5][0-9]$/;

// Helper to convert time string to minutes for comparison
const timeToMinutes = (time: string): number => {
  const parts = time.split(":").map(Number);
  const hours = parts[0] ?? 0;
  const minutes = parts[1] ?? 0;
  return hours * 60 + minutes;
};

// Schema for creating a new schedule
export const createScheduleSchema = z
  .object({
    dayOfWeek: z
      .enum(DAYS_OF_WEEK)
      .refine((val) => DAYS_OF_WEEK.includes(val), {
        message: `Day of week must be one of: ${DAYS_OF_WEEK.join(", ")}`,
      }),
    startTime: z
      .string()
      .regex(timeRegex, "Start time must be in HH:mm format (e.g., 09:00)"),
    endTime: z
      .string()
      .regex(timeRegex, "End time must be in HH:mm format (e.g., 18:00)"),
    // providerId removed - will be set from authenticated user
  })
  .refine(
    (data) => {
      const startMinutes = timeToMinutes(data.startTime);
      const endMinutes = timeToMinutes(data.endTime);
      return startMinutes < endMinutes;
    },
    {
      message: "Start time must be before end time",
      path: ["startTime"],
    }
  );

// Schema for updating an existing schedule
export const updateScheduleSchema = z
  .object({
    dayOfWeek: z
      .enum(DAYS_OF_WEEK)
      .refine((val) => DAYS_OF_WEEK.includes(val), {
        message: `Day of week must be one of: ${DAYS_OF_WEEK.join(", ")}`,
      })
      .optional(),
    startTime: z
      .string()
      .regex(timeRegex, "Start time must be in HH:mm format (e.g., 09:00)")
      .optional(),
    endTime: z
      .string()
      .regex(timeRegex, "End time must be in HH:mm format (e.g., 18:00)")
      .optional(),
  })
  .refine(
    (data) => {
      // Only validate if both times are provided
      if (data.startTime && data.endTime) {
        const startMinutes = timeToMinutes(data.startTime);
        const endMinutes = timeToMinutes(data.endTime);
        return startMinutes < endMinutes;
      }
      return true;
    },
    {
      message: "Start time must be before end time",
      path: ["startTime"],
    }
  );

// Schema for schedule response
export const scheduleResponseSchema = z.object({
  id: z.number().int().positive(),
  dayOfWeek: z.enum(DAYS_OF_WEEK),
  startTime: z.string(),
  endTime: z.string(),
  providerId: z.number().int().positive(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

// Schema for schedule list response
export const scheduleListResponseSchema = paginatedResponseSchema(
  scheduleResponseSchema
);

// Type exports
export type CreateScheduleInput = z.infer<typeof createScheduleSchema>;
export type UpdateScheduleInput = z.infer<typeof updateScheduleSchema>;
export type ScheduleResponse = z.infer<typeof scheduleResponseSchema>;
export type ScheduleListResponse = z.infer<typeof scheduleListResponseSchema>;
export type DayOfWeek = (typeof DAYS_OF_WEEK)[number];

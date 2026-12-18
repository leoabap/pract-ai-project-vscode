import { z } from "zod";

export const pingResponseSchema = z.object({
  message: z.string(),
  database: z.object({
    connected: z.boolean(),
    tables: z
      .object({
        providers: z.number(),
        services: z.number(),
        schedules: z.number(),
        appointments: z.number(),
      })
      .optional(),
    error: z.string().optional(),
  }),
});

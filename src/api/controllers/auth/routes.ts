import type { FastifyInstance } from "fastify";
import { login, refresh } from "./auth";
import {
  loginSchema,
  refreshTokenSchema,
  authResponseSchema,
} from "@/api/schemas/auth";
import { z } from "zod";

export async function authRoutes(app: FastifyInstance) {
  app.post(
    "/login",
    {
      schema: {
        tags: ["Auth"],
        summary: "Login with email and password",
        body: loginSchema,
        response: {
          200: authResponseSchema,
        },
      },
    },
    login
  );

  app.post(
    "/refresh",
    {
      schema: {
        tags: ["Auth"],
        summary: "Refresh access token",
        body: refreshTokenSchema,
        response: {
          200: z.object({
            accessToken: z.string(),
          }),
        },
      },
    },
    refresh
  );
}

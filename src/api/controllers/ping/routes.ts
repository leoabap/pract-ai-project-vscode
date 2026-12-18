import type { FastifyInstance } from "fastify";
import { ping } from "./ping";
import { pingResponseSchema } from "@/api/schemas/ping";

export async function pingRoutes(app: FastifyInstance) {
  app.get(
    "/",
    {
      schema: {
        response: {
          200: pingResponseSchema,
        },
      },
    },
    ping
  );
}

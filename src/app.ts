import fastify from "fastify";
import cors from "@fastify/cors";
import jwt from "@fastify/jwt";
import {
  serializerCompiler,
  validatorCompiler,
  ZodTypeProvider,
} from "fastify-type-provider-zod";
import { apiRoutes } from "./api/routes";
import { errorHandler } from "./api/handlers/error-handler";
import { env } from "./config/env";

export const app = fastify({
  logger:
    env.NODE_ENV === "development" ? { level: "debug" } : { level: "info" },
}).withTypeProvider<ZodTypeProvider>();

app.setValidatorCompiler(validatorCompiler);
app.setSerializerCompiler(serializerCompiler);

// Configure JWT for access tokens
app.register(jwt, {
  secret: env.JWT_SECRET,
});

// Configure CORS
app.register(cors, {
  origin: true, // Allow all origins in MVP
  credentials: true,
});

// Configure global error handler
app.setErrorHandler(errorHandler);

app.register(apiRoutes, { prefix: "/api" });

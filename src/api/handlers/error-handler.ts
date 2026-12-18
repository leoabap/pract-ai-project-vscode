import type { FastifyError, FastifyReply, FastifyRequest } from "fastify";
import { ZodError } from "zod";

export async function errorHandler(
  error: FastifyError,
  request: FastifyRequest,
  reply: FastifyReply
) {
  // Log the error
  request.log.error(error);

  // Handle Zod validation errors
  if (error instanceof ZodError) {
    const errors: Record<string, string[]> = {};

    error.issues.forEach((issue) => {
      const field = issue.path.join(".");
      if (!errors[field]) {
        errors[field] = [];
      }
      errors[field].push(issue.message);
    });

    return reply.status(400).send({
      message: "Validation error",
      errors,
    });
  }

  // Handle Fastify validation errors
  if (error.validation) {
    const errors: Record<string, string[]> = {};

    error.validation.forEach((err: any) => {
      const field =
        err.instancePath?.replace(/^\//, "") ||
        err.schemaPath?.split("/")[1] ||
        "unknown";
      if (!errors[field]) {
        errors[field] = [];
      }
      errors[field].push(err.message || "Invalid value");
    });

    return reply.status(400).send({
      message: "Validation error",
      errors,
    });
  }

  // Handle 404 Not Found
  if (error.statusCode === 404) {
    return reply.status(404).send({
      error: "Not Found",
      message: error.message || "Resource not found",
    });
  }

  // Handle authentication errors (401)
  if (error.statusCode === 401) {
    return reply.status(401).send({
      error: "Unauthorized",
      message: error.message || "Authentication required",
    });
  }

  // Handle authorization errors (403)
  if (error.statusCode === 403) {
    return reply.status(403).send({
      error: "Forbidden",
      message: error.message || "Access denied",
    });
  }

  // Handle other client errors (4xx)
  if (error.statusCode && error.statusCode >= 400 && error.statusCode < 500) {
    return reply.status(error.statusCode).send({
      error: "Bad Request",
      message: error.message || "Invalid request",
    });
  }

  // Handle server errors (5xx)
  const statusCode = error.statusCode || 500;
  return reply.status(statusCode).send({
    error: "Internal Server Error",
    message:
      process.env.NODE_ENV === "production"
        ? "An unexpected error occurred"
        : error.message,
  });
}

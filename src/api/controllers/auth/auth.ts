import type { FastifyReply, FastifyRequest } from "fastify";
import { providerRepository } from "@/lib/provider-repository";
import type { LoginInput, RefreshTokenInput } from "@/api/schemas/auth";
import {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
} from "@/lib/jwt";

/**
 * POST /api/auth/login
 * Authenticate a provider and return JWT tokens
 */
export async function login(
  request: FastifyRequest<{ Body: LoginInput }>,
  reply: FastifyReply
) {
  const { email, password } = request.body;

  // Find provider by email
  const provider = await providerRepository.findByEmail(email);

  if (!provider) {
    return reply.status(401).send({
      error: "Unauthorized",
      message: "Invalid email or password",
    });
  }

  // Verify password
  const isPasswordValid = await providerRepository.verifyPassword(
    password,
    provider.password
  );

  if (!isPasswordValid) {
    return reply.status(401).send({
      error: "Unauthorized",
      message: "Invalid email or password",
    });
  }

  // Generate JWT tokens
  const payload = {
    sub: provider.id,
    email: provider.email,
  };

  const accessToken = generateAccessToken(payload);
  const refreshToken = generateRefreshToken(payload);

  return reply.status(200).send({
    accessToken,
    refreshToken,
    provider: {
      id: provider.id,
      name: provider.name,
      businessName: provider.businessName,
      slug: provider.slug,
      email: provider.email,
    },
  });
}

/**
 * POST /api/auth/refresh
 * Refresh access token using refresh token
 */
export async function refresh(
  request: FastifyRequest<{ Body: RefreshTokenInput }>,
  reply: FastifyReply
) {
  const { refreshToken } = request.body;

  try {
    // Verify refresh token
    const decoded = verifyRefreshToken(refreshToken);

    // Generate new access token
    const payload = {
      sub: decoded.sub,
      email: decoded.email,
    };

    const accessToken = generateAccessToken(payload);

    return reply.status(200).send({
      accessToken,
    });
  } catch (error) {
    return reply.status(401).send({
      error: "Unauthorized",
      message: "Invalid or expired refresh token",
    });
  }
}

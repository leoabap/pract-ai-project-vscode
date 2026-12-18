import "@fastify/jwt";

declare module "@fastify/jwt" {
  interface FastifyJWT {
    payload: {
      sub: number; // Provider ID
      email: string;
    };
    user: {
      sub: number;
      email: string;
    };
  }
}

import { prisma } from "@/lib/prisma";

export async function ping() {
  try {
    // Testa a conexão com o banco fazendo uma consulta simples
    await prisma.$queryRaw`SELECT 1 as test`;

    // Testa se as tabelas foram criadas corretamente
    const providersCount = await prisma.provider.count();
    const servicesCount = await prisma.service.count();
    const schedulesCount = await prisma.schedule.count();
    const appointmentsCount = await prisma.appointment.count();

    return {
      message: "pong",
      database: {
        connected: true,
        tables: {
          providers: providersCount,
          services: servicesCount,
          schedules: schedulesCount,
          appointments: appointmentsCount,
        },
      },
    };
  } catch (error) {
    return {
      message: "pong",
      database: {
        connected: false,
        error: error instanceof Error ? error.message : "Unknown error",
      },
    };
  }
}

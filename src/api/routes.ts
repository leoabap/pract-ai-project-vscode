import type { FastifyInstance } from "fastify";
import { pingRoutes } from "./controllers/ping/routes";
import { authRoutes } from "./controllers/auth/routes";
import { providerRoutes } from "./controllers/provider/routes";
import {
  serviceRoutes,
  providerServiceRoutes,
} from "./controllers/service/routes";
import {
  scheduleRoutes,
  providerScheduleRoutes,
} from "./controllers/schedule/routes";
import { appointmentRoutes } from "./controllers/appointment/routes";

export async function apiRoutes(app: FastifyInstance) {
  app.register(pingRoutes, { prefix: "/ping" });
  app.register(authRoutes, { prefix: "/auth" });
  app.register(providerRoutes, { prefix: "/providers" });
  app.register(providerServiceRoutes, { prefix: "/providers" });
  app.register(providerScheduleRoutes, { prefix: "/providers" });
  app.register(serviceRoutes, { prefix: "/services" });
  app.register(scheduleRoutes, { prefix: "/schedules" });
  app.register(appointmentRoutes, { prefix: "/" });
}

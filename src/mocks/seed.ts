import type { Database } from "@/types";
import { categories } from "./categories";
import { companies } from "./companies";
import { providers, services } from "./providers";
import { reviews } from "./reviews";
import { serviceRequests } from "./service-requests";
import { technicians } from "./technicians";
import { users } from "./users";
import { serviceReports, workOrders } from "./work-orders";

export function createSeed(): Database {
  return structuredClone({
    users, categories, companies, providers, services, technicians,
    requests: serviceRequests, workOrders, reports: serviceReports, reviews,
  });
}

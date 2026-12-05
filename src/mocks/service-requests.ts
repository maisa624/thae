import type { ServiceRequest } from "@/types";

const maya = { customerId: "user-maya", address: "18 Alder Court, Unit 4B", area: "Central", contactPhone: "555-0301" };
const joel = { customerId: "user-joel", address: "7 Quay Street", area: "Riverside", contactPhone: "555-0302" };

export const serviceRequests: ServiceRequest[] = [
  { id: "REQ-1001", ...maya, providerId: "prov-northline", serviceId: "svc-101", title: "Yearly AC maintenance, two units", description: "Both bedroom units are due for cleaning before the hot season.", preferredDate: "2026-11-12", timeWindow: "morning", urgency: "standard", status: "completed", createdAt: "2026-11-08T09:20:00Z" },
  { id: "REQ-1002", ...joel, providerId: "prov-northline", serviceId: "svc-103", title: "Kitchen breaker keeps tripping", description: "The breaker trips whenever the kettle and oven run together.", preferredDate: "2026-12-07", timeWindow: "afternoon", urgency: "urgent", status: "accepted", createdAt: "2026-12-01T14:05:00Z" },
  { id: "REQ-1003", ...maya, providerId: "prov-northline", serviceId: "svc-102", title: "Living room AC leaking water", description: "Water drips from the indoor unit after about an hour of use.", preferredDate: "2026-12-07", timeWindow: "morning", urgency: "urgent", status: "accepted", createdAt: "2026-12-03T08:40:00Z" },
  { id: "REQ-1004", ...joel, providerId: "prov-northline", serviceId: "svc-102", title: "AC not cooling in study", description: "Fan runs but the air stays warm.", preferredDate: "2026-12-09", timeWindow: "evening", urgency: "standard", status: "new", createdAt: "2026-12-04T17:15:00Z" },
  { id: "REQ-1005", ...maya, providerId: "prov-clearflow", serviceId: "svc-105", title: "Bathroom floor drain blocked", description: "Water pools in the shower area.", preferredDate: "2026-11-20", timeWindow: "afternoon", urgency: "standard", status: "completed", createdAt: "2026-11-18T11:00:00Z" },
  { id: "REQ-1006", ...joel, area: "North District", address: "52 Birch Lane", providerId: "prov-daniel", serviceId: "svc-108", title: "Washer stops mid-cycle", description: "Stops with water still in the drum.", preferredDate: "2026-12-08", timeWindow: "morning", urgency: "standard", status: "new", createdAt: "2026-12-04T10:30:00Z" },
];

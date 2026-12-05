import type { ServiceReport, WorkOrder } from "@/types";

export const workOrders: WorkOrder[] = [
  {
    id: "WO-2001", requestId: "REQ-1001", providerId: "prov-northline", technicianId: "tech-101", scheduledDate: "2026-11-12", timeWindow: "morning", status: "completed", photos: [],
    history: [
      { at: "2026-11-08T11:00:00Z", status: "unassigned", actorName: "Ben Ortiz" },
      { at: "2026-11-08T11:05:00Z", status: "assigned", actorName: "Ben Ortiz", note: "Assigned to Arun Mehta" },
      { at: "2026-11-08T13:00:00Z", status: "accepted", actorName: "Arun Mehta" },
      { at: "2026-11-12T08:30:00Z", status: "en_route", actorName: "Arun Mehta" },
      { at: "2026-11-12T09:05:00Z", status: "in_progress", actorName: "Arun Mehta" },
      { at: "2026-11-12T10:50:00Z", status: "completed", actorName: "Arun Mehta" },
    ],
  },
  {
    id: "WO-2002", requestId: "REQ-1002", providerId: "prov-northline", scheduledDate: "2026-12-07", timeWindow: "afternoon", status: "unassigned", photos: [],
    history: [{ at: "2026-12-01T15:00:00Z", status: "unassigned", actorName: "Ben Ortiz" }],
  },
  {
    id: "WO-2003", requestId: "REQ-1003", providerId: "prov-northline", technicianId: "tech-101", scheduledDate: "2026-12-07", timeWindow: "morning", status: "assigned", photos: [],
    history: [
      { at: "2026-12-03T09:10:00Z", status: "unassigned", actorName: "Ben Ortiz" },
      { at: "2026-12-03T09:12:00Z", status: "assigned", actorName: "Ben Ortiz", note: "Assigned to Arun Mehta" },
    ],
  },
  {
    id: "WO-2004", requestId: "REQ-1005", providerId: "prov-clearflow", technicianId: "tech-105", scheduledDate: "2026-11-20", timeWindow: "afternoon", status: "completed", photos: [],
    history: [
      { at: "2026-11-18T12:00:00Z", status: "unassigned", actorName: "Clearflow office" },
      { at: "2026-11-20T15:40:00Z", status: "completed", actorName: "Tom Becker" },
    ],
  },
];

export const serviceReports: ServiceReport[] = [
  { id: "RPT-3001", workOrderId: "WO-2001", technicianId: "tech-101", summary: "Cleaned filters and coils on both units and flushed drain lines. Pressures within range.", materials: "Coil cleaner, 1 filter clip", hoursWorked: 1.75, followUpNeeded: false, submittedAt: "2026-11-12T10:50:00Z" },
  { id: "RPT-3002", workOrderId: "WO-2004", technicianId: "tech-105", summary: "Removed hair and soap build-up from the trap. Flow restored.", materials: "None", hoursWorked: 0.75, followUpNeeded: false, submittedAt: "2026-11-20T15:40:00Z" },
];

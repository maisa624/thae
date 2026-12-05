import type { RequestStatus, Role, TimeWindow, VerificationStatus, WorkOrderStatus } from "@/types";

export const BRAND = "THAE";
export const CURRENCY = "USD";
export const LOCALE = "en-GB";
export const AREAS = ["Central", "Riverside", "North District", "East Market"];

export type Tone = "neutral" | "info" | "warning" | "success" | "danger";
type StatusMeta = { label: string; tone: Tone };

export const REQUEST_STATUS: Record<RequestStatus, StatusMeta> = {
  new: { label: "Awaiting provider", tone: "warning" },
  accepted: { label: "Accepted", tone: "info" },
  declined: { label: "Declined", tone: "danger" },
  cancelled: { label: "Cancelled", tone: "neutral" },
  completed: { label: "Completed", tone: "success" },
};

export const WORK_ORDER_STATUS: Record<WorkOrderStatus, StatusMeta> = {
  unassigned: { label: "Unassigned", tone: "warning" },
  assigned: { label: "Awaiting technician", tone: "warning" },
  accepted: { label: "Scheduled", tone: "info" },
  en_route: { label: "En route", tone: "info" },
  in_progress: { label: "In progress", tone: "info" },
  completed: { label: "Completed", tone: "success" },
  cancelled: { label: "Cancelled", tone: "neutral" },
};

export const VERIFICATION_STATUS: Record<VerificationStatus, StatusMeta> = {
  pending: { label: "Pending review", tone: "warning" },
  verified: { label: "Verified", tone: "success" },
  rejected: { label: "Rejected", tone: "danger" },
  suspended: { label: "Suspended", tone: "danger" },
};

export const TIME_WINDOWS: Record<TimeWindow, string> = {
  morning: "Morning (08:00–12:00)",
  afternoon: "Afternoon (12:00–17:00)",
  evening: "Evening (17:00–20:00)",
};

export const ROLE_LABEL: Record<Role, string> = {
  customer: "Customer",
  owner: "Provider owner",
  dispatcher: "Dispatcher",
  technician: "Technician",
  admin: "Platform administrator",
};

export const ROLE_HOME: Record<Role, string> = {
  customer: "/account",
  owner: "/provider",
  dispatcher: "/provider",
  technician: "/technician",
  admin: "/admin",
};

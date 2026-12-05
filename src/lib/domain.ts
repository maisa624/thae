/**
 * Business rules as pure functions: (database, actor, input) => new database.
 * These checks keep the prototype consistent. They are NOT security: a production
 * build must enforce the same rules on the server.
 */
import type {
  Database, Photo, Provider, ServiceReport, ServiceRequest, Technician,
  User, VerificationStatus, WorkOrder, WorkOrderStatus,
} from "@/types";
import { todayIso } from "./format";

export class DomainError extends Error {}

function fail(message: string): never {
  throw new DomainError(message);
}

function find<T extends { id: string }>(list: T[], id: string, label: string): T {
  return list.find((item) => item.id === id) ?? fail(`${label} not found.`);
}

const replace = <T extends { id: string }>(list: T[], next: T): T[] =>
  list.map((item) => (item.id === next.id ? next : item));

function nextId(prefix: string, list: { id: string }[], start: number) {
  const max = list.reduce((m, item) => Math.max(m, Number(item.id.split("-").pop()) || 0), start);
  return `${prefix}-${max + 1}`;
}

function required(value: string, label: string) {
  return value.trim() || fail(`${label} is required.`);
}

const now = () => new Date().toISOString();

function assertStaff(actor: User, providerId: string) {
  if ((actor.role !== "owner" && actor.role !== "dispatcher") || actor.providerId !== providerId) {
    fail("Only this provider's owner or dispatcher can do that.");
  }
}

function assertOwner(actor: User, providerId: string) {
  if (actor.role !== "owner" || actor.providerId !== providerId) fail("Only the provider owner can do that.");
}

function assertAssignee(actor: User, order: WorkOrder) {
  if (actor.role !== "technician" || !actor.technicianId || actor.technicianId !== order.technicianId) {
    fail("Only the assigned technician can do that.");
  }
}

function moveOrder(order: WorkOrder, status: WorkOrderStatus, actor: User, note?: string): WorkOrder {
  return { ...order, status, history: [...order.history, { at: now(), status, actorName: actor.name, note }] };
}

/* Customer */

export type NewRequest = Pick<
  ServiceRequest,
  "providerId" | "serviceId" | "title" | "description" | "address" | "area" | "contactPhone" | "preferredDate" | "timeWindow" | "urgency"
>;

export function createRequest(db: Database, actor: User, input: NewRequest) {
  if (actor.role !== "customer") fail("Switch to a customer account to request a service.");
  const provider = find(db.providers, input.providerId, "Provider");
  if (provider.verification !== "verified") fail("This provider is not accepting requests.");
  const service = find(db.services, input.serviceId, "Service");
  if (service.providerId !== provider.id || !service.active) fail("That service is not offered by this provider.");
  if (!provider.serviceAreas.includes(input.area)) fail("This provider does not cover that area.");
  if (!input.preferredDate || input.preferredDate < todayIso()) fail("Choose today or a later date.");

  const request: ServiceRequest = {
    ...input,
    title: required(input.title, "Title"),
    description: required(input.description, "Description"),
    address: required(input.address, "Address"),
    contactPhone: required(input.contactPhone, "Phone number"),
    id: nextId("REQ", db.requests, 1000),
    customerId: actor.id,
    status: "new",
    createdAt: now(),
  };
  return { db: { ...db, requests: [...db.requests, request] }, id: request.id };
}

export function cancelRequest(db: Database, actor: User, requestId: string): Database {
  const request = find(db.requests, requestId, "Request");
  if (request.customerId !== actor.id) fail("You can only cancel your own requests.");
  if (request.status !== "new" && request.status !== "accepted") fail("This request can no longer be cancelled.");
  const order = db.workOrders.find((o) => o.requestId === requestId);
  if (order && (order.status === "en_route" || order.status === "in_progress")) {
    fail("The technician is already on this job. Contact the provider.");
  }
  return {
    ...db,
    requests: replace(db.requests, { ...request, status: "cancelled" }),
    workOrders: order ? replace(db.workOrders, moveOrder(order, "cancelled", actor, "Cancelled by customer")) : db.workOrders,
  };
}

export function submitReview(db: Database, actor: User, requestId: string, rating: number, comment: string): Database {
  const request = find(db.requests, requestId, "Request");
  if (request.customerId !== actor.id) fail("You can only review your own requests.");
  if (request.status !== "completed") fail("You can review a job once it is completed.");
  if (db.reviews.some((r) => r.requestId === requestId)) fail("You already reviewed this job.");
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) fail("Choose a rating from 1 to 5.");
  const review = {
    id: nextId("REV", db.reviews, 4000), requestId, providerId: request.providerId,
    customerId: actor.id, rating, comment: required(comment, "Comment"), createdAt: now(),
  };
  return { ...db, reviews: [...db.reviews, review] };
}

/* Provider staff */

export function acceptRequest(db: Database, actor: User, requestId: string) {
  const request = find(db.requests, requestId, "Request");
  assertStaff(actor, request.providerId);
  if (find(db.providers, request.providerId, "Provider").verification !== "verified") {
    fail("Your provider account must be verified to accept requests.");
  }
  if (request.status !== "new") fail("This request has already been handled.");
  const id = nextId("WO", db.workOrders, 2000);
  const order: WorkOrder = {
    id, requestId, providerId: request.providerId, scheduledDate: request.preferredDate,
    timeWindow: request.timeWindow, status: "unassigned", photos: [],
    history: [{ at: now(), status: "unassigned", actorName: actor.name }],
  };
  return {
    db: { ...db, requests: replace(db.requests, { ...request, status: "accepted" as const }), workOrders: [...db.workOrders, order] },
    id,
  };
}

export function declineRequest(db: Database, actor: User, requestId: string, reason: string): Database {
  const request = find(db.requests, requestId, "Request");
  assertStaff(actor, request.providerId);
  if (request.status !== "new") fail("This request has already been handled.");
  return {
    ...db,
    requests: replace(db.requests, { ...request, status: "declined", declineReason: required(reason, "Reason") }),
  };
}

export function assignTechnician(db: Database, actor: User, orderId: string, technicianId: string, scheduledDate: string): Database {
  const order = find(db.workOrders, orderId, "Work order");
  assertStaff(actor, order.providerId);
  if (!["unassigned", "assigned", "accepted"].includes(order.status)) fail("This job can no longer be reassigned.");
  const technician = find(db.technicians, technicianId, "Technician");
  if (technician.providerId !== order.providerId) fail("That technician does not work for this provider.");
  if (!technician.active) fail("That technician is not active.");
  required(scheduledDate, "Visit date");
  const next = moveOrder({ ...order, technicianId, scheduledDate }, "assigned", actor, `Assigned to ${technician.name}`);
  return { ...db, workOrders: replace(db.workOrders, next) };
}

export type NewTechnician = Pick<Technician, "name" | "title" | "phone" | "skills">;

export function addTechnician(db: Database, actor: User, input: NewTechnician): Database {
  const providerId = actor.providerId ?? fail("No provider account.");
  assertOwner(actor, providerId);
  const technician: Technician = {
    id: nextId("tech", db.technicians, 100), providerId, active: true, skills: input.skills,
    name: required(input.name, "Name"), title: required(input.title, "Job title"), phone: required(input.phone, "Phone"),
  };
  return { ...db, technicians: [...db.technicians, technician] };
}

export function setTechnicianActive(db: Database, actor: User, technicianId: string, active: boolean): Database {
  const technician = find(db.technicians, technicianId, "Technician");
  assertOwner(actor, technician.providerId);
  const busy = db.workOrders.some(
    (o) => o.technicianId === technicianId && o.status !== "completed" && o.status !== "cancelled",
  );
  if (!active && busy) fail("Reassign this technician's open jobs first.");
  return { ...db, technicians: replace(db.technicians, { ...technician, active }) };
}

export type ServiceInput = { id?: string; name: string; description: string; categoryId: string; priceFrom: number };

export function saveService(db: Database, actor: User, input: ServiceInput): Database {
  const providerId = actor.providerId ?? fail("No provider account.");
  assertOwner(actor, providerId);
  const provider = find(db.providers, providerId, "Provider");
  if (!provider.categoryIds.includes(input.categoryId)) fail("Choose a category listed on your profile.");
  if (!Number.isFinite(input.priceFrom) || input.priceFrom <= 0) fail("Enter a starting price above zero.");
  const fields = {
    name: required(input.name, "Name"), description: required(input.description, "Description"),
    categoryId: input.categoryId, priceFrom: input.priceFrom,
  };
  if (input.id) {
    const existing = find(db.services, input.id, "Service");
    assertOwner(actor, existing.providerId);
    return { ...db, services: replace(db.services, { ...existing, ...fields }) };
  }
  const id = nextId("svc", db.services, 100);
  return { ...db, services: [...db.services, { id, providerId, active: true, ...fields }] };
}

export function setServiceActive(db: Database, actor: User, serviceId: string, active: boolean): Database {
  const service = find(db.services, serviceId, "Service");
  assertOwner(actor, service.providerId);
  return { ...db, services: replace(db.services, { ...service, active }) };
}

export type ProfileInput = Pick<Provider, "name" | "tagline" | "description" | "phone" | "email" | "serviceAreas">;

export function updateProfile(db: Database, actor: User, input: ProfileInput): Database {
  const provider = find(db.providers, actor.providerId ?? "", "Provider");
  assertOwner(actor, provider.id);
  if (input.serviceAreas.length === 0) fail("Select at least one service area.");
  const next: Provider = {
    ...provider,
    name: required(input.name, "Name"), tagline: required(input.tagline, "Tagline"),
    description: required(input.description, "Description"), phone: required(input.phone, "Phone"),
    email: required(input.email, "Email"), serviceAreas: input.serviceAreas,
  };
  return { ...db, providers: replace(db.providers, next) };
}

/* Technician */

export function respondToAssignment(db: Database, actor: User, orderId: string, accept: boolean, reason: string): Database {
  const order = find(db.workOrders, orderId, "Work order");
  assertAssignee(actor, order);
  if (order.status !== "assigned") fail("This assignment has already been answered.");
  const next = accept
    ? moveOrder(order, "accepted", actor)
    : moveOrder({ ...order, technicianId: undefined }, "unassigned", actor, `Rejected: ${required(reason, "Reason")}`);
  return { ...db, workOrders: replace(db.workOrders, next) };
}

/** Completion is deliberately absent: a job completes only by submitting a report. */
export const NEXT_PROGRESS: Partial<Record<WorkOrderStatus, WorkOrderStatus>> = {
  accepted: "en_route",
  en_route: "in_progress",
};

export function advanceWorkOrder(db: Database, actor: User, orderId: string): Database {
  const order = find(db.workOrders, orderId, "Work order");
  assertAssignee(actor, order);
  const status = NEXT_PROGRESS[order.status] ?? fail("This job cannot be advanced.");
  return { ...db, workOrders: replace(db.workOrders, moveOrder(order, status, actor)) };
}

export const MAX_PHOTOS = 4;

export function addPhoto(db: Database, actor: User, orderId: string, photo: Omit<Photo, "id">): Database {
  const order = find(db.workOrders, orderId, "Work order");
  assertAssignee(actor, order);
  if (order.status !== "in_progress") fail("Photos can be added while the job is in progress.");
  if (order.photos.length >= MAX_PHOTOS) fail(`A job can hold ${MAX_PHOTOS} photos in this prototype.`);
  const id = `${orderId}-photo-${Date.now()}-${order.photos.length}`;
  return { ...db, workOrders: replace(db.workOrders, { ...order, photos: [...order.photos, { ...photo, id }] }) };
}

export function removePhoto(db: Database, actor: User, orderId: string, photoId: string): Database {
  const order = find(db.workOrders, orderId, "Work order");
  assertAssignee(actor, order);
  if (order.status !== "in_progress") fail("Photos are locked once the report is submitted.");
  return { ...db, workOrders: replace(db.workOrders, { ...order, photos: order.photos.filter((p) => p.id !== photoId) }) };
}

export type NewReport = Pick<ServiceReport, "summary" | "materials" | "hoursWorked" | "followUpNeeded">;

export function submitReport(db: Database, actor: User, orderId: string, input: NewReport): Database {
  const order = find(db.workOrders, orderId, "Work order");
  assertAssignee(actor, order);
  if (order.status !== "in_progress") fail("Start the job before submitting a report.");
  if (!Number.isFinite(input.hoursWorked) || input.hoursWorked <= 0 || input.hoursWorked > 24) {
    fail("Enter hours worked between 0 and 24.");
  }
  const report: ServiceReport = {
    ...input, summary: required(input.summary, "Work summary"), materials: input.materials.trim() || "None",
    id: nextId("RPT", db.reports, 3000), workOrderId: orderId, technicianId: actor.technicianId!, submittedAt: now(),
  };
  const request = find(db.requests, order.requestId, "Request");
  return {
    ...db,
    reports: [...db.reports, report],
    workOrders: replace(db.workOrders, moveOrder(order, "completed", actor)),
    requests: replace(db.requests, { ...request, status: "completed" }),
  };
}

/* Administrator */

export function setVerification(db: Database, actor: User, providerId: string, verification: VerificationStatus): Database {
  if (actor.role !== "admin") fail("Only a platform administrator can do that.");
  const provider = find(db.providers, providerId, "Provider");
  return { ...db, providers: replace(db.providers, { ...provider, verification }) };
}

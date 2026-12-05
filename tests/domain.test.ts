import { describe, expect, it } from "vitest";
import * as domain from "@/lib/domain";
import { todayIso } from "@/lib/format";
import { emptyFilters, searchProviders } from "@/lib/selectors";
import { createSeed } from "@/mocks/seed";

const seed = createSeed();
const user = (id: string) => seed.users.find((u) => u.id === id)!;
const maya = user("user-maya");
const ben = user("user-ben");
const arun = user("user-arun");

const input: domain.NewRequest = {
  providerId: "prov-northline", serviceId: "svc-101", title: "Service", description: "Details",
  address: "1 Road", area: "Central", contactPhone: "555", preferredDate: todayIso(), timeWindow: "morning", urgency: "standard",
};
const report = { summary: "Done", materials: "", hoursWorked: 1, followUpNeeded: false };

describe("seed data", () => {
  it("keeps every relationship intact", () => {
    for (const r of seed.requests) {
      expect(seed.services.find((s) => s.id === r.serviceId)?.providerId).toBe(r.providerId);
      expect(seed.providers.find((p) => p.id === r.providerId)?.serviceAreas).toContain(r.area);
    }
    for (const o of seed.workOrders) {
      expect(seed.requests.find((r) => r.id === o.requestId)?.providerId).toBe(o.providerId);
      if (o.technicianId) expect(seed.technicians.find((t) => t.id === o.technicianId)?.providerId).toBe(o.providerId);
    }
    for (const r of seed.reviews) {
      expect(seed.requests.find((q) => q.id === r.requestId)).toMatchObject({
        providerId: r.providerId, customerId: r.customerId, status: "completed",
      });
    }
  });
});

describe("workflow", () => {
  it("runs from request to review", () => {
    const created = domain.createRequest(createSeed(), maya, input);
    const accepted = domain.acceptRequest(created.db, ben, created.id);
    let db = domain.assignTechnician(accepted.db, ben, accepted.id, "tech-101", todayIso());
    db = domain.respondToAssignment(db, arun, accepted.id, true, "");
    db = domain.advanceWorkOrder(db, arun, accepted.id);
    db = domain.advanceWorkOrder(db, arun, accepted.id);
    db = domain.submitReport(db, arun, accepted.id, report);
    db = domain.submitReview(db, maya, created.id, 4, "Good");
    expect(db.requests.find((r) => r.id === created.id)?.status).toBe("completed");
    expect(() => domain.submitReview(db, maya, created.id, 4, "Again")).toThrow(/already/);
  });

  it("blocks technicians from other providers", () => {
    expect(() => domain.assignTechnician(seed, ben, "WO-2002", "tech-104", todayIso())).toThrow(/does not work/);
  });

  it("blocks other roles and skipped steps", () => {
    expect(() => domain.acceptRequest(seed, maya, "REQ-1004")).toThrow();
    expect(() => domain.advanceWorkOrder(seed, arun, "WO-2003")).toThrow();
    expect(() => domain.submitReport(seed, arun, "WO-2003", report)).toThrow();
  });

  it("returns a rejected job to the unassigned queue", () => {
    const db = domain.respondToAssignment(seed, arun, "WO-2003", false, "Fully booked");
    const order = db.workOrders.find((o) => o.id === "WO-2003");
    expect(order?.status).toBe("unassigned");
    expect(order?.technicianId).toBeUndefined();
  });

  it("rejects past dates and unverified providers", () => {
    expect(() => domain.createRequest(seed, maya, { ...input, preferredDate: "2000-01-01" })).toThrow();
    expect(() => domain.createRequest(seed, maya, { ...input, providerId: "prov-sentry", serviceId: "svc-110" })).toThrow();
  });
});

describe("search", () => {
  it("hides unverified providers and matches service names", () => {
    expect(searchProviders(seed, emptyFilters).map((p) => p.id)).not.toContain("prov-sentry");
    expect(searchProviders(seed, { ...emptyFilters, query: "washing" }).map((p) => p.id)).toEqual(["prov-daniel"]);
  });
});

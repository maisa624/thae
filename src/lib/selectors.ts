import type { Database, Provider } from "@/types";

export function providerRating(db: Database, providerId: string) {
  const list = db.reviews.filter((r) => r.providerId === providerId);
  const average = list.length ? list.reduce((sum, r) => sum + r.rating, 0) / list.length : null;
  return { average, count: list.length };
}

export function startingPrice(db: Database, providerId: string) {
  const prices = db.services.filter((s) => s.providerId === providerId && s.active).map((s) => s.priceFrom);
  return prices.length ? Math.min(...prices) : null;
}

/** Resolves the records a request or work order screen needs. */
export function requestContext(db: Database, requestId: string) {
  const request = db.requests.find((r) => r.id === requestId);
  if (!request) return null;
  const order = db.workOrders.find((o) => o.requestId === requestId);
  return {
    request,
    order,
    provider: db.providers.find((p) => p.id === request.providerId)!,
    service: db.services.find((s) => s.id === request.serviceId),
    customer: db.users.find((u) => u.id === request.customerId),
    technician: db.technicians.find((t) => t.id === order?.technicianId),
    report: db.reports.find((r) => r.workOrderId === order?.id),
    review: db.reviews.find((r) => r.requestId === requestId),
  };
}

export interface ProviderFilters {
  query: string;
  categoryId: string;
  area: string;
  kind: string;
  sort: string;
}

export const emptyFilters: ProviderFilters = { query: "", categoryId: "", area: "", kind: "", sort: "rating" };

/** Marketplace search. Only verified providers are ever listed. */
export function searchProviders(db: Database, filters: ProviderFilters): Provider[] {
  const terms = filters.query.toLowerCase().split(/\s+/).filter(Boolean);
  const matches = db.providers.filter((p) => {
    if (p.verification !== "verified") return false;
    if (filters.categoryId && !p.categoryIds.includes(filters.categoryId)) return false;
    if (filters.area && !p.serviceAreas.includes(filters.area)) return false;
    if (filters.kind && p.kind !== filters.kind) return false;
    const haystack = [
      p.name, p.tagline, ...p.serviceAreas,
      ...db.categories.filter((c) => p.categoryIds.includes(c.id)).map((c) => c.name),
      ...db.services.filter((s) => s.providerId === p.id && s.active).map((s) => s.name),
    ].join(" ").toLowerCase();
    return terms.every((term) => haystack.includes(term));
  });
  return matches.sort((a, b) => {
    if (filters.sort === "price") return (startingPrice(db, a.id) ?? Infinity) - (startingPrice(db, b.id) ?? Infinity);
    if (filters.sort === "response") return a.responseHours - b.responseHours;
    return (providerRating(db, b.id).average ?? 0) - (providerRating(db, a.id).average ?? 0);
  });
}

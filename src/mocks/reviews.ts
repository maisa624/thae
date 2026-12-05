import type { Review } from "@/types";

// REQ-1005 is left unreviewed so the demo customer can review it.
export const reviews: Review[] = [
  { id: "REV-4001", requestId: "REQ-1001", providerId: "prov-northline", customerId: "user-maya", rating: 5, comment: "Arrived on time, explained the drain cleaning and left the room tidy.", createdAt: "2026-11-13T07:30:00Z" },
];

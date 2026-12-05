import type { User } from "@/types";

/** Demo accounts. Switching between them is a prototype convenience, not authentication. */
export const users: User[] = [
  { id: "user-maya", name: "Maya Chen", email: "maya@example.com", role: "customer" },
  { id: "user-joel", name: "Joel Santos", email: "joel@example.com", role: "customer" },
  { id: "user-nadia", name: "Nadia Karim", email: "nadia@northline.example.com", role: "owner", providerId: "prov-northline" },
  { id: "user-ben", name: "Ben Ortiz", email: "ben@northline.example.com", role: "dispatcher", providerId: "prov-northline" },
  { id: "user-arun", name: "Arun Mehta", email: "arun@northline.example.com", role: "technician", providerId: "prov-northline", technicianId: "tech-101" },
  { id: "user-admin", name: "Irene Walsh", email: "admin@thae.example.com", role: "admin" },
];

export const demoAccountIds = ["user-maya", "user-nadia", "user-ben", "user-arun", "user-admin"];

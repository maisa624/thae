import type { Technician } from "@/types";

export const technicians: Technician[] = [
  { id: "tech-101", providerId: "prov-northline", name: "Arun Mehta", title: "Senior HVAC technician", phone: "555-0201", skills: ["Split AC", "Refrigerant handling"], active: true },
  { id: "tech-102", providerId: "prov-northline", name: "Lena Fischer", title: "Electrician", phone: "555-0202", skills: ["Panels", "Fault finding"], active: true },
  { id: "tech-103", providerId: "prov-northline", name: "Samuel Reyes", title: "HVAC technician", phone: "555-0203", skills: ["Installation", "Maintenance"], active: true },
  { id: "tech-104", providerId: "prov-clearflow", name: "Priya Nair", title: "Plumber", phone: "555-0211", skills: ["Leak detection"], active: true },
  { id: "tech-105", providerId: "prov-clearflow", name: "Tom Becker", title: "Plumber", phone: "555-0212", skills: ["Drainage"], active: true },
  { id: "tech-106", providerId: "prov-brightnest", name: "Grace Lim", title: "Crew supervisor", phone: "555-0221", skills: ["Deep cleaning"], active: true },
  { id: "tech-107", providerId: "prov-daniel", name: "Daniel Okafor", title: "Appliance technician", phone: "555-0147", skills: ["Washers", "Refrigeration"], active: true },
];

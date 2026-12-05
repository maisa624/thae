import type { Provider, Service } from "@/types";

export const providers: Provider[] = [
  {
    id: "prov-northline", kind: "company", companyId: "co-northline",
    name: "Northline Climate & Electrical",
    tagline: "Air conditioning and electrical work for homes and small offices",
    description: "Northline runs a team of cooling and electrical technicians. Every visit ends with a written service report listing what was checked, what was replaced and what to watch.",
    categoryIds: ["cat-hvac", "cat-electrical"], area: "Central", serviceAreas: ["Central", "Riverside", "North District"],
    phone: "555-0110", email: "service@northline.example.com", foundedYear: 2014, responseHours: 3, verification: "verified",
  },
  {
    id: "prov-clearflow", kind: "company", companyId: "co-clearflow",
    name: "Clearflow Plumbing",
    tagline: "Leak detection, drain clearing and water heater work",
    description: "A plumbing crew covering residential and light commercial jobs, with camera inspection for hidden drain problems.",
    categoryIds: ["cat-plumbing"], area: "Riverside", serviceAreas: ["Riverside", "Central", "East Market"],
    phone: "555-0121", email: "jobs@clearflow.example.com", foundedYear: 2017, responseHours: 2, verification: "verified",
  },
  {
    id: "prov-brightnest", kind: "company", companyId: "co-brightnest",
    name: "Brightnest Facility Care",
    tagline: "Scheduled and one-off cleaning with supervised crews",
    description: "Brightnest handles apartment deep cleans, move-out cleaning and weekly office contracts.",
    categoryIds: ["cat-cleaning"], area: "East Market", serviceAreas: ["East Market", "Central", "North District"],
    phone: "555-0134", email: "hello@brightnest.example.com", foundedYear: 2019, responseHours: 6, verification: "verified",
  },
  {
    id: "prov-daniel", kind: "independent",
    name: "Daniel Okafor Appliance Repair",
    tagline: "Independent technician for washers and refrigerators",
    description: "Twelve years repairing home appliances. Parts are quoted before they are fitted.",
    categoryIds: ["cat-appliance"], area: "North District", serviceAreas: ["North District", "Central"],
    phone: "555-0147", email: "daniel.okafor@example.com", foundedYear: 2018, responseHours: 5, verification: "verified",
  },
  {
    id: "prov-sentry", kind: "company", companyId: "co-sentry",
    name: "Sentrypoint Systems",
    tagline: "CCTV, access control and office networking",
    description: "Design and installation of camera and network systems for shops and offices.",
    categoryIds: ["cat-security"], area: "Central", serviceAreas: ["Central", "East Market"],
    phone: "555-0158", email: "sales@sentrypoint.example.com", foundedYear: 2022, responseHours: 24, verification: "pending",
  },
];

export const services: Service[] = [
  { id: "svc-101", providerId: "prov-northline", categoryId: "cat-hvac", name: "AC maintenance visit", description: "Filter, coil and drain cleaning with a pressure check.", priceFrom: 35, active: true },
  { id: "svc-102", providerId: "prov-northline", categoryId: "cat-hvac", name: "AC fault diagnosis and repair", description: "Units that are not cooling, leaking or noisy. Parts quoted separately.", priceFrom: 45, active: true },
  { id: "svc-103", providerId: "prov-northline", categoryId: "cat-electrical", name: "Electrical fault finding", description: "Tripping breakers, dead sockets and flickering lights.", priceFrom: 40, active: true },
  { id: "svc-104", providerId: "prov-clearflow", categoryId: "cat-plumbing", name: "Leak detection and repair", description: "Locate and repair visible or concealed leaks.", priceFrom: 40, active: true },
  { id: "svc-105", providerId: "prov-clearflow", categoryId: "cat-plumbing", name: "Blocked drain clearing", description: "Kitchen, bathroom and floor drains.", priceFrom: 30, active: true },
  { id: "svc-106", providerId: "prov-brightnest", categoryId: "cat-cleaning", name: "Apartment deep clean", description: "Kitchen, bathrooms, floors and inside windows.", priceFrom: 60, active: true },
  { id: "svc-107", providerId: "prov-brightnest", categoryId: "cat-cleaning", name: "Office cleaning visit", description: "Single visit for offices up to 150 square metres.", priceFrom: 50, active: true },
  { id: "svc-108", providerId: "prov-daniel", categoryId: "cat-appliance", name: "Washing machine repair", description: "Diagnosis of drain, spin and power faults.", priceFrom: 25, active: true },
  { id: "svc-109", providerId: "prov-daniel", categoryId: "cat-appliance", name: "Refrigerator repair", description: "Cooling, thermostat and seal problems.", priceFrom: 30, active: true },
  { id: "svc-110", providerId: "prov-sentry", categoryId: "cat-security", name: "CCTV installation survey", description: "Site survey and written proposal.", priceFrom: 20, active: true },
];

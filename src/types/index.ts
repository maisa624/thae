export type Role = "customer" | "owner" | "dispatcher" | "technician" | "admin";

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  /** Set for owner, dispatcher and technician accounts. */
  providerId?: string;
  /** Set for technician accounts. */
  technicianId?: string;
}

export interface Category {
  id: string;
  name: string;
  description: string;
}

export interface Company {
  id: string;
  legalName: string;
  registrationNo: string;
  employees: number;
}

export type VerificationStatus = "pending" | "verified" | "rejected" | "suspended";

export interface Provider {
  id: string;
  kind: "company" | "independent";
  /** Present only when kind is "company". */
  companyId?: string;
  name: string;
  tagline: string;
  description: string;
  categoryIds: string[];
  area: string;
  serviceAreas: string[];
  phone: string;
  email: string;
  foundedYear: number;
  responseHours: number;
  verification: VerificationStatus;
}

export interface Service {
  id: string;
  providerId: string;
  categoryId: string;
  name: string;
  description: string;
  priceFrom: number;
  active: boolean;
}

export interface Technician {
  id: string;
  providerId: string;
  name: string;
  title: string;
  phone: string;
  skills: string[];
  active: boolean;
}

export type RequestStatus = "new" | "accepted" | "declined" | "cancelled" | "completed";
export type Urgency = "standard" | "urgent";
export type TimeWindow = "morning" | "afternoon" | "evening";

export interface ServiceRequest {
  id: string;
  customerId: string;
  providerId: string;
  serviceId: string;
  title: string;
  description: string;
  address: string;
  area: string;
  contactPhone: string;
  preferredDate: string;
  timeWindow: TimeWindow;
  urgency: Urgency;
  status: RequestStatus;
  declineReason?: string;
  createdAt: string;
}

export type WorkOrderStatus =
  | "unassigned"
  | "assigned"
  | "accepted"
  | "en_route"
  | "in_progress"
  | "completed"
  | "cancelled";

export interface WorkOrderEvent {
  at: string;
  status: WorkOrderStatus;
  actorName: string;
  note?: string;
}

export interface Photo {
  id: string;
  name: string;
  /** Downscaled preview stored locally. Production would store an object-storage key. */
  dataUrl: string;
}

export interface WorkOrder {
  id: string;
  requestId: string;
  providerId: string;
  technicianId?: string;
  scheduledDate: string;
  timeWindow: TimeWindow;
  status: WorkOrderStatus;
  history: WorkOrderEvent[];
  photos: Photo[];
}

export interface ServiceReport {
  id: string;
  workOrderId: string;
  technicianId: string;
  summary: string;
  materials: string;
  hoursWorked: number;
  followUpNeeded: boolean;
  submittedAt: string;
}

export interface Review {
  id: string;
  requestId: string;
  providerId: string;
  customerId: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface Database {
  users: User[];
  categories: Category[];
  companies: Company[];
  providers: Provider[];
  services: Service[];
  technicians: Technician[];
  requests: ServiceRequest[];
  workOrders: WorkOrder[];
  reports: ServiceReport[];
  reviews: Review[];
}

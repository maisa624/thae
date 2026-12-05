import type { Metadata } from "next";
import { TechnicianDashboardView } from "@/features/technicians/views";

export const metadata: Metadata = { title: "My jobs" };

export default function Page() {
  return <TechnicianDashboardView />;
}

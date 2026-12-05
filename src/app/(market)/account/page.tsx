import type { Metadata } from "next";
import { CustomerDashboardView } from "@/features/customers/views";

export const metadata: Metadata = { title: "My requests" };

export default function Page() {
  return <CustomerDashboardView />;
}

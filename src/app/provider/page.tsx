import type { Metadata } from "next";
import { ProviderDashboardView } from "@/features/providers/views";

export const metadata: Metadata = { title: "Dashboard" };

export default function Page() {
  return <ProviderDashboardView />;
}

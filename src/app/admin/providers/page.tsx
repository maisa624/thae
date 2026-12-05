import type { Metadata } from "next";
import { AdminProvidersView } from "@/features/admin/views";

export const metadata: Metadata = { title: "Provider verification" };

export default function Page() {
  return <AdminProvidersView />;
}

import type { Metadata } from "next";
import { AdminOverviewView } from "@/features/admin/views";

export const metadata: Metadata = { title: "Platform overview" };

export default function Page() {
  return <AdminOverviewView />;
}

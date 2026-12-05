import type { Metadata } from "next";
import { ReportListView } from "@/features/work-orders/views";

export const metadata: Metadata = { title: "Service reports" };

export default function Page() {
  return <ReportListView />;
}

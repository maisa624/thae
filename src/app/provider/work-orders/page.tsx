import type { Metadata } from "next";
import { WorkOrderListView } from "@/features/work-orders/views";

export const metadata: Metadata = { title: "Work orders" };

export default function Page() {
  return <WorkOrderListView />;
}

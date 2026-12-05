import type { Metadata } from "next";
import { RequestListView } from "@/features/work-orders/views";

export const metadata: Metadata = { title: "Customer requests" };

export default function Page() {
  return <RequestListView />;
}

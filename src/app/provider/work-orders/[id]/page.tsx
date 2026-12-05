import type { Metadata } from "next";
import { ProviderWorkOrderView } from "@/features/work-orders/views";

export const metadata: Metadata = { title: "Work order" };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ProviderWorkOrderView id={id} />;
}

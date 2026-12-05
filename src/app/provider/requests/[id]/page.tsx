import type { Metadata } from "next";
import { ProviderRequestView } from "@/features/work-orders/views";

export const metadata: Metadata = { title: "Customer request" };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ProviderRequestView id={id} />;
}

import type { Metadata } from "next";
import { ProviderDetailView } from "@/features/marketplace/views";

export const metadata: Metadata = { title: "Provider" };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ProviderDetailView id={id} />;
}

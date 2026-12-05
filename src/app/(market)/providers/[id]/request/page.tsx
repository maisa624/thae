import type { Metadata } from "next";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/store";
import { NewRequestView } from "@/features/customers/views";

export const metadata: Metadata = { title: "Request service" };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <Suspense fallback={<PageSkeleton />}><NewRequestView providerId={id} /></Suspense>;
}

import type { Metadata } from "next";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/store";
import { CustomerRequestView } from "@/features/customers/views";

export const metadata: Metadata = { title: "Request" };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <Suspense fallback={<PageSkeleton />}><CustomerRequestView id={id} /></Suspense>;
}

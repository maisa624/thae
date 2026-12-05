import type { Metadata } from "next";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/store";
import { DirectoryView } from "@/features/marketplace/views";

export const metadata: Metadata = { title: "Find providers" };

export default function Page() {
  return <Suspense fallback={<PageSkeleton />}><DirectoryView /></Suspense>;
}

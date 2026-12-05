import type { Metadata } from "next";
import { ServicesView } from "@/features/providers/views";

export const metadata: Metadata = { title: "Services" };

export default function Page() {
  return <ServicesView />;
}

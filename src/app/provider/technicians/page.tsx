import type { Metadata } from "next";
import { TechniciansView } from "@/features/providers/views";

export const metadata: Metadata = { title: "Technicians" };

export default function Page() {
  return <TechniciansView />;
}

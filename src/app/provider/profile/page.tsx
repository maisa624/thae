import type { Metadata } from "next";
import { ProfileView } from "@/features/providers/views";

export const metadata: Metadata = { title: "Company profile" };

export default function Page() {
  return <ProfileView />;
}

"use client";

import { tr } from "@/lib/i18n";
import Link from "next/link";

export default function NotFound() {
  return (
    <main className="m-auto p-8 text-center">
      <h1 className="text-xl font-semibold">{tr("Page not found")}</h1>
      <Link href="/" className="mt-3 inline-block text-primary underline">{tr("Back to the marketplace")}</Link>
    </main>
  );
}

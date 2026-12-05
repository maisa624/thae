"use client";

import { tr } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { session } from "@/lib/mock-api";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="m-auto space-y-3 p-8 text-center">
      <h1 className="text-xl font-semibold">{tr("Something went wrong")}</h1>
      <p className="text-sm text-muted-foreground">{tr("Saved demo data may be out of date.")}</p>
      <div className="flex justify-center gap-2">
        <Button onClick={reset}>{tr("Try again")}</Button>
        <Button variant="outline" onClick={() => { session.resetData(); reset(); }}>{tr("Reset demo data")}</Button>
      </div>
    </main>
  );
}

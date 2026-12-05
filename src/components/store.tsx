"use client";

import { tr } from "@/lib/i18n";
import { useSyncExternalStore, type ReactNode } from "react";
import { toast } from "sonner";
import { Skeleton } from "@/components/ui/skeleton";
import { getSnapshot, subscribe, type Snapshot } from "@/lib/mock-api";

/** null while server rendering and hydrating, because the data lives in the browser. */
export function useStore(): Snapshot | null {
  return useSyncExternalStore(subscribe, getSnapshot, () => null);
}

export function PageSkeleton() {
  return (
    <div className="space-y-4 p-6" role="status" aria-label={tr("Loading")}>
      <Skeleton className="h-8 w-64" />
      <Skeleton className="h-24 w-full" />
      <Skeleton className="h-48 w-full" />
    </div>
  );
}

export function StoreGate({ children }: { children: (snapshot: Snapshot) => ReactNode }) {
  const snapshot = useStore();
  return snapshot ? children(snapshot) : <PageSkeleton />;
}

/** Runs a data command, reporting the outcome. Resolves to false if it was refused. */
export async function run(action: () => Promise<unknown>, success: string): Promise<boolean> {
  try {
    await action();
    toast.success(success);
    return true;
  } catch (error) {
    toast.error(tr(error instanceof Error ? error.message : "Something went wrong."));
    return false;
  }
}

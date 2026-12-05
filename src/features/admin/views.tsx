"use client";

import { tr } from "@/lib/i18n";
import { EmptyState, PageHeader, StatGrid, VerificationBadge } from "@/components/common";
import { RoleGate } from "@/components/role-gate";
import { run } from "@/components/store";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/mock-api";
import type { Database, Provider, VerificationStatus } from "@/types";

const actions: Record<VerificationStatus, [VerificationStatus, string][]> = {
  pending: [["verified", "Approve"], ["rejected", "Reject"]],
  verified: [["suspended", "Suspend"]],
  suspended: [["verified", "Reinstate"]],
  rejected: [["pending", "Reopen review"]],
};

function ProviderRows({ db, list }: { db: Database; list: Provider[] }) {
  if (list.length === 0) return <div className="rounded-md border bg-card"><EmptyState title={tr("Nothing to review")} /></div>;
  return (
    <ul className="divide-y rounded-md border bg-card">
      {list.map((p) => {
        const company = db.companies.find((c) => c.id === p.companyId);
        return (
          <li key={p.id} className="flex flex-wrap items-center gap-3 p-4">
            <div className="min-w-0 flex-1 basis-56">
              <p className="font-medium">{p.name}</p>
              <p className="text-sm text-muted-foreground">
                {company ? `${company.legalName} · ${company.registrationNo}` : tr("Independent technician")} · {tr(p.area)}
              </p>
            </div>
            <VerificationBadge status={p.verification} />
            {actions[p.verification].map(([next, label]) => (
              <Button key={next} size="sm" variant={next === "verified" ? "default" : "outline"} onClick={() => run(() => api.setVerification(p.id, next), tr("{name}: {action} done.", { name: p.name, action: tr(label).toLowerCase() }))}>
                {tr(label)}
              </Button>
            ))}
          </li>
        );
      })}
    </ul>
  );
}

export function AdminOverviewView() {
  return (
    <RoleGate roles={["admin"]}>
      {(db) => (
        <>
          <PageHeader title={tr("Platform overview")} />
          <StatGrid stats={[
            { label: tr("Providers"), value: db.providers.length, href: "/admin/providers" },
            { label: tr("Customers"), value: db.users.filter((u) => u.role === "customer").length },
            { label: tr("Service requests"), value: db.requests.length },
            { label: tr("Completed jobs"), value: db.workOrders.filter((o) => o.status === "completed").length },
          ]} />
          <h2 className="mb-2 font-semibold">{tr("Waiting for verification")}</h2>
          <ProviderRows db={db} list={db.providers.filter((p) => p.verification === "pending")} />
        </>
      )}
    </RoleGate>
  );
}

export function AdminProvidersView() {
  return (
    <RoleGate roles={["admin"]}>
      {(db) => (
        <>
          <PageHeader title={tr("Provider verification")} description={tr("Only verified providers appear in the marketplace.")} />
          <ProviderRows db={db} list={db.providers} />
        </>
      )}
    </RoleGate>
  );
}

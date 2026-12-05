"use client";

import { tr } from "@/lib/i18n";
import Link from "next/link";
import type { FormEvent } from "react";
import { EmptyState, Field, PageHeader, Panel, Pill, RecordList, StatGrid, VerificationBadge } from "@/components/common";
import { FormDialog, text } from "@/components/prompt-dialog";
import { RoleGate } from "@/components/role-gate";
import { run } from "@/components/store";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { orderRows, requestRows } from "@/features/work-orders/views";
import { AREAS } from "@/lib/constants";
import { formatMoney } from "@/lib/format";
import { api } from "@/lib/mock-api";
import { providerRating } from "@/lib/selectors";
import type { Database, Provider, Service } from "@/types";

export function ProviderDashboardView() {
  return (
    <RoleGate roles={["owner", "dispatcher"]}>
      {(db, user) => {
        const provider = db.providers.find((p) => p.id === user.providerId)!;
        const newRequests = db.requests.filter((r) => r.providerId === provider.id && r.status === "new");
        const orders = db.workOrders.filter((o) => o.providerId === provider.id);
        const unassigned = orders.filter((o) => o.status === "unassigned");
        const active = orders.filter((o) => ["assigned", "accepted", "en_route", "in_progress"].includes(o.status));
        const rating = providerRating(db, provider.id);
        return (
          <>
            <PageHeader title={tr("Dashboard")} description={<VerificationBadge status={provider.verification} />} />
            <StatGrid stats={[
              { label: tr("New requests"), value: newRequests.length, href: "/provider/requests" },
              { label: tr("Unassigned jobs"), value: unassigned.length, href: "/provider/work-orders" },
              { label: tr("Active jobs"), value: active.length, href: "/provider/work-orders" },
              { label: tr(rating.count === 1 ? "Rating ({count} review)" : "Rating ({count} reviews)", { count: rating.count }), value: rating.average?.toFixed(1) ?? "—" },
            ]} />
            <div className="space-y-8">
              <section>
                <h2 className="mb-2 font-semibold">{tr("Needs a decision")}</h2>
                <RecordList rows={requestRows(db, newRequests)} empty={<EmptyState title={tr("No new requests")} />} />
              </section>
              <section>
                <h2 className="mb-2 font-semibold">{tr("Needs a technician")}</h2>
                <RecordList rows={orderRows(db, unassigned)} empty={<EmptyState title={tr("Every job has a technician")} />} />
              </section>
              <section>
                <h2 className="mb-2 font-semibold">{tr("In progress and upcoming")}</h2>
                <RecordList rows={orderRows(db, active)} empty={<EmptyState title={tr("No active jobs")} />} />
              </section>
            </div>
          </>
        );
      }}
    </RoleGate>
  );
}

function TechnicianList({ db, providerId, canEdit }: { db: Database; providerId: string; canEdit: boolean }) {
  return (
    <>
      <PageHeader
        title={tr("Technicians")}
        description={canEdit ? undefined : tr("Only the owner can change the team.")}
        actions={canEdit && (
          <FormDialog
            trigger={<Button>{tr("Add technician")}</Button>}
            title={tr("Add technician")}
            description={tr("Adds a team member to the demo data. No invitation is sent.")}
            submitLabel={tr("Add")}
            onSubmit={(data) => run(() => api.addTechnician({
              name: text(data, "name"), title: text(data, "title"), phone: text(data, "phone"),
              skills: text(data, "skills").split(",").map((s) => s.trim()).filter(Boolean),
            }), tr("Technician added."))}
          >
            <Field label={tr("Name")} htmlFor="name"><Input id="name" name="name" required /></Field>
            <Field label={tr("Job title")} htmlFor="title"><Input id="title" name="title" required /></Field>
            <Field label={tr("Phone")} htmlFor="phone"><Input id="phone" name="phone" type="tel" required /></Field>
            <Field label={tr("Skills")} htmlFor="skills" hint={tr("Separate with commas.")}><Input id="skills" name="skills" /></Field>
          </FormDialog>
        )}
      />
      <ul className="divide-y rounded-md border bg-card">
        {db.technicians.filter((t) => t.providerId === providerId).map((t) => {
          const open = db.workOrders.filter((o) => o.technicianId === t.id && o.status !== "completed" && o.status !== "cancelled").length;
          return (
            <li key={t.id} className="flex flex-wrap items-center gap-3 p-4">
              <div className="min-w-0 flex-1 basis-56">
                <p className="font-medium">{t.name}</p>
                <p className="text-sm text-muted-foreground">{t.title} · {t.phone}</p>
                <div className="mt-1.5 flex flex-wrap gap-1">{t.skills.map((s) => <Pill key={s}>{s}</Pill>)}</div>
              </div>
              <span className="text-sm">{tr(open === 1 ? "{count} open job" : "{count} open jobs", { count: open })}</span>
              <Label className="gap-2">
                <Switch checked={t.active} disabled={!canEdit} onCheckedChange={(active) => run(() => api.setTechnicianActive(t.id, active), tr(active ? "Technician activated." : "Technician deactivated."))} />
                {tr("Active")}
              </Label>
            </li>
          );
        })}
      </ul>
    </>
  );
}

export function TechniciansView() {
  return (
    <RoleGate roles={["owner", "dispatcher"]}>
      {(db, user) => <TechnicianList db={db} providerId={user.providerId!} canEdit={user.role === "owner"} />}
    </RoleGate>
  );
}

function ServiceDialog({ db, provider, service }: { db: Database; provider: Provider; service?: Service }) {
  return (
    <FormDialog
      trigger={service ? <Button size="sm" variant="outline">{tr("Edit")}</Button> : <Button>{tr("Add service")}</Button>}
      title={tr(service ? "Edit service" : "Add service")}
      description={tr("Active services appear on your public profile.")}
      submitLabel={tr("Save")}
      onSubmit={(data) => run(() => api.saveService({
        id: service?.id, name: text(data, "name"), description: text(data, "description"),
        categoryId: text(data, "categoryId"), priceFrom: Number(text(data, "price")),
      }), tr("Service saved."))}
    >
      <Field label={tr("Name")} htmlFor="name"><Input id="name" name="name" required defaultValue={service?.name} /></Field>
      <Field label={tr("Description")} htmlFor="description"><Textarea id="description" name="description" required defaultValue={service?.description} /></Field>
      <Field label={tr("Category")} htmlFor="categoryId">
        <NativeSelect id="categoryId" name="categoryId" className="w-full" defaultValue={service?.categoryId}>
          {db.categories.filter((c) => provider.categoryIds.includes(c.id)).map((c) => <NativeSelectOption key={c.id} value={c.id}>{tr(c.name)}</NativeSelectOption>)}
        </NativeSelect>
      </Field>
      <Field label={tr("Starting price (USD)")} htmlFor="price"><Input id="price" name="price" type="number" min="1" step="1" required defaultValue={service?.priceFrom} /></Field>
    </FormDialog>
  );
}

export function ServicesView() {
  return (
    <RoleGate roles={["owner"]}>
      {(db, user) => {
        const provider = db.providers.find((p) => p.id === user.providerId)!;
        const list = db.services.filter((s) => s.providerId === provider.id);
        return (
          <>
            <PageHeader title={tr("Services")} actions={<ServiceDialog db={db} provider={provider} />} />
            {list.length === 0 ? <EmptyState title={tr("No services")} hint={tr("Add one so customers can send requests.")} /> : (
              <ul className="divide-y rounded-md border bg-card">
                {list.map((s) => (
                  <li key={s.id} className="flex flex-wrap items-center gap-3 p-4">
                    <div className="min-w-0 flex-1 basis-56">
                      <p className="font-medium">{s.name}</p>
                      <p className="text-sm text-muted-foreground">{s.description}</p>
                    </div>
                    <span className="text-sm">{tr("From")} {formatMoney(s.priceFrom)}</span>
                    <Label className="gap-2">
                      <Switch checked={s.active} onCheckedChange={(active) => run(() => api.setServiceActive(s.id, active), tr(active ? "Service is now public." : "Service hidden."))} />
                      {tr("Active")}
                    </Label>
                    <ServiceDialog db={db} provider={provider} service={s} />
                  </li>
                ))}
              </ul>
            )}
          </>
        );
      }}
    </RoleGate>
  );
}

function ProfileForm({ provider }: { provider: Provider }) {
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    await run(() => api.updateProfile({
      name: text(data, "name"), tagline: text(data, "tagline"), description: text(data, "description"),
      phone: text(data, "phone"), email: text(data, "email"), serviceAreas: data.getAll("areas").map(String),
    }), tr("Profile saved."));
  }

  return (
    <Panel>
      <form onSubmit={submit} className="space-y-4">
        <Field label={tr("Business name")} htmlFor="name"><Input id="name" name="name" required defaultValue={provider.name} /></Field>
        <Field label={tr("Tagline")} htmlFor="tagline"><Input id="tagline" name="tagline" required defaultValue={provider.tagline} /></Field>
        <Field label={tr("Description")} htmlFor="description"><Textarea id="description" name="description" required rows={4} defaultValue={provider.description} /></Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={tr("Phone")} htmlFor="phone"><Input id="phone" name="phone" type="tel" required defaultValue={provider.phone} /></Field>
          <Field label={tr("Email")} htmlFor="email"><Input id="email" name="email" type="email" required defaultValue={provider.email} /></Field>
        </div>
        <fieldset>
          <legend className="mb-2 text-sm font-medium">{tr("Service areas")}</legend>
          <div className="flex flex-wrap gap-4">
            {AREAS.map((area) => (
              <Label key={area} className="gap-2 font-normal">
                <Checkbox name="areas" value={area} defaultChecked={provider.serviceAreas.includes(area)} /> {tr(area)}
              </Label>
            ))}
          </div>
        </fieldset>
        <div className="flex flex-wrap items-center gap-3">
          <Button type="submit">{tr("Save profile")}</Button>
          {provider.verification === "verified" && <Link className="text-sm text-primary underline" href={`/providers/${provider.id}`}>{tr("View public profile")}</Link>}
        </div>
      </form>
    </Panel>
  );
}

export function ProfileView() {
  return (
    <RoleGate roles={["owner"]}>
      {(db, user) => {
        const provider = db.providers.find((p) => p.id === user.providerId)!;
        return (
          <>
            <PageHeader title={tr("Company profile")} description={<VerificationBadge status={provider.verification} />} />
            <ProfileForm key={provider.id} provider={provider} />
          </>
        );
      }}
    </RoleGate>
  );
}

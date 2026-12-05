"use client";

import { tr } from "@/lib/i18n";
import { CircleCheck, Star } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Details, EmptyState, Field, Missing, PageHeader, Panel, RecordList, RequestBadge, StatGrid, Timeline } from "@/components/common";
import { FormDialog, text } from "@/components/prompt-dialog";
import { RoleGate } from "@/components/role-gate";
import { run, StoreGate } from "@/components/store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";
import { TIME_WINDOWS } from "@/lib/constants";
import { formatDate, todayIso } from "@/lib/format";
import { api } from "@/lib/mock-api";
import { requestContext } from "@/lib/selectors";
import { cn } from "@/lib/utils";
import type { Database, Provider, TimeWindow, Urgency, User } from "@/types";

function RequestForm({ db, user, provider }: { db: Database; user: User; provider: Provider }) {
  const router = useRouter();
  const preset = useSearchParams().get("service");
  const [busy, setBusy] = useState(false);
  const services = db.services.filter((s) => s.providerId === provider.id && s.active);
  const previous = db.requests.filter((r) => r.customerId === user.id).at(-1);
  if (services.length === 0) return <EmptyState title={tr("This provider has no active services")} />;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setBusy(true);
    let id = "";
    const ok = await run(async () => {
      id = await api.createRequest({
        providerId: provider.id,
        serviceId: text(data, "serviceId"),
        title: text(data, "title"),
        description: text(data, "description"),
        address: text(data, "address"),
        area: text(data, "area"),
        contactPhone: text(data, "phone"),
        preferredDate: text(data, "date"),
        timeWindow: text(data, "window") as TimeWindow,
        urgency: text(data, "urgency") as Urgency,
      });
    }, tr("Demo request saved in this browser."));
    if (ok) router.push(`/account/requests/${id}?submitted=1`);
    else setBusy(false);
  }

  return (
    <form onSubmit={submit} className="space-y-4 rounded-md border bg-card p-5">
      <Field label={tr("Service")} htmlFor="serviceId">
        <NativeSelect id="serviceId" name="serviceId" className="w-full" defaultValue={services.find((s) => s.id === preset)?.id ?? services[0].id}>
          {services.map((s) => <NativeSelectOption key={s.id} value={s.id}>{s.name}</NativeSelectOption>)}
        </NativeSelect>
      </Field>
      <Field label={tr("Short title")} htmlFor="title"><Input id="title" name="title" required maxLength={80} /></Field>
      <Field label={tr("What is happening?")} htmlFor="description"><Textarea id="description" name="description" required rows={4} maxLength={1000} /></Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={tr("Preferred date")} htmlFor="date"><Input id="date" name="date" type="date" required min={todayIso()} /></Field>
        <Field label={tr("Time window")} htmlFor="window">
          <NativeSelect id="window" name="window" className="w-full">
            {Object.entries(TIME_WINDOWS).map(([value, label]) => <NativeSelectOption key={value} value={value}>{tr(label)}</NativeSelectOption>)}
          </NativeSelect>
        </Field>
        <Field label={tr("Urgency")} htmlFor="urgency">
          <NativeSelect id="urgency" name="urgency" className="w-full">
            <NativeSelectOption value="standard">{tr("Standard")}</NativeSelectOption>
            <NativeSelectOption value="urgent">{tr("Urgent")}</NativeSelectOption>
          </NativeSelect>
        </Field>
        <Field label={tr("Area")} htmlFor="area" hint={tr("Areas this provider covers.")}>
          <NativeSelect id="area" name="area" className="w-full" defaultValue={provider.serviceAreas.find((a) => a === previous?.area) ?? provider.serviceAreas[0]}>
            {provider.serviceAreas.map((a) => <NativeSelectOption key={a} value={a}>{tr(a)}</NativeSelectOption>)}
          </NativeSelect>
        </Field>
        <Field label={tr("Address")} htmlFor="address"><Input id="address" name="address" required defaultValue={previous?.address} autoComplete="street-address" /></Field>
        <Field label={tr("Phone")} htmlFor="phone"><Input id="phone" name="phone" type="tel" required defaultValue={previous?.contactPhone} autoComplete="tel" /></Field>
      </div>
      <Button type="submit" disabled={busy} className="w-full sm:w-auto">{tr("Submit demo request")}</Button>
    </form>
  );
}

export function NewRequestView({ providerId }: { providerId: string }) {
  return (
    <StoreGate>
      {({ db }) => {
        const provider = db.providers.find((p) => p.id === providerId && p.verification === "verified");
        if (!provider) return <Missing what="Provider" backHref="/providers" />;
        return (
          <div className="mx-auto max-w-2xl">
            <PageHeader title={tr("Request service")} description={<>{tr("By")} <Link className="text-primary underline" href={`/providers/${provider.id}`}>{provider.name}</Link></>} />
            <RoleGate roles={["customer"]}>
              {(liveDb, user) => <RequestForm db={liveDb} user={user} provider={provider} />}
            </RoleGate>
          </div>
        );
      }}
    </StoreGate>
  );
}

export function CustomerDashboardView() {
  return (
    <RoleGate roles={["customer"]}>
      {(db, user) => {
        const mine = db.requests.filter((r) => r.customerId === user.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
        const toReview = mine.filter((r) => r.status === "completed" && !db.reviews.some((v) => v.requestId === r.id));
        const open = mine.filter((r) => r.status === "new" || r.status === "accepted");
        const rows = (list: typeof mine) => list.map((r) => ({
          id: r.id,
          href: `/account/requests/${r.id}`,
          title: r.title,
          meta: `${r.id} · ${db.providers.find((p) => p.id === r.providerId)?.name} · ${formatDate(r.preferredDate)}`,
          badge: <RequestBadge status={r.status} />,
        }));
        const empty = <EmptyState title={tr("Nothing here yet")} action={<Button asChild><Link href="/providers">{tr("Find a provider")}</Link></Button>} />;
        return (
          <>
            <PageHeader title={tr("Hello, {name}", { name: user.name.split(" ")[0] })} actions={<Button asChild><Link href="/providers">{tr("New request")}</Link></Button>} />
            <StatGrid stats={[
              { label: tr("Open requests"), value: open.length },
              { label: tr("Completed jobs"), value: mine.filter((r) => r.status === "completed").length },
              { label: tr("Awaiting your review"), value: toReview.length },
              { label: tr("All requests"), value: mine.length },
            ]} />
            <h2 className="mb-2 font-semibold">{tr("Open")}</h2>
            <RecordList rows={rows(open)} empty={empty} />
            <h2 className="mt-8 mb-2 font-semibold">{tr("History")}</h2>
            <RecordList rows={rows(mine.filter((r) => !open.includes(r)))} empty={empty} />
          </>
        );
      }}
    </RoleGate>
  );
}

function ReviewForm({ requestId }: { requestId: string }) {
  const [rating, setRating] = useState(0);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    await run(() => api.submitReview(requestId, rating, text(data, "comment")), tr("Review saved."));
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      <fieldset>
        <legend className="mb-1 text-sm font-medium">{tr("Rating")}</legend>
        <div className="flex gap-1">
          {[1, 2, 3, 4, 5].map((value) => (
            <Button key={value} type="button" variant="ghost" size="icon" aria-label={tr("{value} out of 5", { value })} aria-pressed={rating === value} onClick={() => setRating(value)}>
              <Star className={cn("size-5", value <= rating && "fill-amber-500 text-amber-500")} />
            </Button>
          ))}
        </div>
      </fieldset>
      <Field label={tr("Comment")} htmlFor="comment"><Textarea id="comment" name="comment" required maxLength={500} /></Field>
      <Button type="submit">{tr("Submit review")}</Button>
    </form>
  );
}

export function CustomerRequestView({ id }: { id: string }) {
  const submitted = useSearchParams().has("submitted");
  return (
    <RoleGate roles={["customer"]}>
      {(db, user) => {
        const context = requestContext(db, id);
        if (!context || context.request.customerId !== user.id) return <Missing what="Request" backHref="/account" />;
        const { request, order, provider, service, technician, report, review } = context;
        const cancellable = (request.status === "new" || request.status === "accepted") && order?.status !== "en_route" && order?.status !== "in_progress";
        return (
          <>
            {submitted && request.status === "new" && (
              <div role="status" className="mb-5 flex gap-3 rounded-md border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
                <CircleCheck className="size-5 shrink-0" aria-hidden />
                <p><strong>{tr("Demo request {id} created.", { id: request.id })}</strong> {tr("No real provider was contacted.")} {db.users.some((u) => u.role === "owner" && u.providerId === provider.id)
                  ? tr("To continue the workflow, switch to this provider’s owner in the account menu.")
                  : tr("This provider has no demo login. Send a request to Northline to try the whole workflow.")}</p>
              </div>
            )}
            <PageHeader
              title={request.title}
              description={<span className="flex flex-wrap items-center gap-2">{request.id} <RequestBadge status={request.status} /></span>}
              actions={cancellable && (
                <FormDialog destructive trigger={<Button variant="outline">{tr("Cancel request")}</Button>} title={tr("Cancel this request?")} description={tr("This cannot be undone.")} submitLabel={tr("Cancel request")} onSubmit={() => run(() => api.cancelRequest(id), tr("Request cancelled."))} />
              )}
            />
            <div className="grid gap-4 lg:grid-cols-[1fr_20rem]">
              <div className="space-y-4">
                <Panel title={tr("Request")}>
                  <p className="mb-4 text-sm">{request.description}</p>
                  <Details items={[
                    [tr("Provider"), <Link key="p" className="text-primary underline" href={`/providers/${provider.id}`}>{provider.name}</Link>],
                    [tr("Service"), service?.name],
                    [tr("Preferred visit"), `${formatDate(request.preferredDate)}, ${tr(TIME_WINDOWS[request.timeWindow])}`],
                    [tr("Address"), `${request.address}, ${tr(request.area)}`],
                    [tr("Technician"), technician?.name ?? tr("Not assigned yet")],
                    [tr("Scheduled"), order ? formatDate(order.scheduledDate) : tr("Not scheduled yet")],
                  ]} />
                  {request.declineReason && <p className="mt-4 rounded-sm bg-red-50 p-3 text-sm text-red-900">{tr("Declined: {reason}", { reason: request.declineReason })}</p>}
                </Panel>
                {report && (
                  <Panel title={tr("Service report")}>
                    <p className="mb-4 text-sm">{report.summary}</p>
                    <Details items={[["Materials", report.materials], ["Hours on site", report.hoursWorked], ["Follow-up", tr(report.followUpNeeded ? "Recommended" : "Not needed")]]} />
                  </Panel>
                )}
                {request.status === "completed" && (
                  <Panel title={tr("Your review")}>
                    {review ? <p className="text-sm"><strong>{review.rating} / 5.</strong> {review.comment}</p> : <ReviewForm requestId={id} />}
                  </Panel>
                )}
              </div>
              <Panel title={tr("Progress")} className="h-fit">
                {order ? <Timeline events={order.history} /> : <p className="text-sm text-muted-foreground">{tr("Sent {date}. Progress appears once the provider accepts.", { date: formatDate(request.createdAt) })}</p>}
              </Panel>
            </div>
          </>
        );
      }}
    </RoleGate>
  );
}

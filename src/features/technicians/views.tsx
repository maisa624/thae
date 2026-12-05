"use client";

import { tr } from "@/lib/i18n";
import { MapPin, Phone } from "lucide-react";
import type { ChangeEvent, FormEvent } from "react";
import { toast } from "sonner";
import { Details, EmptyState, Field, Missing, OrderBadge, PageHeader, Panel, RecordList, StatGrid, Timeline } from "@/components/common";
import { FormDialog, text } from "@/components/prompt-dialog";
import { RoleGate } from "@/components/role-gate";
import { run } from "@/components/store";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { orderRows, PhotoStrip, ReportBody } from "@/features/work-orders/views";
import { TIME_WINDOWS } from "@/lib/constants";
import { MAX_PHOTOS } from "@/lib/domain";
import { formatDate } from "@/lib/format";
import { api } from "@/lib/mock-api";
import { requestContext } from "@/lib/selectors";
import type { WorkOrder } from "@/types";
import { toThumbnail } from "./thumbnail";

export function TechnicianDashboardView() {
  return (
    <RoleGate roles={["technician"]}>
      {(db, user) => {
        const jobs = db.workOrders.filter((o) => o.technicianId === user.technicianId).sort((a, b) => a.scheduledDate.localeCompare(b.scheduledDate));
        const offers = jobs.filter((o) => o.status === "assigned");
        const active = jobs.filter((o) => ["accepted", "en_route", "in_progress"].includes(o.status));
        const done = jobs.filter((o) => o.status === "completed").reverse();
        const section = (title: string, list: WorkOrder[], empty: string) => (
          <section className="mb-6">
            <h2 className="mb-2 font-semibold">{title}</h2>
            <RecordList rows={orderRows(db, list, "/technician/jobs")} empty={<EmptyState title={empty} />} />
          </section>
        );
        return (
          <>
            <PageHeader title={tr("My jobs")} />
            <StatGrid stats={[
              { label: tr("To answer"), value: offers.length },
              { label: tr("Active"), value: active.length },
              { label: tr("Completed"), value: done.length },
              { label: tr("All assigned"), value: jobs.length },
            ]} />
            {section(tr("Waiting for your answer"), offers, tr("No new assignments"))}
            {section(tr("Scheduled and in progress"), active, tr("Nothing scheduled"))}
            {section(tr("Completed"), done, tr("No completed jobs yet"))}
          </>
        );
      }}
    </RoleGate>
  );
}

function Photos({ order }: { order: WorkOrder }) {
  async function upload(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    input.value = "";
    if (!file) return;
    try {
      const dataUrl = await toThumbnail(file);
      await run(() => api.addPhoto(order.id, { name: file.name, dataUrl }), tr("Photo added (stored in this browser only)."));
    } catch {
      toast.error(tr("That file could not be read as an image."));
    }
  }

  return (
    <Panel title={tr("Photos")}>
      <div className="space-y-3">
        <PhotoStrip order={order} onRemove={(photoId) => run(() => api.removePhoto(order.id, photoId), tr("Photo removed."))} />
        {order.photos.length < MAX_PHOTOS && (
          <Field label={tr("Add a photo")} htmlFor="photo" hint={tr("Simulated upload: up to {max} small previews kept locally.", { max: MAX_PHOTOS })}>
            <Input id="photo" type="file" accept="image/*" onChange={upload} />
          </Field>
        )}
      </div>
    </Panel>
  );
}

function ReportForm({ orderId }: { orderId: string }) {
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    await run(() => api.submitReport(orderId, {
      summary: text(data, "summary"), materials: text(data, "materials"),
      hoursWorked: Number(text(data, "hours")), followUpNeeded: data.get("followUp") === "on",
    }), tr("Report submitted. Job completed."));
  }

  return (
    <Panel title={tr("Service report")}>
      <form onSubmit={submit} className="space-y-4">
        <Field label={tr("Work done")} htmlFor="summary"><Textarea id="summary" name="summary" required rows={4} /></Field>
        <Field label={tr("Materials used")} htmlFor="materials"><Input id="materials" name="materials" /></Field>
        <Field label={tr("Hours on site")} htmlFor="hours"><Input id="hours" name="hours" type="number" step="0.25" min="0.25" max="24" required /></Field>
        <Label className="gap-2 font-normal"><Checkbox name="followUp" /> {tr("A follow-up visit is needed")}</Label>
        <Button type="submit" className="w-full">{tr("Submit report and complete job")}</Button>
      </form>
    </Panel>
  );
}

export function JobView({ id }: { id: string }) {
  return (
    <RoleGate roles={["technician"]}>
      {(db, user) => {
        const order = db.workOrders.find((o) => o.id === id && o.technicianId === user.technicianId);
        const context = order && requestContext(db, order.requestId);
        if (!order || !context) return <Missing what="Job" backHref="/technician" />;
        const { request, customer, service, report } = context;
        return (
          <div className="space-y-4">
            <PageHeader title={request.title} description={<span className="flex flex-wrap items-center gap-2">{order.id} <OrderBadge status={order.status} /></span>} />

            {order.status === "assigned" && (
              <div className="flex gap-2">
                <Button size="lg" className="flex-1" onClick={() => run(() => api.respondToAssignment(id, true, ""), tr("Job accepted."))}>{tr("Accept job")}</Button>
                <FormDialog destructive trigger={<Button size="lg" variant="outline" className="flex-1">{tr("Reject")}</Button>} title={tr("Reject assignment")} description={tr("The job returns to the dispatcher's queue.")} submitLabel={tr("Reject job")} onSubmit={(data) => run(() => api.respondToAssignment(id, false, text(data, "reason")), tr("Assignment rejected."))}>
                  <Field label={tr("Reason")} htmlFor="reason"><Textarea id="reason" name="reason" required /></Field>
                </FormDialog>
              </div>
            )}
            {order.status === "accepted" && <Button size="lg" className="w-full" onClick={() => run(() => api.advanceWorkOrder(id), tr("Marked as en route."))}>{tr("Start travel")}</Button>}
            {order.status === "en_route" && <Button size="lg" className="w-full" onClick={() => run(() => api.advanceWorkOrder(id), tr("Work started."))}>{tr("Arrived, start work")}</Button>}

            <Panel title={tr("Job details")}>
              <p className="mb-4 text-sm">{request.description}</p>
              <Details items={[
                [tr("Service"), service?.name],
                [tr("Visit"), `${formatDate(order.scheduledDate)}, ${tr(TIME_WINDOWS[order.timeWindow])}`],
                [tr("Customer"), customer?.name],
                [tr("Phone"), <a key="t" className="inline-flex items-center gap-1 text-primary underline" href={`tel:${request.contactPhone}`}><Phone className="size-3.5" aria-hidden />{request.contactPhone}</a>],
                [tr("Address"), <span key="a" className="inline-flex items-center gap-1"><MapPin className="size-3.5" aria-hidden />{request.address}, {tr(request.area)}</span>],
              ]} />
            </Panel>

            {order.status === "in_progress" && (
              <>
                <Photos order={order} />
                <ReportForm orderId={id} />
              </>
            )}
            {report && <Panel title={tr("Submitted report")}><ReportBody report={report} order={order} /></Panel>}
            <Panel title={tr("History")}><Timeline events={order.history} /></Panel>
          </div>
        );
      }}
    </RoleGate>
  );
}

"use client";

import { tr } from "@/lib/i18n";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Details, EmptyState, Field, Missing, OrderBadge, PageHeader, Panel, Pill, RecordList, RequestBadge, Timeline } from "@/components/common";
import { FormDialog, text } from "@/components/prompt-dialog";
import { RoleGate } from "@/components/role-gate";
import { run } from "@/components/store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";
import { REQUEST_STATUS, TIME_WINDOWS, WORK_ORDER_STATUS, type Tone } from "@/lib/constants";
import { formatDate, formatDateTime, todayIso } from "@/lib/format";
import { api } from "@/lib/mock-api";
import { requestContext } from "@/lib/selectors";
import type { Database, ServiceReport, ServiceRequest, Technician, WorkOrder } from "@/types";

const staff = ["owner", "dispatcher"] as const;

function StatusFilter({ value, onChange, options }: { value: string; onChange: (v: string) => void; options: Record<string, { label: string; tone: Tone }> }) {
  return (
    <NativeSelect aria-label={tr("Filter by status")} value={value} onChange={(e) => onChange(e.target.value)} className="mb-4 bg-card">
      <NativeSelectOption value="">{tr("All statuses")}</NativeSelectOption>
      {Object.entries(options).map(([key, { label }]) => <NativeSelectOption key={key} value={key}>{tr(label)}</NativeSelectOption>)}
    </NativeSelect>
  );
}

export function requestRows(db: Database, requests: ServiceRequest[]) {
  return requests.map((r) => ({
    id: r.id,
    href: `/provider/requests/${r.id}`,
    title: r.title,
    meta: `${r.id} · ${db.users.find((u) => u.id === r.customerId)?.name} · ${tr(r.area)} · ${formatDate(r.preferredDate)}`,
    badge: (
      <span className="flex gap-1.5">
        {r.urgency === "urgent" && <Pill tone="danger">{tr("Urgent")}</Pill>}
        <RequestBadge status={r.status} />
      </span>
    ),
  }));
}

export function orderRows(db: Database, orders: WorkOrder[], basePath = "/provider/work-orders") {
  return orders.map((o) => ({
    id: o.id,
    href: `${basePath}/${o.id}`,
    title: db.requests.find((r) => r.id === o.requestId)?.title,
    meta: `${o.id} · ${formatDate(o.scheduledDate)} · ${db.technicians.find((t) => t.id === o.technicianId)?.name ?? tr("No technician")}`,
    badge: <OrderBadge status={o.status} />,
  }));
}

export function RequestListView() {
  const [status, setStatus] = useState("");
  return (
    <RoleGate roles={[...staff]}>
      {(db, user) => {
        const list = db.requests
          .filter((r) => r.providerId === user.providerId && (!status || r.status === status))
          .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
        return (
          <>
            <PageHeader title={tr("Customer requests")} description={tr("Accept a request to create its work order.")} />
            <StatusFilter value={status} onChange={setStatus} options={REQUEST_STATUS} />
            <RecordList rows={requestRows(db, list)} empty={<EmptyState title={tr("No requests")} hint={tr("New customer requests appear here.")} />} />
          </>
        );
      }}
    </RoleGate>
  );
}

export function ProviderRequestView({ id }: { id: string }) {
  const router = useRouter();

  async function accept() {
    let orderId = "";
    const ok = await run(async () => { orderId = await api.acceptRequest(id); }, tr("Request accepted. Work order created."));
    if (ok) router.push(`/provider/work-orders/${orderId}`);
  }

  return (
    <RoleGate roles={[...staff]}>
      {(db, user) => {
        const context = requestContext(db, id);
        if (!context || context.request.providerId !== user.providerId) return <Missing what="Request" backHref="/provider/requests" />;
        const { request, order, service, customer } = context;
        return (
          <>
            <PageHeader
              title={request.title}
              description={<span className="flex flex-wrap items-center gap-2">{request.id} <RequestBadge status={request.status} /></span>}
              actions={request.status === "new" ? (
                <>
                  <FormDialog destructive trigger={<Button variant="outline">{tr("Decline")}</Button>} title={tr("Decline request")} description={tr("The customer will see your reason.")} submitLabel={tr("Decline request")} onSubmit={(data) => run(() => api.declineRequest(id, text(data, "reason")), tr("Request declined."))}>
                    <Field label={tr("Reason")} htmlFor="reason"><Textarea id="reason" name="reason" required /></Field>
                  </FormDialog>
                  <Button onClick={accept}>{tr("Accept request")}</Button>
                </>
              ) : order && <Button asChild><Link href={`/provider/work-orders/${order.id}`}>{tr("Open work order")}</Link></Button>}
            />
            <Panel title={tr("Details")}>
              <p className="mb-4 text-sm">{request.description}</p>
              <Details items={[
                [tr("Customer"), customer?.name],
                [tr("Phone"), request.contactPhone],
                [tr("Address"), `${request.address}, ${tr(request.area)}`],
                [tr("Service"), service?.name],
                [tr("Preferred visit"), `${formatDate(request.preferredDate)}, ${tr(TIME_WINDOWS[request.timeWindow])}`],
                [tr("Received"), formatDateTime(request.createdAt)],
              ]} />
              {request.declineReason && <p className="mt-4 text-sm text-destructive">{tr("Declined: {reason}", { reason: request.declineReason })}</p>}
            </Panel>
          </>
        );
      }}
    </RoleGate>
  );
}

export function WorkOrderListView() {
  const [status, setStatus] = useState("");
  return (
    <RoleGate roles={[...staff]}>
      {(db, user) => {
        const list = db.workOrders
          .filter((o) => o.providerId === user.providerId && (!status || o.status === status))
          .sort((a, b) => b.scheduledDate.localeCompare(a.scheduledDate));
        return (
          <>
            <PageHeader title={tr("Work orders")} />
            <StatusFilter value={status} onChange={setStatus} options={WORK_ORDER_STATUS} />
            <RecordList rows={orderRows(db, list)} empty={<EmptyState title={tr("No work orders")} hint={tr("Accept a customer request to create one.")} />} />
          </>
        );
      }}
    </RoleGate>
  );
}

function AssignDialog({ order, technicians }: { order: WorkOrder; technicians: Technician[] }) {
  return (
    <FormDialog
      trigger={<Button>{tr(order.technicianId ? "Reassign" : "Assign technician")}</Button>}
      title={tr("Assign technician")}
      description={tr("The technician must accept before the visit is scheduled.")}
      submitLabel={tr("Assign")}
      onSubmit={(data) => run(() => api.assignTechnician(order.id, text(data, "technicianId"), text(data, "date")), tr("Technician assigned."))}
    >
      <Field label={tr("Technician")} htmlFor="technicianId">
        <NativeSelect id="technicianId" name="technicianId" className="w-full" required defaultValue={order.technicianId ?? ""}>
          <NativeSelectOption value="" disabled>{tr("Select a technician")}</NativeSelectOption>
          {technicians.map((t) => <NativeSelectOption key={t.id} value={t.id}>{t.name} — {t.title}</NativeSelectOption>)}
        </NativeSelect>
      </Field>
      <Field label={tr("Visit date")} htmlFor="date">
        <Input id="date" name="date" type="date" required min={todayIso()} defaultValue={order.scheduledDate < todayIso() ? todayIso() : order.scheduledDate} />
      </Field>
    </FormDialog>
  );
}

export function ReportBody({ report, order }: { report: ServiceReport; order: WorkOrder }) {
  return (
    <div className="space-y-4">
      <p className="text-sm">{report.summary}</p>
      <Details items={[
        [tr("Materials"), report.materials],
        [tr("Hours on site"), report.hoursWorked],
        [tr("Follow-up"), tr(report.followUpNeeded ? "Needed" : "Not needed")],
        [tr("Submitted"), formatDateTime(report.submittedAt)],
      ]} />
      <PhotoStrip order={order} />
    </div>
  );
}

export function PhotoStrip({ order, onRemove }: { order: WorkOrder; onRemove?: (photoId: string) => void }) {
  if (order.photos.length === 0) return null;
  return (
    <ul className="flex flex-wrap gap-3">
      {order.photos.map((photo) => (
        <li key={photo.id} className="w-32">
          {/* Local data URLs: next/image adds nothing here. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={photo.dataUrl} alt={photo.name} className="h-24 w-32 rounded-sm border object-cover" />
          <p className="mt-1 truncate text-xs text-muted-foreground">{photo.name}</p>
          {onRemove && <Button size="xs" variant="ghost" onClick={() => onRemove(photo.id)}>{tr("Remove")}</Button>}
        </li>
      ))}
    </ul>
  );
}

export function ProviderWorkOrderView({ id }: { id: string }) {
  return (
    <RoleGate roles={[...staff]}>
      {(db, user) => {
        const order = db.workOrders.find((o) => o.id === id && o.providerId === user.providerId);
        const context = order && requestContext(db, order.requestId);
        if (!order || !context) return <Missing what="Work order" backHref="/provider/work-orders" />;
        const { request, customer, technician, report } = context;
        const assignable = ["unassigned", "assigned", "accepted"].includes(order.status);
        return (
          <>
            <PageHeader
              title={request.title}
              description={<span className="flex flex-wrap items-center gap-2">{order.id} <OrderBadge status={order.status} /></span>}
              actions={assignable && <AssignDialog order={order} technicians={db.technicians.filter((t) => t.providerId === order.providerId && t.active)} />}
            />
            <div className="grid gap-4 lg:grid-cols-[1fr_20rem]">
              <div className="space-y-4">
                <Panel title={tr("Job")}>
                  <Details items={[
                    [tr("Request"), <Link key="r" className="text-primary underline" href={`/provider/requests/${request.id}`}>{request.id}</Link>],
                    [tr("Technician"), technician?.name ?? tr("Not assigned")],
                    [tr("Visit"), `${formatDate(order.scheduledDate)}, ${tr(TIME_WINDOWS[order.timeWindow])}`],
                    [tr("Customer"), `${customer?.name} · ${request.contactPhone}`],
                    [tr("Address"), `${request.address}, ${tr(request.area)}`],
                  ]} />
                </Panel>
                <Panel title={tr("Service report")}>
                  {report ? <ReportBody report={report} order={order} /> : <p className="text-sm text-muted-foreground">{tr("The technician submits it to complete the job.")}</p>}
                </Panel>
              </div>
              <Panel title={tr("History")} className="h-fit"><Timeline events={order.history} /></Panel>
            </div>
          </>
        );
      }}
    </RoleGate>
  );
}

export function ReportListView() {
  return (
    <RoleGate roles={[...staff]}>
      {(db, user) => {
        const items = db.reports
          .map((report) => ({ report, order: db.workOrders.find((o) => o.id === report.workOrderId)! }))
          .filter((item) => item.order.providerId === user.providerId)
          .reverse();
        return (
          <>
            <PageHeader title={tr("Service reports")} />
            {items.length === 0 && <EmptyState title={tr("No reports yet")} hint={tr("Reports appear when technicians complete jobs.")} />}
            <div className="space-y-4">
              {items.map(({ report, order }) => (
                <Panel
                  key={report.id}
                  title={`${report.id} · ${db.technicians.find((t) => t.id === report.technicianId)?.name}`}
                  action={<Link className="text-sm text-primary underline" href={`/provider/work-orders/${order.id}`}>{order.id}</Link>}
                >
                  <ReportBody report={report} order={order} />
                </Panel>
              ))}
            </div>
          </>
        );
      }}
    </RoleGate>
  );
}

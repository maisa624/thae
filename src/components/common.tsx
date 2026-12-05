import { tr } from "@/lib/i18n";
import { ChevronRight, Inbox, Star, type LucideIcon } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { Label } from "@/components/ui/label";
import { REQUEST_STATUS, VERIFICATION_STATUS, WORK_ORDER_STATUS, type Tone } from "@/lib/constants";
import { formatDateTime } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { RequestStatus, VerificationStatus, WorkOrderEvent, WorkOrderStatus } from "@/types";

const tones: Record<Tone, string> = {
  neutral: "bg-slate-100 text-slate-700 border-slate-200",
  info: "bg-sky-50 text-sky-800 border-sky-200",
  warning: "bg-amber-50 text-amber-800 border-amber-200",
  success: "bg-emerald-50 text-emerald-800 border-emerald-200",
  danger: "bg-red-50 text-red-800 border-red-200",
};

export function Pill({ tone = "neutral", children }: { tone?: Tone; children: ReactNode }) {
  return (
    <span className={cn("inline-flex w-fit items-center gap-1 rounded-sm border px-1.5 py-0.5 text-xs font-medium whitespace-nowrap", tones[tone])}>
      {children}
    </span>
  );
}

export const RequestBadge = ({ status }: { status: RequestStatus }) => <Pill {...REQUEST_STATUS[status]}>{tr(REQUEST_STATUS[status].label)}</Pill>;
export const OrderBadge = ({ status }: { status: WorkOrderStatus }) => <Pill {...WORK_ORDER_STATUS[status]}>{tr(WORK_ORDER_STATUS[status].label)}</Pill>;
export const VerificationBadge = ({ status }: { status: VerificationStatus }) => <Pill {...VERIFICATION_STATUS[status]}>{tr(VERIFICATION_STATUS[status].label)}</Pill>;

export function PageHeader({ title, description, actions }: { title: string; description?: ReactNode; actions?: ReactNode }) {
  return (
    <header className="mb-6 flex flex-wrap items-start justify-between gap-3">
      <div className="min-w-0">
        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
        {description && <div className="mt-1 text-sm text-muted-foreground">{description}</div>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </header>
  );
}

export function Panel({ title, action, children, className }: { title?: string; action?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={cn("rounded-md border bg-card", className)}>
      {title && (
        <div className="flex items-center justify-between gap-3 border-b px-4 py-3">
          <h2 className="text-sm font-semibold">{title}</h2>
          {action}
        </div>
      )}
      <div className="p-4">{children}</div>
    </section>
  );
}

export function EmptyState({ title, hint, action, icon: Icon = Inbox }: { title: string; hint?: string; action?: ReactNode; icon?: LucideIcon }) {
  return (
    <div className="flex flex-col items-center gap-2 px-4 py-10 text-center">
      <Icon className="size-6 text-muted-foreground" aria-hidden />
      <p className="font-medium">{title}</p>
      {hint && <p className="max-w-sm text-sm text-muted-foreground">{hint}</p>}
      {action}
    </div>
  );
}

export function StatGrid({ stats }: { stats: { label: string; value: ReactNode; href?: string }[] }) {
  return (
    <dl className="mb-6 grid grid-cols-2 gap-px overflow-hidden rounded-md border bg-border lg:grid-cols-4">
      {stats.map((stat) => (
        <div key={stat.label} className="relative bg-card p-4 has-[a]:hover:bg-accent">
          <dt className="text-sm text-muted-foreground">{stat.label}</dt>
          <dd className="mt-1 text-2xl font-semibold tabular-nums">
            {stat.href ? (
              <Link href={stat.href} className="after:absolute after:inset-0">{stat.value}</Link>
            ) : stat.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}

export interface Row {
  id: string;
  href: string;
  title: ReactNode;
  meta: ReactNode;
  badge?: ReactNode;
}

export function RecordList({ rows, empty }: { rows: Row[]; empty: ReactNode }) {
  if (rows.length === 0) return <div className="rounded-md border bg-card">{empty}</div>;
  return (
    <ul className="divide-y rounded-md border bg-card">
      {rows.map((row) => (
        <li key={row.id}>
          <Link href={row.href} className="flex items-center gap-3 px-4 py-3 hover:bg-accent">
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium">{row.title}</p>
              <p className="text-sm text-muted-foreground">{row.meta}</p>
              {row.badge && <div className="mt-1.5 sm:hidden">{row.badge}</div>}
            </div>
            {row.badge && <div className="hidden sm:block">{row.badge}</div>}
            <ChevronRight className="size-4 shrink-0 text-muted-foreground" aria-hidden />
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function Details({ items }: { items: [string, ReactNode][] }) {
  return (
    <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
      {items.map(([label, value]) => (
        <div key={label}>
          <dt className="text-xs text-muted-foreground">{label}</dt>
          <dd className="text-sm break-words">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function Field({ label, htmlFor, hint, children }: { label: string; htmlFor: string; hint?: string; children: ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={htmlFor}>{label}</Label>
      {children}
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

export function Rating({ value, count }: { value: number | null; count?: number }) {
  if (value === null) return <span className="text-sm text-muted-foreground">{tr("No reviews yet")}</span>;
  return (
    <span className="inline-flex items-center gap-1 text-sm">
      <Star className="size-4 fill-amber-500 text-amber-500" aria-hidden />
      <span className="font-medium">{value.toFixed(1)}</span>
      <span className="sr-only">{tr("out of 5")}</span>
      {count !== undefined && <span className="text-muted-foreground">{tr(count === 1 ? "({count} review)" : "({count} reviews)", { count })}</span>}
    </span>
  );
}

export function Timeline({ events }: { events: WorkOrderEvent[] }) {
  return (
    <ol className="space-y-3 border-l pl-4">
      {[...events].reverse().map((event, index) => (
        <li key={`${event.at}-${index}`} className="relative text-sm">
          <span className={cn("absolute top-1.5 -left-[21px] size-2.5 rounded-full border-2 border-card", index === 0 ? "bg-primary" : "bg-border")} aria-hidden />
          <p className="font-medium">{tr(WORK_ORDER_STATUS[event.status].label)}</p>
          <p className="text-muted-foreground">{formatDateTime(event.at)} · {event.actorName}</p>
          {event.note && <p>{event.note}</p>}
        </li>
      ))}
    </ol>
  );
}

export function Missing({ what, backHref }: { what: string; backHref: string }) {
  return (
    <EmptyState
      title={tr("{what} not found", { what: tr(what) })}
      hint={tr("It may belong to another account, or the demo data was reset.")}
      action={<Link href={backHref} className="text-sm font-medium text-primary underline">{tr("Go back")}</Link>}
    />
  );
}

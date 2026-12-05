"use client";

import { tr } from "@/lib/i18n";
import {
  BarChart3, Building2, ClipboardList, FileText, Inbox, Menu, ShieldCheck, Users, Wrench, type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import { AccountMenu } from "@/components/account-menu";
import { useStore } from "@/components/store";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { BRAND } from "@/lib/constants";
import { cn } from "@/lib/utils";

function Logo({ suffix }: { suffix?: string }) {
  return (
    <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight">
      <span className="grid size-7 place-items-center rounded-sm bg-primary text-primary-foreground">
        <Wrench className="size-4" aria-hidden />
      </span>
      {BRAND}
      {suffix && <span className="font-normal opacity-70">{suffix}</span>}
    </Link>
  );
}

function PrototypeNotice() {
  return (
    <p className="border-b bg-amber-50 px-4 py-1.5 text-center text-xs text-amber-900">
      {tr("Interactive prototype with fictional data. Nothing is sent to a real provider; changes stay in this browser.")}
    </p>
  );
}

export function MarketShell({ children }: { children: ReactNode }) {
  const user = useStore()?.user;
  return (
    <>
      <PrototypeNotice />
      <header className="border-b bg-card">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
          <Logo />
          <nav className="order-last flex w-full gap-5 text-sm sm:order-none sm:w-auto" aria-label={tr("Main")}>
            <Link href="/providers" className="hover:text-primary">{tr("Find providers")}</Link>
            {(!user || user.role === "customer") && <Link href="/account" className="hover:text-primary">{tr("My requests")}</Link>}
          </nav>
          <div className="ml-auto"><AccountMenu /></div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">{children}</main>
      <footer className="border-t py-6 text-center text-sm text-muted-foreground">{tr("{brand} prototype · All businesses and people shown are fictional", { brand: BRAND })}</footer>
    </>
  );
}

interface NavItem { href: string; label: string; icon: LucideIcon }

const providerNav: NavItem[] = [
  { href: "/provider", label: "Dashboard", icon: BarChart3 },
  { href: "/provider/requests", label: "Customer requests", icon: Inbox },
  { href: "/provider/work-orders", label: "Work orders", icon: ClipboardList },
  { href: "/provider/technicians", label: "Technicians", icon: Users },
  { href: "/provider/services", label: "Services", icon: Wrench },
  { href: "/provider/reports", label: "Service reports", icon: FileText },
  { href: "/provider/profile", label: "Company profile", icon: Building2 },
];

const adminNav: NavItem[] = [
  { href: "/admin", label: "Overview", icon: BarChart3 },
  { href: "/admin/providers", label: "Provider verification", icon: ShieldCheck },
];

function SideNav({ items, onNavigate }: { items: NavItem[]; onNavigate?: () => void }) {
  const pathname = usePathname();
  const root = items[0].href;
  return (
    <nav className="space-y-0.5" aria-label={tr("Workspace")}>
      {items.map(({ href, label, icon: Icon }) => {
        const active = href === root ? pathname === href : pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            className={cn("flex items-center gap-2.5 rounded-sm px-2.5 py-2 text-sm hover:bg-sidebar-accent", active && "bg-sidebar-accent font-medium text-sidebar-accent-foreground")}
          >
            <Icon className="size-4" aria-hidden /> {tr(label)}
          </Link>
        );
      })}
    </nav>
  );
}

export function WorkspaceShell({ area, children }: { area: "provider" | "admin"; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const snapshot = useStore();
  const items = area === "provider" ? providerNav : adminNav;
  const providerName = snapshot?.db.providers.find((p) => p.id === snapshot.user?.providerId)?.name;
  const context = area === "admin" ? tr("Platform administration") : (providerName ?? tr("Provider workspace"));

  return (
    <>
      <PrototypeNotice />
      <div className="flex flex-1">
        <aside className="hidden w-60 shrink-0 flex-col gap-6 bg-sidebar p-4 text-sidebar-foreground lg:flex">
          <Logo />
          <SideNav items={items} />
        </aside>
        <div className="flex min-w-0 flex-1 flex-col bg-muted/40">
          <header className="flex items-center gap-3 border-b bg-card px-4 py-3">
            <Sheet open={open} onOpenChange={setOpen}>
              <SheetTrigger asChild>
                <Button variant="outline" size="icon" className="lg:hidden" aria-label={tr("Open menu")}><Menu /></Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-64 gap-6 bg-sidebar p-4 text-sidebar-foreground">
                <SheetTitle className="text-sidebar-foreground">{BRAND}</SheetTitle>
                <SheetDescription className="sr-only">{tr("Workspace navigation")}</SheetDescription>
                <SideNav items={items} onNavigate={() => setOpen(false)} />
              </SheetContent>
            </Sheet>
            <p className="min-w-0 flex-1 truncate text-sm font-medium">{context}</p>
            <AccountMenu />
          </header>
          <main className="mx-auto w-full max-w-5xl flex-1 p-4 sm:p-6">{children}</main>
        </div>
      </div>
    </>
  );
}

export function TechnicianShell({ children }: { children: ReactNode }) {
  return (
    <>
      <PrototypeNotice />
      <header className="bg-sidebar text-sidebar-foreground">
        <div className="mx-auto flex max-w-2xl items-center justify-between gap-3 px-4 py-3">
          <Logo suffix={tr("Field")} />
          <AccountMenu />
        </div>
      </header>
      <main className="mx-auto w-full max-w-2xl flex-1 p-4">
        <Link href="/technician" className="mb-4 inline-block text-sm font-medium text-primary">{tr("My jobs")}</Link>
        {children}
      </main>
    </>
  );
}

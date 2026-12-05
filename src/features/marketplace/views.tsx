"use client";

import { tr } from "@/lib/i18n";
import { AirVent, Cctv, Clock, MapPin, Search, SearchX, ShieldCheck, Sparkles, Droplets, WashingMachine, Zap, Wrench, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { EmptyState, Missing, Panel, Pill, Rating } from "@/components/common";
import { StoreGate } from "@/components/store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { AREAS } from "@/lib/constants";
import { formatDate, formatMoney } from "@/lib/format";
import { emptyFilters, providerRating, searchProviders, startingPrice, type ProviderFilters } from "@/lib/selectors";
import type { Database, Provider } from "@/types";

const categoryIcons: Record<string, LucideIcon> = {
  "cat-hvac": AirVent, "cat-electrical": Zap, "cat-plumbing": Droplets,
  "cat-cleaning": Sparkles, "cat-appliance": WashingMachine, "cat-security": Cctv,
};

function ProviderCard({ db, provider }: { db: Database; provider: Provider }) {
  const rating = providerRating(db, provider.id);
  const price = startingPrice(db, provider.id);
  return (
    <li className="relative flex flex-col gap-3 rounded-md border bg-card p-4 transition-colors hover:border-primary">
      <div>
        <h3 className="font-semibold">
          <Link href={`/providers/${provider.id}`} className="after:absolute after:inset-0">{provider.name}</Link>
        </h3>
        <p className="mt-1 text-sm text-muted-foreground">{provider.tagline}</p>
      </div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
        <Rating value={rating.average} count={rating.count} />
        <span className="inline-flex items-center gap-1"><MapPin className="size-4" aria-hidden />{tr(provider.area)}</span>
        <span className="inline-flex items-center gap-1"><Clock className="size-4" aria-hidden />{tr("Usually replies within {hours} h", { hours: provider.responseHours })}</span>
      </div>
      <div className="mt-auto flex items-center justify-between gap-2 border-t pt-3 text-sm">
        <Pill>{tr(provider.kind === "company" ? "Company" : "Independent technician")}</Pill>
        {price !== null && <span>{tr("From")} <strong>{formatMoney(price)}</strong></span>}
      </div>
    </li>
  );
}

export function HomeView() {
  return (
    <StoreGate>
      {({ db }) => (
        <div className="space-y-14">
          <section className="max-w-2xl pt-4">
            <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{tr("Book a technician you can follow from request to report")}</h1>
            <p className="mt-3 text-muted-foreground">{tr("Compare verified local service providers, send a request and see each step of the visit.")}</p>
            <form action="/providers" className="mt-6 flex gap-2">
              <Input name="q" aria-label={tr("Search services or providers")} placeholder={tr("Try “drain” or “air conditioning”")} className="h-11 bg-card" />
              <Button type="submit" className="h-11 px-4"><Search aria-hidden /> {tr("Search")}</Button>
            </form>
          </section>

          <section aria-labelledby="categories">
            <h2 id="categories" className="mb-4 text-lg font-semibold">{tr("Service categories")}</h2>
            <ul className="grid gap-px overflow-hidden rounded-md border bg-border sm:grid-cols-2 lg:grid-cols-3">
              {db.categories.map((category) => {
                const Icon = categoryIcons[category.id] ?? Wrench;
                const count = searchProviders(db, { ...emptyFilters, categoryId: category.id }).length;
                return (
                  <li key={category.id} className="bg-card">
                    <Link href={`/providers?category=${category.id}`} className="flex h-full gap-3 p-4 hover:bg-accent">
                      <Icon className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden />
                      <span>
                        <span className="block font-medium">{tr(category.name)}</span>
                        <span className="block text-sm text-muted-foreground">{tr(category.description)}</span>
                        <span className="mt-1 block text-xs text-muted-foreground">{tr(count === 1 ? "{count} provider" : "{count} providers", { count })}</span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>

          <section aria-labelledby="top">
            <div className="mb-4 flex items-center justify-between">
              <h2 id="top" className="text-lg font-semibold">{tr("Highest rated")}</h2>
              <Link href="/providers" className="text-sm font-medium text-primary">{tr("See all providers")}</Link>
            </div>
            <ul className="grid gap-4 md:grid-cols-3">
              {searchProviders(db, emptyFilters).slice(0, 3).map((p) => <ProviderCard key={p.id} db={db} provider={p} />)}
            </ul>
          </section>

          <section className="grid gap-6 border-t pt-8 sm:grid-cols-3">
            {[
              ["1. Send a request", "Describe the problem, choose a date and a time window."],
              ["2. Provider assigns a technician", "The provider reviews your request and schedules the visit."],
              ["3. Read the report and review", "Each completed job has a written report. Then you can rate it."],
            ].map(([title, body]) => (
              <div key={title}>
                <h3 className="font-medium">{tr(title)}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{tr(body)}</p>
              </div>
            ))}
          </section>
        </div>
      )}
    </StoreGate>
  );
}

const filterKeys: Record<keyof ProviderFilters, string> = { query: "q", categoryId: "category", area: "area", kind: "type", sort: "sort" };

export function DirectoryView() {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  // Filters live in the URL, so results can be shared and survive back navigation.
  const filters = Object.fromEntries(
    Object.entries(filterKeys).map(([key, param]) => [key, params.get(param) ?? emptyFilters[key as keyof ProviderFilters]]),
  ) as unknown as ProviderFilters;

  function setFilter(key: keyof ProviderFilters, value: string) {
    const next = new URLSearchParams(params);
    if (value && value !== emptyFilters[key]) next.set(filterKeys[key], value);
    else next.delete(filterKeys[key]);
    router.replace(`${pathname}?${next}`, { scroll: false });
  }

  return (
    <StoreGate>
      {({ db }) => {
        const results = searchProviders(db, filters);
        const select = (key: keyof ProviderFilters, label: string, options: [string, string][]) => (
          <NativeSelect aria-label={label} value={filters[key]} onChange={(e) => setFilter(key, e.target.value)} className="w-full bg-card">
            {options.map(([value, name]) => <NativeSelectOption key={value} value={value}>{name}</NativeSelectOption>)}
          </NativeSelect>
        );
        return (
          <>
            <h1 className="text-2xl font-semibold tracking-tight">{tr("Find providers")}</h1>
            <p className="mt-1 mb-5 text-sm text-muted-foreground">{tr("Only providers verified by the platform are listed.")}</p>
            <div className="mb-5 grid gap-2 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr_1fr]">
              <Input type="search" aria-label={tr("Search")} placeholder={tr("Search services or providers")} className="bg-card sm:col-span-2 lg:col-span-1" value={filters.query} onChange={(e) => setFilter("query", e.target.value)} />
              {select("categoryId", tr("Category"), [["", tr("All categories")], ...db.categories.map((c): [string, string] => [c.id, tr(c.name)])])}
              {select("area", tr("Area"), [["", tr("All areas")], ...AREAS.map((a): [string, string] => [a, tr(a)])])}
              {select("kind", tr("Provider type"), [["", tr("All types")], ["company", tr("Companies")], ["independent", tr("Independents")]])}
              {select("sort", tr("Sort by"), [["rating", tr("Highest rated")], ["price", tr("Lowest price")], ["response", tr("Fastest reply")]])}
            </div>
            <p className="mb-3 text-sm text-muted-foreground" aria-live="polite">{tr(results.length === 1 ? "{count} provider" : "{count} providers", { count: results.length })}</p>
            {results.length ? (
              <ul className="grid gap-4 md:grid-cols-2">
                {results.map((p) => <ProviderCard key={p.id} db={db} provider={p} />)}
              </ul>
            ) : (
              <EmptyState icon={SearchX} title={tr("No providers match")} hint={tr("Try a different word or remove a filter.")} action={<Button variant="outline" onClick={() => router.replace(pathname)}>{tr("Clear filters")}</Button>} />
            )}
          </>
        );
      }}
    </StoreGate>
  );
}

export function ProviderDetailView({ id }: { id: string }) {
  return (
    <StoreGate>
      {({ db }) => {
        const provider = db.providers.find((p) => p.id === id && p.verification === "verified");
        if (!provider) return <Missing what="Provider" backHref="/providers" />;
        const rating = providerRating(db, id);
        const company = db.companies.find((c) => c.id === provider.companyId);
        const services = db.services.filter((s) => s.providerId === id && s.active);
        const reviews = db.reviews.filter((r) => r.providerId === id).reverse();
        return (
          <>
            <Link href="/providers" className="text-sm text-primary">{tr("All providers")}</Link>
            <div className="mt-3 grid gap-6 lg:grid-cols-[1fr_18rem]">
              <div className="space-y-6">
                <header>
                  <h1 className="text-2xl font-semibold tracking-tight">{provider.name}</h1>
                  <p className="mt-1 text-muted-foreground">{provider.tagline}</p>
                  <div className="mt-3 flex flex-wrap items-center gap-3">
                    <Pill tone="success"><ShieldCheck className="size-3" aria-hidden /> {tr("Verified (demo)")}</Pill>
                    <Rating value={rating.average} count={rating.count} />
                  </div>
                </header>
                <p className="max-w-prose">{provider.description}</p>
                <Panel title={tr("Services")}>
                  {services.length ? (
                    <ul className="divide-y">
                      {services.map((s) => (
                        <li key={s.id} className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                          <div className="min-w-0 flex-1 basis-56">
                            <p className="font-medium">{s.name}</p>
                            <p className="text-sm text-muted-foreground">{s.description}</p>
                          </div>
                          <span className="text-sm">{tr("From")} {formatMoney(s.priceFrom)}</span>
                          <Button asChild size="sm" variant="outline"><Link href={`/providers/${id}/request?service=${s.id}`}>{tr("Request")}</Link></Button>
                        </li>
                      ))}
                    </ul>
                  ) : <EmptyState title={tr("No services listed")} />}
                </Panel>
                <Panel title={tr("Reviews")}>
                  {reviews.length ? (
                    <ul className="space-y-4">
                      {reviews.map((r) => (
                        <li key={r.id}>
                          <div className="flex flex-wrap items-center gap-2 text-sm">
                            <Rating value={r.rating} />
                            <span className="text-muted-foreground">{db.users.find((u) => u.id === r.customerId)?.name} · {formatDate(r.createdAt)}</span>
                          </div>
                          <p className="mt-1 text-sm">{r.comment}</p>
                        </li>
                      ))}
                    </ul>
                  ) : <EmptyState title={tr("No reviews yet")} hint={tr("Reviews come from completed requests.")} />}
                </Panel>
              </div>
              <aside className="h-fit space-y-3 rounded-md border bg-card p-4 text-sm">
                {services.length > 0 && <Button asChild className="w-full"><Link href={`/providers/${id}/request`}>{tr("Request service")}</Link></Button>}
                <p><strong>{tr("Covers:")}</strong> {provider.serviceAreas.map((a) => tr(a)).join(", ")}</p>
                <p><strong>{tr("Working since:")}</strong> {provider.foundedYear}</p>
                {company && <p><strong>{tr("Registered as:")}</strong> {company.legalName} · {tr("{count} staff", { count: company.employees })}</p>}
                <p><strong>{tr("Phone:")}</strong> {provider.phone}</p>
                <p className="break-words"><strong>{tr("Email:")}</strong> {provider.email}</p>
              </aside>
            </div>
          </>
        );
      }}
    </StoreGate>
  );
}

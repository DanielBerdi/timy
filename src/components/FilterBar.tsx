"use client";
import { useMemo } from "react";
import MultiSelect from "@/components/MultiSelect";
import { useCustomers, useProjects } from "@/lib/client";
import { useFilters } from "@/lib/filters";
import { formatDuration } from "@/lib/time";

export type Chip = { id: number; name: string; color: string; minutes?: number };

/**
 * Customer + project filters (multi-select) and the customer legend, shared by Calendar,
 * Timesheet and Reports. Selections are remembered and apply on every page.
 */
export default function FilterBar({ legend }: { legend?: Chip[] }) {
  const f = useFilters();
  const { data: customers } = useCustomers();
  const { data: projects } = useProjects();

  const customerOptions = useMemo(
    () => (customers ?? []).filter((c) => !c.archived || f.customers.includes(c.id)).map((c) => ({ id: c.id, label: c.name, color: c.color })),
    [customers, f.customers],
  );
  const projectOptions = useMemo(() => {
    const allowed = f.customers.length ? new Set(f.customers) : null;
    return (projects ?? [])
      .filter((p) => (!p.archived || f.projects.includes(p.id)) && (!allowed || allowed.has(p.customer_id)))
      .map((p) => ({ id: p.id, label: `${p.favorite ? "★ " : ""}${p.name}`, group: p.customer_name }));
  }, [projects, f.customers, f.projects]);

  const projectsOf = (cid: number) => (projects ?? []).filter((p) => p.customer_id === cid).map((p) => p.id);
  const filtered = f.customers.length > 0 || f.projects.length > 0;
  const active = (id: number) => f.customers.length === 0 || f.customers.includes(id);

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-2">
        <MultiSelect label="Customers" allLabel="All" options={customerOptions} selected={f.customers}
          onChange={(ids) => f.setSelection(ids, ids.length ? f.projects.filter((p) => ids.some((c) => projectsOf(c).includes(p))) : f.projects)} />
        <MultiSelect label="Projects" allLabel="All" options={projectOptions} selected={f.projects} onChange={(ids) => f.setSelection(f.customers, ids)} />
        {filtered && <button className="text-sm text-indigo-600 underline" onClick={f.clearFilters}>Clear filters</button>}
      </div>
      {legend && legend.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 text-sm" aria-label="Customer legend">
          <span className="text-xs text-slate-500">Customers (click to filter):</span>
          {legend.map((c) => (
            <button key={c.id} onClick={() => f.toggleCustomer(c.id, projectsOf)} aria-pressed={active(c.id)}
              className={`inline-flex items-center gap-2 rounded-full border border-slate-300 bg-white px-3 py-1 hover:bg-slate-100 ${active(c.id) ? "" : "line-through opacity-40"}`}>
              <span className="h-3 w-3 rounded-full" style={{ background: c.color }} />
              <span className="font-medium">{c.name}</span>
              {c.minutes !== undefined && <span className="text-xs text-slate-500">{formatDuration(c.minutes)} h</span>}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

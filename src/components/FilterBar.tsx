"use client";
import { useProjects } from "@/lib/client";
import { useFilters } from "@/lib/filters";
import { formatDuration } from "@/lib/time";

export type Chip = { id: number; name: string; color: string; minutes?: number };

/** Customer legend under the page title: colors, hours in view, and click-to-filter. (The dropdowns live in the header.) */
export default function FilterBar({ legend }: { legend?: Chip[] }) {
  const f = useFilters();
  const { data: projects } = useProjects();
  const projectsOf = (cid: number) => (projects ?? []).filter((p) => p.customer_id === cid).map((p) => p.id);
  const active = (id: number) => f.customers.length === 0 || f.customers.includes(id);
  if (!legend || legend.length === 0) return null;
  return (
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
  );
}

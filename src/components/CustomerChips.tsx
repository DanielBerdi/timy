"use client";
import { formatDuration } from "@/lib/time";

export type Chip = { id: number; name: string; color: string; minutes?: number };

/** Customer legend + filter: click a customer to hide / show it everywhere (shared across pages). */
export default function CustomerChips({ items, hidden, onToggle, onShowAll }: {
  items: Chip[];
  hidden: number[];
  onToggle: (id: number) => void;
  onShowAll: () => void;
}) {
  // keep hidden customers visible as (struck-through) chips even if they have nothing in view
  if (!items.length && !hidden.length) return null;
  const off = new Set(hidden);
  const hiddenCount = items.filter((c) => off.has(c.id)).length || hidden.length;
  return (
    <div className="flex flex-wrap items-center gap-2 text-sm" aria-label="Customer filter">
      <span className="text-xs text-slate-500">Customers (click to hide / show):</span>
      {items.map((c) => (
        <button key={c.id} onClick={() => onToggle(c.id)} aria-pressed={!off.has(c.id)}
          className={`inline-flex items-center gap-2 rounded-full border border-slate-300 bg-white px-3 py-1 hover:bg-slate-100 ${off.has(c.id) ? "line-through opacity-40" : ""}`}>
          <span className="h-3 w-3 rounded-full" style={{ background: c.color }} />
          <span className="font-medium">{c.name}</span>
          {c.minutes !== undefined && <span className="text-xs text-slate-500">{formatDuration(c.minutes)} h</span>}
        </button>
      ))}
      {hiddenCount > 0 && <button className="text-xs text-indigo-600 underline" onClick={onShowAll}>Show all</button>}
    </div>
  );
}

"use client";
import { useEffect, useRef, useState } from "react";

export type Option = { id: number; label: string; group?: string; color?: string };

/** Dropdown with checkboxes. An empty selection means "all". */
export default function MultiSelect({ label, allLabel, options, selected, onChange, compact }: {
  label: string;
  allLabel: string;
  options: Option[];
  selected: number[];
  onChange: (ids: number[]) => void;
  /** narrower button, for the header */
  compact?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const down = (e: MouseEvent) => { if (box.current && !box.current.contains(e.target as Node)) setOpen(false); };
    const key = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", down);
    document.addEventListener("keydown", key);
    return () => { document.removeEventListener("mousedown", down); document.removeEventListener("keydown", key); };
  }, [open]);

  const sel = new Set(selected);
  const names = options.filter((o) => sel.has(o.id)).map((o) => o.label);
  const summary = selected.length === 0 ? allLabel : names.length <= 2 ? names.join(", ") : `${names.length} selected`;
  const shown = options.filter((o) => !q || o.label.toLowerCase().includes(q.toLowerCase()) || o.group?.toLowerCase().includes(q.toLowerCase()));
  const groups = [...new Set(shown.map((o) => o.group ?? ""))];
  const toggle = (id: number) => onChange(sel.has(id) ? selected.filter((x) => x !== id) : [...selected, id]);

  return (
    <div className="relative" ref={box}>
      <button type="button" className={`btn justify-between gap-2 ${compact ? "min-w-0 max-w-[13rem]" : "min-w-40"} ${selected.length ? "border-indigo-400 bg-indigo-50 text-indigo-700" : ""}`} aria-haspopup="listbox" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <span className="truncate"><span className="text-slate-500">{label}: </span>{summary}</span>
        <span aria-hidden>▾</span>
      </button>
      {open && (
        <div className="absolute left-0 z-40 mt-1 w-72 max-w-[90vw] rounded-lg border border-slate-200 bg-white p-2 shadow-lg" role="listbox" aria-multiselectable>
          {options.length > 8 && <input className="input mb-2" placeholder="Search…" value={q} onChange={(e) => setQ(e.target.value)} autoFocus />}
          <div className="max-h-72 overflow-y-auto">
            {groups.map((g) => (
              <div key={g}>
                {g && <div className="px-2 pb-0.5 pt-2 text-[11px] font-semibold uppercase tracking-wide text-slate-400">{g}</div>}
                {shown.filter((o) => (o.group ?? "") === g).map((o) => (
                  <label key={o.id} className="flex cursor-pointer items-center gap-2 rounded px-2 py-1.5 text-sm hover:bg-slate-100">
                    <input type="checkbox" checked={sel.has(o.id)} onChange={() => toggle(o.id)} />
                    {o.color && <span className="h-3 w-3 shrink-0 rounded-full" style={{ background: o.color }} />}
                    <span className="truncate">{o.label}</span>
                  </label>
                ))}
              </div>
            ))}
            {!shown.length && <p className="p-2 text-sm text-slate-400">Nothing found.</p>}
          </div>
          <div className="mt-2 flex justify-between border-t border-slate-100 pt-2 text-xs">
            <button type="button" className="text-indigo-600 underline disabled:opacity-40" disabled={!selected.length} onClick={() => onChange([])}>Clear (show all)</button>
            <button type="button" className="text-slate-500 underline" onClick={() => setOpen(false)}>Done</button>
          </div>
        </div>
      )}
    </div>
  );
}

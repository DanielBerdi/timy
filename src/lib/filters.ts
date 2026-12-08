"use client";
import { useCallback, useSyncExternalStore } from "react";
import { type RangeState, rangeOf, switchMode, stepRange, type RangeMode } from "./range.ts";
import { today } from "./time.ts";

/** Filters shared by Calendar, Timesheet and Reports: the date range plus selected customers / projects (empty = all). */
export type Filters = RangeState & { customers: number[]; projects: number[] };

const KEY = "timy-filters";

function defaults(): Filters {
  const mobile = typeof window !== "undefined" && window.matchMedia("(max-width: 767px)").matches;
  const t = today();
  return { mode: mobile ? "day" : "week", anchor: t, customFrom: t, customTo: t, customers: [], projects: [] };
}

const ints = (v: unknown): number[] => (Array.isArray(v) ? v.filter((x): x is number => Number.isInteger(x)) : []);

function load(): Filters {
  const d = defaults();
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return d;
    const p = JSON.parse(raw) as Partial<Filters>;
    const dateOk = (v: unknown): v is string => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v);
    return {
      mode: p.mode === "day" || p.mode === "week" || p.mode === "month" || p.mode === "custom" ? p.mode : d.mode,
      anchor: dateOk(p.anchor) ? p.anchor : d.anchor,
      customFrom: dateOk(p.customFrom) ? p.customFrom : d.customFrom,
      customTo: dateOk(p.customTo) ? p.customTo : d.customTo,
      customers: ints(p.customers),
      projects: ints(p.projects),
    };
  } catch { return d; }
}

let state: Filters | null = null;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

function get(): Filters { return (state ??= load()); }

function set(next: Filters) {
  state = next;
  try { localStorage.setItem(KEY, JSON.stringify(next)); } catch {}
  emit();
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  // other browser tabs / windows: pick up their changes
  const onStorage = (e: StorageEvent) => { if (e.key === KEY) { state = load(); emit(); } };
  window.addEventListener("storage", onStorage);
  return () => { listeners.delete(cb); window.removeEventListener("storage", onStorage); };
}

const SERVER: Filters = { mode: "week", anchor: "1970-01-01", customFrom: "1970-01-01", customTo: "1970-01-01", customers: [], projects: [] };

export function useFilters() {
  const f = useSyncExternalStore(subscribe, get, () => SERVER);
  const range = rangeOf(f);
  return {
    ...f,
    ...range,
    setMode: useCallback((m: RangeMode) => set({ ...get(), ...switchMode(get(), m) }), []),
    step: useCallback((n: number) => set({ ...get(), ...stepRange(get(), n) }), []),
    goToday: useCallback(() => { const t = today(); set({ ...get(), anchor: t, ...(get().mode === "custom" ? { customFrom: t, customTo: t } : {}) }); }, []),
    setAnchor: useCallback((d: string) => set({ ...get(), anchor: d }), []),
    setCustom: useCallback((from: string, to: string) => set({ ...get(), mode: "custom", customFrom: from, customTo: to }), []),
    /** Replace both selections at once (e.g. dropping projects of customers that were deselected). */
    setSelection: useCallback((customers: number[], projects: number[]) => set({ ...get(), customers, projects }), []),
    /** Legend chips: from "all", a click isolates that customer; afterwards it toggles membership. */
    toggleCustomer: useCallback((id: number, projectsOf?: (customerId: number) => number[]) => {
      const cur = get();
      const next = new Set(cur.customers);
      if (next.has(id)) next.delete(id); else next.add(id);
      const customers = [...next];
      // keep only projects that still belong to a selected customer (if a customer filter is active)
      const projects = customers.length && projectsOf ? cur.projects.filter((p) => customers.some((c) => projectsOf(c).includes(p))) : cur.projects;
      set({ ...cur, customers, projects });
    }, []),
    clearFilters: useCallback(() => set({ ...get(), customers: [], projects: [] }), []),
  };
}

// Filtering and summing entries the same way on every page (Calendar, Timesheet, Reports).
// Empty selections mean "everything".

export type EntryFilter = { customers: number[]; projects: number[] };
type E = { customer_id: number; project_id: number; date: string; duration_min: number };

export function matches(e: Pick<E, "customer_id" | "project_id">, f: EntryFilter): boolean {
  return (f.customers.length === 0 || f.customers.includes(e.customer_id)) && (f.projects.length === 0 || f.projects.includes(e.project_id));
}

export function inPeriod(date: string, from: string, to: string): boolean {
  return date >= from && date <= to;
}

/** Entries inside the period that pass the filter. */
export function select<T extends E>(entries: T[], f: EntryFilter, from?: string, to?: string): T[] {
  return entries.filter((e) => matches(e, f) && (!from || !to || inPeriod(e.date, from, to)));
}

export function sumMinutes(entries: Pick<E, "duration_min">[]): number {
  return entries.reduce((s, e) => s + e.duration_min, 0);
}

/**
 * Per-customer minutes for the legend. The project filter applies (so the numbers match the
 * rest of the page), the customer filter does not (so every customer stays clickable).
 */
export function legendMinutes<T extends E & { customer_name: string; color: string }>(entries: T[], f: EntryFilter, from: string, to: string) {
  const m = new Map<number, { id: number; name: string; color: string; minutes: number }>();
  for (const e of entries) {
    if (!inPeriod(e.date, from, to) || !matches(e, { customers: [], projects: f.projects })) continue;
    const x = m.get(e.customer_id) ?? { id: e.customer_id, name: e.customer_name, color: e.color, minutes: 0 };
    x.minutes += e.duration_min;
    m.set(e.customer_id, x);
  }
  return [...m.values()].sort((a, b) => b.minutes - a.minutes);
}

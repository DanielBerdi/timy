// Pure helpers for the date range shared by Calendar, Timesheet and Reports.
import { addDays, addMonths, endOfMonth, startOfMonth, startOfWeek } from "./time.ts";

export type RangeMode = "day" | "week" | "month" | "custom";
export type RangeState = { mode: RangeMode; anchor: string; customFrom: string; customTo: string };

export function rangeOf(s: RangeState): { from: string; to: string } {
  switch (s.mode) {
    case "day": return { from: s.anchor, to: s.anchor };
    case "week": { const f = startOfWeek(s.anchor); return { from: f, to: addDays(f, 6) }; }
    case "month": return { from: startOfMonth(s.anchor), to: endOfMonth(s.anchor) };
    case "custom": return { from: s.customFrom, to: s.customTo };
  }
}

function dayDiff(a: string, b: string) { return Math.round((Date.parse(b) - Date.parse(a)) / 86400000); }

/** Move the range one step back (-1) or forward (+1); custom ranges move by their own length. */
export function stepRange(s: RangeState, n: number): RangeState {
  switch (s.mode) {
    case "day": return { ...s, anchor: addDays(s.anchor, n) };
    case "week": return { ...s, anchor: addDays(s.anchor, 7 * n) };
    case "month": return { ...s, anchor: addMonths(s.anchor, n) };
    case "custom": {
      if (!s.customFrom || !s.customTo || s.customFrom > s.customTo) return s;
      const len = dayDiff(s.customFrom, s.customTo) + 1;
      return { ...s, customFrom: addDays(s.customFrom, len * n), customTo: addDays(s.customTo, len * n) };
    }
  }
}

/** Switch mode without losing your place: a custom range hands its start over as the new anchor. */
export function switchMode(s: RangeState, mode: RangeMode): RangeState {
  if (mode === s.mode) return s;
  if (mode === "custom") { const r = rangeOf(s); return { ...s, mode, customFrom: r.from, customTo: r.to }; }
  return { ...s, mode, anchor: s.mode === "custom" ? s.customFrom || s.anchor : s.anchor };
}

export function isValidRange(from: string, to: string, maxDays = 400): boolean {
  return !!from && !!to && from <= to && dayDiff(from, to) <= maxDays;
}

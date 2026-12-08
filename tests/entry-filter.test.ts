import { test } from "node:test";
import assert from "node:assert/strict";
import { matches, select, sumMinutes, legendMinutes } from "../src/lib/entry-filter.ts";

const mk = (id: number, customer_id: number, project_id: number, date: string, duration_min: number) =>
  ({ id, customer_id, project_id, date, duration_min, customer_name: `C${customer_id}`, color: "#000" });
const entries = [
  mk(1, 1, 10, "2026-12-01", 60), mk(2, 1, 11, "2026-12-02", 30), mk(3, 2, 20, "2026-12-02", 120),
  mk(4, 2, 21, "2026-11-30", 45), // previous month (visible in a month grid, not part of the period)
];

test("empty filter keeps everything; selections are multi", () => {
  assert.ok(matches(entries[0], { customers: [], projects: [] }));
  assert.deepEqual(select(entries, { customers: [1, 2], projects: [] }).map((e) => e.id), [1, 2, 3, 4]);
  assert.deepEqual(select(entries, { customers: [1], projects: [] }).map((e) => e.id), [1, 2]);
  assert.deepEqual(select(entries, { customers: [], projects: [11, 20] }).map((e) => e.id), [2, 3]);
  assert.deepEqual(select(entries, { customers: [1], projects: [20] }).map((e) => e.id), []); // both must match
});

test("period bounds are inclusive and respected", () => {
  const dec = select(entries, { customers: [], projects: [] }, "2026-12-01", "2026-12-31");
  assert.equal(sumMinutes(dec), 60 + 30 + 120);
});

test("legend sums only the period, honours projects, ignores the customer filter", () => {
  const all = legendMinutes(entries, { customers: [], projects: [] }, "2026-12-01", "2026-12-31");
  assert.deepEqual(all.map((c) => [c.id, c.minutes]), [[2, 120], [1, 90]]); // Nov 30 (45m) excluded
  const onlyP11 = legendMinutes(entries, { customers: [2], projects: [11] }, "2026-12-01", "2026-12-31");
  assert.deepEqual(onlyP11.map((c) => [c.id, c.minutes]), [[1, 30]]); // customer filter ignored, project filter applied
});

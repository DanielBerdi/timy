import { test } from "node:test";
import assert from "node:assert/strict";
import { rangeOf, stepRange, switchMode, isValidRange, type RangeState } from "../src/lib/range.ts";

const base: RangeState = { mode: "week", anchor: "2026-12-08", customFrom: "2026-12-01", customTo: "2026-12-10" };

test("rangeOf covers day, week (Sun-Sat), month and custom", () => {
  assert.deepEqual(rangeOf({ ...base, mode: "day" }), { from: "2026-12-08", to: "2026-12-08" });
  assert.deepEqual(rangeOf(base), { from: "2026-12-06", to: "2026-12-12" });
  assert.deepEqual(rangeOf({ ...base, mode: "month" }), { from: "2026-12-01", to: "2026-12-31" });
  assert.deepEqual(rangeOf({ ...base, mode: "custom" }), { from: "2026-12-01", to: "2026-12-10" });
});

test("stepRange moves by the unit of the mode; custom moves by its own length", () => {
  assert.equal(stepRange(base, 1).anchor, "2026-12-15");
  assert.equal(stepRange({ ...base, mode: "day" }, -1).anchor, "2026-12-07");
  assert.equal(stepRange({ ...base, mode: "month" }, 1).anchor, "2027-01-01");
  const c = stepRange({ ...base, mode: "custom" }, 1);
  assert.deepEqual([c.customFrom, c.customTo], ["2026-12-11", "2026-12-20"]);
});

test("switchMode keeps your place", () => {
  const c = switchMode(base, "custom");
  assert.deepEqual([c.customFrom, c.customTo], ["2026-12-06", "2026-12-12"]);
  const w = switchMode({ ...base, mode: "custom" }, "week");
  assert.equal(w.anchor, "2026-12-01");
});

test("isValidRange", () => {
  assert.ok(isValidRange("2026-12-01", "2026-12-31"));
  assert.ok(!isValidRange("2026-12-31", "2026-12-01"));
  assert.ok(!isValidRange("", "2026-12-01"));
  assert.ok(!isValidRange("2020-01-01", "2026-12-01"));
});

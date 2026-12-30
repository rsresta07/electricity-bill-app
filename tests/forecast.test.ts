/// <reference types="node" />
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { addDays } from "../src/core/dates";
import { forecast, type Period } from "../src/core/forecast";
import { calculateBill } from "../src/core/tariff";
import { household, KINDS } from "./households";

const mean = (v: number[]) => v.reduce((s, n) => s + n, 0) / v.length;
const monthly = (units: number[], days = 30): Period[] => units.map((u, i) => ({ start: addDays("2026-01-01", i * days), end: addDays("2026-01-01", (i + 1) * days), units: u }));

/** What the Go version does: a straight line through the last six bills. */
function goTrend(past: Period[]) {
  const v = past.slice(-6).map((p) => p.units);
  const n = v.length;
  const mx = (n + 1) / 2;
  const slope = v.reduce((s, y, i) => s + (i + 1 - mx) * y, 0) / v.reduce((s, _, i) => s + (i + 1 - mx) ** 2, 0);
  return Math.max(0, mean(v) + slope * (n + 1 - mx));
}
const goAverage = (past: Period[]) => mean(past.slice(-3).map((p) => p.units));

test("it guesses better than the Go methods", () => {
  const table: Record<string, Record<string, number>> = {};
  let [ours, trend, average, inside, all] = [0, 0, 0, 0, 0];
  let seed = 4_000_000; // other households than the ones it was chosen with
  for (const kind of KINDS) {
    const miss = { new: [] as number[], "Go trend": [] as number[], "Go average": [] as number[] };
    for (const bills of [3, 6, 14, 26]) for (const late of [false, true]) for (let i = 0; i < 100; i++) {
      const h = household(kind, bills, late, (seed += 7919));
      const f = forecast(h.past)!;
      miss.new.push(Math.abs(f.units - h.real) / h.monthly);
      miss["Go trend"].push(Math.abs(goTrend(h.past) - h.real) / h.monthly);
      miss["Go average"].push(Math.abs(goAverage(h.past) - h.real) / h.monthly);
      all++;
      if (h.real >= f.low && h.real <= f.high) inside++;
    }
    table[kind] = Object.fromEntries(Object.entries(miss).map(([k, v]) => [k, Math.round(1000 * mean(v)) / 10]));
    ours += mean(miss.new);
    trend += mean(miss["Go trend"]);
    average += mean(miss["Go average"]);
  }
  console.table(table);
  console.log("average miss %:", { new: (100 * ours) / 6, trend: (100 * trend) / 6, average: (100 * average) / 6, "in range": (100 * inside) / all });
  assert.ok(ours < trend * 0.85, "clearly better than the trend line");
  assert.ok(ours < average * 0.95, "better than the plain average");
  assert.ok(inside / all > 0.72 && inside / all < 0.92, "about 8 of 10 land in the range");
});

test("small and odd histories", () => {
  assert.equal(forecast([]), null);
  const one = forecast(monthly([80]))!;
  assert.deepEqual([one.units, one.days, one.direction, one.missed, one.lastYear], [80, 30, null, null, null]);
  const none = forecast(monthly([0, 0, 0, 0, 0]))!; // away from home
  assert.deepEqual([none.units, none.low, none.high, none.missed], [0, 0, 0, null]);
  assert.ok(forecast(monthly([200, 100, 10]))!.units >= 10); // never below 0 or below what was ever used
  assert.equal(forecast(monthly([100, 100, 100, 100, 100, 100]))!.units, 100);
});

test("a late reading is not taken for using more", () => {
  const past = monthly([100, 100, 100, 100]);
  past.push({ start: past[3].end, end: addDays(past[3].end, 45), units: 150 });
  const f = forecast(past)!;
  assert.deepEqual([f.units, f.days, f.direction], [100, 30, "stable"]);
});

test("one spike barely moves it, and last year counts", () => {
  assert.ok(forecast(monthly([100, 100, 100, 100, 100, 400]))!.units < 160);
  // Two years with a dear winter, 12 bills each: the next one is in winter again.
  const year = [180, 170, 130, 100, 90, 90, 90, 90, 90, 100, 130, 170];
  const f = forecast(monthly([...year, ...year]))!;
  assert.ok(f.lastYear !== null && f.units > 150, String(f.units));
});

test("answers are those the Go version was compared with", () => {
  // Fails after a change on purpose: make the file again (tests/makeForecastCases.ts), copy it to the Go project and change that too.
  const cases = JSON.parse(readFileSync(new URL("./forecast-cases.json", import.meta.url), "utf8"));
  for (const c of cases.forecasts) assert.deepEqual(forecast(c.past), c.want);
  for (const b of cases.bills) assert.equal(calculateBill(b.amps, b.units, b.date).total, b.total);
});

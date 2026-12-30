/// <reference types="node" />
import assert from "node:assert/strict";
import { test } from "node:test";
import { addDays, daysBetween, isDate } from "../src/core/dates";
import { parseNumber } from "../src/lib/format";
import { calculateBill, TARIFFS } from "../src/core/tariff";
import { deleteReading, listReadings, nextBill, saveReading, usages } from "../src/data/readings";
import { toRgb } from "../src/lib/oklch";
import * as palette from "../src/palette";
import { freshDb } from "./nodeDb";

const near = (a: number | null, b: number) => assert.ok(a !== null && Math.abs(a - b) < 1e-9, `${a} is not ${b}`);

test("the 5 A bill charges every unit exactly once", () => {
  const total = (u: number) => calculateBill(5, u, "2026-01-01").total;
  assert.equal(total(0), 30);
  assert.equal(total(20), 30); // free up to 20
  assert.equal(total(21), 60 + 6.5 + 50); // then the first 20 cost 3 each
  assert.equal(total(30), 60 + 65 + 50);
  assert.equal(total(100), 60 + 65 + 160 + 475 + 75);
  assert.equal(total(300), 60 + 65 + 160 + 475 + 1425 + 550 + 150);
  for (const u of [0.5, 20.5, 99, 251]) near(calculateBill(5, u, "2026-01-01").lines.reduce((s, l) => s + l.units, 0), u);
});

test("other capacities have their own first rate and fees", () => {
  assert.equal(calculateBill(15, 20, "2026-01-01").total, 80 + 50);
  assert.equal(calculateBill(30, 20, "2026-01-01").total, 100 + 75);
  assert.equal(calculateBill(60, 101, "2026-01-01").total, 120 + 65 + 160 + 475 + 9.5 + 200);
});

test("readings: the first one has no bill, and later ones follow changes", () => {
  const db = freshDb();
  const add = (date: string, meter: number | null, amps = 5, id?: number) => saveReading(db, { id, date, meter, amps }, "2026-12-30");
  add("2026-10-01", 1000);
  assert.equal(nextBill(listReadings(db)), null);
  add("2026-12-01", 1220);
  add("2026-11-01", 1100); // forgotten, added later
  assert.deepEqual(usages(listReadings(db)).map((u) => u.units), [100, 120]);
  assert.equal(nextBill(listReadings(db))?.due, "2027-01-01"); // 31 and 30 days so far

  assert.throws(() => add("2026-12-15", 1219), /at least 1,220/);
  assert.throws(() => add("2026-10-15", 1101), /at most 1,100/);
  assert.throws(() => add("2026-11-01", 1100), /already/);
  assert.throws(() => add("2026-12-31", 1300), /future/);
  assert.throws(() => add("2026-12-20", null), /number on your meter/);
  assert.throws(() => add("2026-12-20", 1300, 10), /capacity/);

  const middle = listReadings(db)[1];
  add("2026-11-02", 1110, 15, middle.id);
  assert.deepEqual(usages(listReadings(db)).map((u) => u.units), [110, 110]);
  deleteReading(db, middle.id);
  assert.deepEqual(usages(listReadings(db)).map((u) => u.units), [220]);
});

test("dates and typed numbers", () => {
  assert.equal(addDays("2026-12-15", 31), "2027-01-15");
  assert.equal(daysBetween("2024-02-01", "2024-03-01"), 29);
  assert.equal(isDate("2026-02-30"), false);
  assert.equal(parseNumber("1,234.5"), 1234.5);
  for (const bad of ["", ".", "-5", "1.2.3", "abc"]) assert.equal(parseNumber(bad), null);
});

test("every color of the palette can be drawn", () => {
  assert.equal(toRgb("oklch(100% 0 0)"), "rgb(255, 255, 255)");
  assert.equal(toRgb("oklch(62.8% 0.2577 29.23)"), "rgb(255, 0, 0)"); // red, as CSS defines it
  const colors = Object.values(palette).flatMap((ramp) => Object.values(ramp));
  assert.equal(colors.length, 77);
  for (const color of colors) assert.match(toRgb(color), /^rgb\(\d+, \d+, \d+\)$/);
  assert.throws(() => toRgb("red"));
});

test("new rates leave old bills as they are", () => {
  // Fixed on purpose. If this fails, a tariff that was there was edited: add a new one instead.
  const old = [[5, 0, 30], [5, 100, 835], [5, 300, 2885], [15, 100, 880], [30, 100, 925], [60, 300, 3045]] as const;
  for (const [amps, units, total] of old) assert.equal(calculateBill(amps, units, "2026-07-16").total, total);

  // VAT: 5% above 50 units from 17 July 2026, 1% above 150 units from 16 December 2026.
  const at = (units: number, date: string) => calculateBill(5, units, date).total;
  assert.equal(at(50, "2026-07-17"), 335);
  assert.equal(at(100, "2026-07-17"), 835 + 23.75);
  assert.equal(at(100, "2026-12-15"), 835 + 23.75);
  assert.equal(at(100, "2026-12-16"), 835);
  assert.equal(at(150, "2026-12-16"), 1335);
  assert.equal(at(300, "2026-12-16"), 2885 + 0.01 * (100 * 9.5 + 50 * 11));

  const dearer = { ...TARIFFS[0], from: "2027-07-17", slabs: TARIFFS[0].slabs.map((s) => ({ ...s, rate: s.rate * 2 })) };
  const both = [TARIFFS[0], dearer];
  assert.equal(calculateBill(5, 100, "2027-07-16", both).total, 835);
  assert.equal(calculateBill(5, 100, "2027-07-17", both).total, 60 + 2 * 700 + 75);
  assert.ok(TARIFFS.every((t, i) => !i || t.from > TARIFFS[i - 1].from), "oldest first");
});

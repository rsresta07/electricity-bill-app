/// <reference types="node" />
import assert from "node:assert/strict";
import { test } from "node:test";
import { canUndoRestore, exportBackup, parseBackup, restoreBackup, undoRestore } from "../src/data/backup";
import { listReadings, nextBill, saveReading } from "../src/data/readings";
import { testReadings } from "../src/data/testReadings";
import { freshDb } from "./nodeDb";

const now = new Date("2026-12-30T10:00:00Z");
const rows = (db: ReturnType<typeof freshDb>) => listReadings(db).map(({ date, meter, amps }) => ({ date, meter, amps }));

test("a backup brings back exactly the same readings, and can be undone", () => {
  const from = freshDb();
  saveReading(from, { date: "2026-10-01", meter: 1000.25, amps: 5 }, "2026-12-30");
  saveReading(from, { date: "2026-11-01", meter: 1100, amps: 15 }, "2026-12-30");
  const text = exportBackup(from, now);

  const to = freshDb();
  saveReading(to, { date: "2026-12-01", meter: 7, amps: 60 }, "2026-12-30");
  const had = rows(to);
  assert.equal(canUndoRestore(to), false);
  restoreBackup(to, parseBackup("\uFEFF" + text), now); // some phones add a mark in front
  assert.deepEqual(rows(to), rows(from));
  assert.equal(canUndoRestore(to), true);
  undoRestore(to);
  assert.deepEqual(rows(to), had);
  assert.equal(canUndoRestore(to), false);
});

test("a wrong or damaged file is refused", () => {
  const file = (readings: unknown, more = {}) => JSON.stringify({ app: "electricity-bill", version: 1, readings, ...more });
  const good = { date: "2026-10-01", meter: 10, amps: 5 };
  assert.deepEqual(parseBackup(file([{ ...good, date: "2026-11-01", meter: 20 }, good])).map((r) => r.meter), [10, 20]);
  for (const text of ["", "hello", "null", "[]", JSON.stringify({ app: "masanta", readings: [] })]) assert.throws(() => parseBackup(text), /not a backup/);
  assert.throws(() => parseBackup(file([], { version: 2 })), /newer version/);
  const bad = [[null], [{ ...good, meter: -1 }], [{ ...good, meter: "10" }], [{ ...good, amps: 10 }], [{ ...good, date: "2026-02-30" }], [good, good], [good, { ...good, date: "2026-11-01", meter: 9 }]];
  for (const readings of bad) assert.throws(() => parseBackup(file(readings)), /damaged/);
});

test("the test data is three valid years", () => {
  const readings = testReadings("2026-12-30");
  assert.equal(readings.length, 37);
  assert.deepEqual([readings[0].date.slice(0, 7), readings[36].date], ["2023-12", "2026-12-25"]);
  const db = freshDb();
  restoreBackup(db, parseBackup(JSON.stringify({ app: "electricity-bill", version: 1, readings })), now);
  const next = nextBill(listReadings(db))!;
  assert.ok(next.lastYear !== null && next.missed !== null && next.missed < 20, String(next.missed));
});

test("deleting everything can be undone, and a new start works", () => {
  const db = freshDb();
  restoreBackup(db, testReadings("2026-12-30"), now);
  const had = rows(db);
  restoreBackup(db, [], now);
  assert.deepEqual(rows(db), []);
  undoRestore(db);
  assert.deepEqual(rows(db), had);
  restoreBackup(db, [], now);
  saveReading(db, { date: "2026-12-01", meter: 5, amps: 5 }, "2026-12-30"); // lower than the deleted ones
  assert.equal(rows(db).length, 1);
});

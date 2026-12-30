/**
 * Meter readings. Only what was read is stored; units and bills are worked out from it, so changing or
 * deleting a reading also corrects the one after it. The first reading is where counting starts: it has no bill.
 * Each bill uses the rates of the day it was read, so new rates leave old bills as they are.
 */
import { addDays, formatDate, isDate } from "../core/dates";
import { forecast } from "../core/forecast";
import { formatNumber } from "../lib/format";
import { calculateBill, isAmps, type Amps, type Bill } from "../core/tariff";
import { UserError, type Db } from "./db";

export interface Reading { id: number; date: string; meter: number; amps: Amps }
export interface Usage extends Reading { start: string; units: number; bill: Bill }

const round2 = (n: number) => Math.round(n * 100) / 100;

/** Oldest first. */
export const listReadings = (db: Db) => db.all<Reading>("SELECT id, date, meter, amps FROM readings ORDER BY date");
export const getReading = (db: Db, id: number) => db.get<Reading>("SELECT id, date, meter, amps FROM readings WHERE id = ?", id);

/** Each reading after the first, with what was used since the one before. Oldest first. */
export const usages = (readings: Reading[]): Usage[] =>
  readings.slice(1).map((r, i) => {
    const units = round2(r.meter - readings[i].meter);
    return { ...r, start: readings[i].date, units, bill: calculateBill(r.amps, units, r.date) };
  });

/** The next bill as guessed from the readings, or null when there are fewer than two. */
export function nextBill(readings: Reading[]) {
  const guess = forecast(usages(readings).map((u) => ({ start: u.start, end: u.date, units: u.units })));
  if (!guess) return null;
  const last = readings[readings.length - 1];
  const due = addDays(last.date, guess.days);
  const cost = (units: number) => calculateBill(last.amps, units, due).total;
  return { ...guess, due, cost };
}

/** The readings just before and after a date, without the one being changed. */
export function neighbours(db: Db, date: string, id = 0) {
  return {
    before: db.get<Reading>("SELECT id, date, meter, amps FROM readings WHERE date < ? AND id <> ? ORDER BY date DESC LIMIT 1", date, id),
    after: db.get<Reading>("SELECT id, date, meter, amps FROM readings WHERE date > ? AND id <> ? ORDER BY date LIMIT 1", date, id),
  };
}

export function saveReading(db: Db, r: { id?: number; date: string; meter: number | null; amps: number }, today: string) {
  if (r.meter === null || !Number.isFinite(r.meter) || r.meter < 0) throw new UserError("Enter the number on your meter.");
  if (!isDate(r.date)) throw new UserError("Choose the date of the reading.");
  if (r.date > today) throw new UserError("The date can't be in the future.");
  if (!isAmps(r.amps)) throw new UserError("Choose the capacity of your meter.");
  if (db.get("SELECT id FROM readings WHERE date = ? AND id <> ?", r.date, r.id ?? 0)) {
    throw new UserError(`There is already a reading for ${formatDate(r.date)}. Change that one in History.`);
  }
  const { before, after } = neighbours(db, r.date, r.id);
  if (before && r.meter < before.meter) throw new UserError(`Enter at least ${formatNumber(before.meter)}, the reading of ${formatDate(before.date)}.`);
  if (after && r.meter > after.meter) throw new UserError(`Enter at most ${formatNumber(after.meter)}, the reading of ${formatDate(after.date)}.`);
  if (r.id) db.run("UPDATE readings SET date = ?, meter = ?, amps = ? WHERE id = ?", r.date, r.meter, r.amps, r.id);
  else db.run("INSERT INTO readings (date, meter, amps) VALUES (?, ?, ?)", r.date, r.meter, r.amps);
}

export const deleteReading = (db: Db, id: number) => db.run("DELETE FROM readings WHERE id = ?", id);

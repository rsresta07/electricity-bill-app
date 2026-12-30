/** Everything in one file, and back. The format is described in `docs/backup.md`. */
import { isDate } from "../core/dates";
import { isAmps } from "../core/tariff";
import { UserError, type Db } from "./db";
import { listReadings, type Reading } from "./readings";
import { getSetting, setSetting } from "./schema";

const APP = "electricity-bill";
const VERSION = 1;
export type Backup = Omit<Reading, "id">[];

export const exportBackup = (db: Db, now: Date) =>
  JSON.stringify({ app: APP, version: VERSION, saved_at: now.toISOString(), readings: listReadings(db).map(({ date, meter, amps }) => ({ date, meter, amps })) }, null, 1);

/** Checks the whole file before anything is changed. Gives the readings oldest first. */
export function parseBackup(text: string): Backup {
  let file: { app?: unknown; version?: unknown; readings?: unknown } | null;
  try {
    file = JSON.parse(text.replace(/^\uFEFF/, ""));
  } catch {
    file = null;
  }
  if (file?.app !== APP || !Array.isArray(file.readings)) throw new UserError("This is not a backup of this app. Choose a file whose name starts with electricity-backup.");
  if (typeof file.version !== "number" || file.version > VERSION) throw new UserError("This backup was made by a newer version of the app. Update the app first.");
  const damaged = () => new UserError("This backup is damaged. Nothing was changed. Try another one.");
  const readings = file.readings.map((r: Partial<Reading> | null) => {
    if (typeof r?.date !== "string" || !isDate(r.date) || typeof r.meter !== "number" || !Number.isFinite(r.meter) || r.meter < 0 || typeof r.amps !== "number" || !isAmps(r.amps)) throw damaged();
    return { date: r.date, meter: r.meter, amps: r.amps };
  });
  readings.sort((a, b) => (a.date < b.date ? -1 : 1));
  if (readings.some((r, i) => i > 0 && (r.date === readings[i - 1].date || r.meter < readings[i - 1].meter))) throw damaged();
  return readings;
}

/** Replaces all readings, and keeps what was there so it can be undone. Call it inside `change`. */
export function restoreBackup(db: Db, readings: Backup, now: Date) {
  setSetting(db, "before-restore", exportBackup(db, now));
  replaceAll(db, readings);
}
export const canUndoRestore = (db: Db) => getSetting(db, "before-restore") !== "";
export function undoRestore(db: Db) {
  replaceAll(db, parseBackup(getSetting(db, "before-restore")));
  setSetting(db, "before-restore", "");
}
function replaceAll(db: Db, readings: Backup) {
  db.run("DELETE FROM readings");
  for (const r of readings) db.run("INSERT INTO readings (date, meter, amps) VALUES (?, ?, ?)", r.date, r.meter, r.amps);
}

/** The day of the last backup, or "". */
export const lastBackup = (db: Db) => getSetting(db, "last-backup");
export const backupSaved = (db: Db, today: string) => setSetting(db, "last-backup", today);

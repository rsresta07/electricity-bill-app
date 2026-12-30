import type { Db } from "./db";

/** One step per version. Never edit a step that shipped: phones have already run it. Add a new one at the end. */
const STEPS = [
  `CREATE TABLE readings (
    id INTEGER PRIMARY KEY,
    date TEXT NOT NULL UNIQUE,
    meter REAL NOT NULL CHECK (meter >= 0),
    amps INTEGER NOT NULL
  )`,
  `CREATE TABLE settings (name TEXT PRIMARY KEY, value TEXT NOT NULL)`,
];

export function migrate(db: Db) {
  const done = db.get<{ user_version: number }>("PRAGMA user_version")?.user_version ?? 0;
  for (let i = done; i < STEPS.length; i++) db.exec(`BEGIN; ${STEPS[i]}; PRAGMA user_version = ${i + 1}; COMMIT;`);
}

/** Small values by name, listed in `docs/data-and-storage.md`. "" when it was never set. */
export const getSetting = (db: Db, name: string) => db.get<{ value: string }>("SELECT value FROM settings WHERE name = ?", name)?.value ?? "";
export const setSetting = (db: Db, name: string, value: string) => db.run("INSERT INTO settings (name, value) VALUES (?, ?) ON CONFLICT (name) DO UPDATE SET value = excluded.value", name, value);

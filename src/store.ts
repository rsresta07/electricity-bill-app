/**
 * How screens read and change data.
 *   const readings = useData(listReadings);                 // runs again after every change
 *   const problem = change((db) => deleteReading(db, 3));   // "" when it worked
 */
import { useMemo, useSyncExternalStore } from "react";
import { UserError, type Db } from "./data/db";
import { getDb } from "./data/phoneDb";

let version = 0;
const listeners = new Set<() => void>();
const subscribe = (fn: () => void) => {
  listeners.add(fn);
  return () => void listeners.delete(fn);
};

/** `read` must be a function from outside the component, so that it stays the same one. */
export function useData<T>(read: (db: Db) => T): T {
  const v = useSyncExternalStore(subscribe, () => version, () => version);
  // The version says when the answer can differ.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  return useMemo(() => read(getDb()), [v, read]);
}

export function errorText(e: unknown): string {
  if (e instanceof UserError) return e.message;
  console.error(e);
  return "Something went wrong. Nothing was changed.";
}

/** Runs a change, all of it or nothing, then updates every screen. */
export function change(work: (db: Db) => void): string {
  const db = getDb();
  try {
    db.exec("BEGIN");
    work(db);
    db.exec("COMMIT");
  } catch (e) {
    db.exec("ROLLBACK");
    return errorText(e);
  }
  version++;
  listeners.forEach((fn) => fn());
  return "";
}

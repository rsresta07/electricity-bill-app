/// <reference types="node" />
/** The `Db` interface on Node's own SQLite, so tests run the same code as the phone. */
import { DatabaseSync } from "node:sqlite";
import type { Db } from "../src/data/db";
import { migrate } from "../src/data/schema";

export function freshDb(): Db {
  const raw = new DatabaseSync(":memory:");
  const db: Db = {
    all: <T>(sql: string, ...p: (string | number | null)[]) => raw.prepare(sql).all(...p) as T[],
    get: <T>(sql: string, ...p: (string | number | null)[]) => (raw.prepare(sql).get(...p) as T | undefined) ?? null,
    run: (sql, ...p) => void raw.prepare(sql).run(...p),
    exec: (sql) => raw.exec(sql),
  };
  migrate(db);
  migrate(db); // a second start changes nothing
  return db;
}

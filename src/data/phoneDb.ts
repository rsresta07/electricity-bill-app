/** The one real database: a file in the app's private storage. */
import { openDatabaseSync } from "expo-sqlite";
import type { Db } from "./db";
import { migrate } from "./schema";

let db: Db | undefined;

export function getDb(): Db {
  if (!db) {
    const raw = openDatabaseSync("electricity.db");
    const opened: Db = {
      all: (sql, ...p) => raw.getAllSync(sql, p),
      get: (sql, ...p) => raw.getFirstSync(sql, p),
      run: (sql, ...p) => void raw.runSync(sql, p),
      exec: (sql) => raw.execSync(sql),
    };
    migrate(opened);
    db = opened;
  }
  return db;
}

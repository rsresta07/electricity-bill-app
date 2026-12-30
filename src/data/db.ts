/** The few database calls the app uses, so the same code runs on the phone (expo-sqlite) and in tests (Node's SQLite). */
export type Param = string | number | null;
export interface Db {
  all<T>(sql: string, ...params: Param[]): T[];
  get<T>(sql: string, ...params: Param[]): T | null;
  run(sql: string, ...params: Param[]): void;
  exec(sql: string): void;
}

/** A problem the person can fix; its message is shown as it is. */
export class UserError extends Error {}

# Data and Storage

Everything is in one SQLite file on the phone, `electricity.db`. There is no server, no account and no loading state.

## 1. Overview

```
screen
├── useData(read)      reads, and reads again after every change
└── change(work)       writes, all or nothing, then updates every screen
        │
   src/data/readings.ts     plain functions with (db, ...)
        │
   src/data/phoneDb.ts      expo-sqlite   (tests use tests/nodeDb.ts instead)
```

`change` returns the problem in words, or `""` when it worked.

## 2. Tables

| Table | Holds |
|---|---|
| `settings` | Small values by name: `last-backup` (a day), `before-restore` (a [backup](./backup.md) to undo with) |
| `readings` | `date` (one reading per day), `meter`: the number on it, `amps`: 5, 15, 30 or 60 |

Units and bills are not stored: they are worked out from two readings that follow each other.

`STEPS` in [schema.ts](../src/data/schema.ts) holds one step per version. **Never change a step that was released; add one at the end.**

## 3. Workflows & Edge Cases

- A reading may be added for a day in the past. It must lie between the one before and the one after it.
- Changing or deleting a reading also corrects the bill after it.
- A new meter that starts at 0 is not supported: its reading is refused as lower than the last.

## 4. Current Scope & Limitations

- The app sends nothing anywhere. Android's own backup to the person's Google account is on.
- Readings from the Go project's database are not brought in.
- Removing the app removes the data. [Save backups](./backup.md).

## 5. Source Files Reference

* [src/store.ts](../src/store.ts), [src/data/readings.ts](../src/data/readings.ts), [src/data/db.ts](../src/data/db.ts), [src/data/phoneDb.ts](../src/data/phoneDb.ts)

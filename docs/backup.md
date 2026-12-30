# Backup

All readings in one file, and back. Also the place to delete them all. Opened from History, and from Home when the last backup is more than 60 days old.

## 1. The file

`electricity-backup-<date>.json`:

```json
{ "app": "electricity-bill", "version": 1, "saved_at": "...", "readings": [{ "date": "2026-12-12", "meter": 4640, "amps": 5 }] }
```

Units and bills are not in it: they are worked out again.

## 2. Workflows & Edge Cases

- **Save:** makes the file and opens the phone's share menu. The app can't see whether the file was really kept: it notes the day once the menu closes.
- **Restore:** the whole file is checked first: is it ours, is every reading valid, do the numbers go up with the dates. Then it asks, and replaces everything or nothing.
- **Undo:** the readings from before the last restore are kept (`before-restore`) until they are brought back or another restore or "Delete all readings" takes their place.
- **Delete all readings:** asks, then empties the app. It is a restore of nothing, so it can be undone in the same way. Only shown when there are readings.
- **Test data:** while the app runs from the computer (`npm run phone`), the page has a button that replaces everything with three made-up years ([testReadings.ts](../src/data/testReadings.ts)). It can be undone in the same way. An installed app does not show it.

## 3. Current Scope & Limitations

- Nothing is saved by itself. The file is not encrypted.
- Restoring replaces; it never mixes two sets of readings.

## 4. Source Files Reference

* [src/data/backup.ts](../src/data/backup.ts), [src/files.ts](../src/files.ts), [src/app/backup.tsx](../src/app/backup.tsx)

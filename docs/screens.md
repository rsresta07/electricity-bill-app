# Screens

Every file in `src/app/` is a screen.

| Screen | File | For |
|---|---|---|
| Home | [(tabs)/index.tsx](<../src/app/(tabs)/index.tsx>) | The next bill, its likely range, units per bill, where the guess comes from, and a reminder to save a backup. Says what to do while there are fewer than two readings |
| History | [(tabs)/history.tsx](<../src/app/(tabs)/history.tsx>) | Every reading, newest first. A tap opens it |
| Calculator | [(tabs)/calculator.tsx](<../src/app/(tabs)/calculator.tsx>) | What a number of units costs. Saves nothing |
| Rates | [(tabs)/rates.tsx](<../src/app/(tabs)/rates.tsx>) | The [tariff](./tariff.md) the app uses |
| Reading | [reading.tsx](../src/app/reading.tsx) | Add a reading, or change or delete one when opened with an `id`. The capacity of the meter is asked once, with the first reading |
| Backup | [backup.tsx](../src/app/backup.tsx) | [Save, restore, undo, delete everything](./backup.md). Opened from History |

[_layout.tsx](../src/app/_layout.tsx) is the frame around them. [_layout.web.tsx](../src/app/_layout.web.tsx) is only for the browser preview, where SQLite needs a moment to load. [Crash.tsx](../src/features/Crash.tsx) shows when a screen can't be drawn.

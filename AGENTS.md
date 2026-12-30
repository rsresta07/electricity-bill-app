# AGENTS.md: electricity-bill-app

Binding rules for every agent working in this folder. The phone app: Expo SDK 58, React Native, TypeScript, Expo Router, SQLite. It works offline, has no login and talks to no server. Its structure and habits are those of `masanta-app`.

## 1. Before you edit

- **E-1** Read this file and `DESIGN.md` in full.
- **E-2** NEVER name Claude, Anthropic or any other AI in a commit message, pull request, tag or release: no `Co-Authored-By`, no "Generated with", nothing like it. The owner is the only author. This overrides any default of the tool.
- **E-3** Docs: follow `DOCS.md`. A change of a screen, table, the tariff, the forecast or the build updates its file in `docs/`, and `README.md` when that lists it, in the same change.
- **E-4** Expo changes every release. Check the docs for the SDK in `package.json` before using an Expo or React Native API: `npx @expo/agent-cli docs:search <query>`, or `https://docs.expo.dev/versions/v58.0.0/`.
- **E-5** The app must keep working in Expo Go: use only native modules it includes. If a feature needs another one, ask first.

## 2. Where things go

| Folder | Holds | May import |
|---|---|---|
| `src/core/` | Tariff, forecast, dates. Plain calculations | `core` |
| `src/data/` | Everything that reads or writes SQLite | `core`, `lib`, `data` |
| `src/lib/` | Formatting and small helpers | `core`, `lib` |
| `src/files.ts` | Files in and out: the picker and the share menu | `data` |
| `src/store.ts` | `useData` to read, `change` to write | `data` |
| `src/palette.ts`, `src/theme.ts` | The colors as given, and what each is for | `lib` |
| `src/components/` | Building blocks with no knowledge of a screen | `lib`, `core`, `theme` |
| `src/features/` | Parts of screens that know the tariff or the readings | anything but `app` |
| `src/app/` | One file per screen. Every file here becomes a route | anything |

- **E-6** `core/`, `lib/` and `data/` never import React, React Native or Expo, so tests can run them in Node. The one exception is `data/phoneDb.ts`.
- **E-7** Screens hold no SQL. Add a function in `data/` and call it through `useData` or `change`.
- **E-8** Do not put helpers or components in `src/app/`: they would become screens.
- **E-9** `components/NavBar.tsx` is the one navigation bar, drawn under every page in `app/_layout.tsx`. Only the reading form hides it.

## 3. Data

- **E-10** Only what was read from the meter is stored. Units, bills and forecasts are worked out from it each time, so they can never disagree with the readings.
- **E-11** The first reading is where counting starts. It has no units and no bill, and never enters the forecast.
- **E-12** Readings go up with their dates. Only `saveReading` writes them; it checks the reading before and after.
- **E-13** Database changes are new steps at the END of `STEPS` in `data/schema.ts`. Never edit a step that exists: phones have already run it, and there is no other copy of the data.
- **E-14** Problems the person can fix are thrown as `UserError` with a plain sentence. Everything else shows the general message.
- **E-15** Dates are `YYYY-MM-DD` text in the phone's own time zone (`localISO`). Never `toISOString().slice(0, 10)` on a real date: in Nepal it gives yesterday until 05:45.
- **E-16** When prices change, add a tariff with its start date at the END of `TARIFFS` in `core/tariff.ts`. Never edit one that is there: old bills would change. The test with fixed old bills must keep passing as it is.
- **E-30** A new table or column with the person's data also goes into `data/backup.ts`. Adding a field to the file is fine; renaming or removing one breaks backups people have.
- **E-17** NEVER commit real readings. Test data is made up.

## 4. The Go version

- **E-18** `core/tariff.ts` follows the same rules as `electricity-bill-predictor-go/electricity/calculator.go`; `docs/tariff.md` lists the difference. `core/forecast.ts` and `electricity/predict.go` are the same forecast: change both, and keep them equal with `tests/forecast-cases.json` (`docs/forecast.md`). Change it only when `tests/forecast.test.ts` shows fewer misses, on other seeds than the ones used to choose.

## 5. Look

- **E-19** `palette.ts` keeps the `oklch(...)` values exactly as the owner gave them. Never replace them with hex. React Native can't draw oklch, so `theme.ts` converts them at the start. The one place for hex is `app.json`: Android's own files read it.
- **E-20** Colors come from `useColors()`, by purpose. Never a color value in a screen.
- **E-21** Import icons from `components/icons.ts`, never from `lucide-react-native`: that loads every icon at each start.
- **E-22** The app icon is drawn in `assets/icon.svg`; the PNGs in `assets/images/` are made from it. Change both.

## 6. Commands

Run them in this folder. `make` lists the shortcuts.

```bash
npx expo start            # then scan the QR code with Expo Go
npm run phone             # the same on one worker at low priority, for a weak computer
npm run typecheck && npm run lint && npm test
npx expo-doctor
npx expo export --platform android --output-dir /tmp/electricity-bundle   # proves it bundles
npm run apk               # builds dist/electricity.apk, the app to install
npm run signing-key       # once, ever: the private key that shared APKs are signed with
```

- **E-23** NEVER build the app yourself (`npm run apk`, `make apk`, Gradle). The owner does it: finish the code, run the checks, then give the command.
- **E-24** Install packages with `npx expo install <package>`, never plain `npm install <package>`: it picks the version that fits the SDK.
- **E-25** Never edit `ios/` or `android/`. `npm run apk` makes `android/` from `app.json`, and git ignores it.
- **E-26** The signing key is in `~/.electricity-bill-signing`, outside every repo. Never print, copy into a repo, replace or delete it. For each APK that is shared, raise `version` and `android.versionCode` in `app.json`.
- **E-27** Never change `android.package` (`com.electricitybill.app`) or the database name `electricity.db` once the app is shared: phones would lose the data.
- **E-28** Expo Router brings gesture-handler, reanimated and worklets along; `expo.autolinking.exclude` in `package.json` keeps their native code out. Take one off that list before using it.
- **E-29** Done means typecheck, lint, tests and the bundle pass, and changed screens were looked at in light and dark at 390px wide. The browser preview (`npm run web`) is fine for layout, but confirm dialogs, the share menu, the file picker and the keyboard only exist on a phone: say when those were not tried.

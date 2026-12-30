# electricity-bill-app

**Electricity Tracker** guesses your next electricity bill from the number on your meter. Made with Expo and React Native. It works offline, with no login, and keeps its data on the phone.

## What it does

- Guesses the units and the cost of the next bill, learning which of several methods fits your own past
- Works out each bill from two meter readings, for 5, 15, 30 and 60 A
- Shows whether you are using more or less
- Saves a backup file and restores it
- Deletes all readings with one button
- Keeps old bills as they were when prices change
- Calculates what any number of units would cost, and shows the rates it uses

The bill follows the same rules as `electricity-bill-predictor-go`. Both use the same [forecast](./docs/forecast.md).

## Run the code on your phone

1. Install **Expo Go**: from the App Store on an iPhone, or from [expo.dev/go](https://expo.dev/go) on Android (choose SDK 58).
2. Connect the phone and this computer to the same Wi-Fi.
3. In this folder:

   ```bash
   make install     # the first time only
   make dev
   ```

4. Scan the QR code: with the Camera app on an iPhone, or inside Expo Go on Android.

## Commands

| Command | Does |
|---|---|
| `make dev` | Starts the app for your phone, easy on a weak computer |
| `make fresh` | The same, but clears saved work first |
| `make check` | Types, lint and tests |
| `make apk` | Builds the app to install on an Android phone ([how](./docs/build-and-share.md)) |
| `npm run web` | Preview in a browser, for layout only. Open `/history`, not `/`: SQLite needs headers that Expo leaves out on `/` |

## Structure

```
.
├── src/
│   ├── app/            # One file per screen
│   ├── components/     # Shared parts: buttons, cards, bar, fields, chart
│   ├── features/       # Parts that know the tariff
│   ├── core/           # Tariff, forecast and dates
│   ├── data/           # Tables, and reading and changing them
│   ├── lib/            # Helpers
│   ├── palette.ts      # The colors, in oklch
│   ├── theme.ts        # What each color is for, and sizes
│   └── store.ts        # How screens read and change data
├── scripts/            # Building and signing the APK
├── tests/              # Run on the computer, no phone needed
├── assets/             # Logo and icons
└── docs/               # Documentation
```

## Documentation (`docs/`)

| Topic | What it covers |
|---|---|
| [Screens](./docs/screens.md) | Every screen |
| [System design](./docs/system-design.md) | How the parts fit together, and a plan for a replaced meter and sync |
| [Tariff](./docs/tariff.md) | How units become a bill |
| [Forecast](./docs/forecast.md) | How the next bill is guessed |
| [Data and storage](./docs/data-and-storage.md) | The database, reading and changing it |
| [Backup](./docs/backup.md) | Saving, restoring, undo |
| [Build and share](./docs/build-and-share.md) | APK and signing |
| [Decision 1: calculate on the phone](./docs/adr/0001-calculate-on-the-phone.md) | Why the app does not call the Go API |

How to write these: [DOCS.md](./DOCS.md). Look and feel: [DESIGN.md](./DESIGN.md). Rules for changing the code: [AGENTS.md](./AGENTS.md).

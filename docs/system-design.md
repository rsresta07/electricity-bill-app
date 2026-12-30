# System Design

How the parts fit together, and how the next ones would. Sections 1 to 4 describe what is built. **Section 5 is a plan: none of it exists yet.** Why there is no server: [decision 1](./adr/0001-calculate-on-the-phone.md).

## 1. Requirements

| | |
|---|---|
| Does | Stores meter readings, works out each bill, guesses the next one, calculates any number of units |
| Must | Work offline, without a login, on Android and iPhone, in Expo Go |
| Must never | Lose a reading, or show a bill that disagrees with the readings |
| Limits | One maintainer, no running cost |
| Assumed | One household and one meter per phone, about one reading a month |

## 2. Parts and flow

```
  app/ (screens)  ──uses──  features/, components/
     │        ▲
     │ change │ useData (runs again after every change)
     ▼        │
        store.ts
           │
     data/readings.ts ────────►  core/tariff.ts     units, day ──► bill
     checks, then writes          core/forecast.ts   periods ──► next units
           │
     data/phoneDb.ts
           │
     SQLite: electricity.db
```

Adding a reading: the form calls `change(saveReading)`. It checks the number against the reading before and after, writes one row, and every screen reads again. A refused reading comes back as a sentence, and nothing is written.

## 3. Data

| Stored | Worked out each time |
|---|---|
| `readings`: `date` (unique), `meter`, `amps` | Units, bill, forecast, direction |

Nothing worked out is stored, so there is no cache that can be wrong. A late reading, a correction or a deletion needs no repair step.

## 4. Size and failures

12 readings a year is 240 rows in 20 years. Every screen reads the whole table; that needs no index beyond the one on `date`, no paging and no cache.

| What goes wrong | What happens |
|---|---|
| Wrong number typed | Refused when it breaks the order of the readings. Otherwise it can be changed in History |
| A write fails | Each change is one transaction, so all or nothing. The form keeps what was typed |
| A screen can't be drawn | `Crash` page with *Try again* |
| A new version changes the table | `STEPS` runs once, each step in a transaction |
| The rates change | Old bills keep the [rates of their day](./tariff.md#2-when-prices-change) |
| The meter is replaced | **Not handled:** the lower number is refused |
| The phone is lost | The [backup file](./backup.md), if one was saved, or Android's own backup |

## 5. Plan (not built)

In this order. Each step works without the ones after it.

### 5.1 A replaced meter

A new column `starts_at`, empty for most readings: the number the new meter began with. The units are then `meter - starts_at`. The last number of the old meter is added as a reading of its own first.

### 5.2 Sync with the API, only when a second device needs it

| Part | Choice |
|---|---|
| Source of truth on screen | Still SQLite. The app never waits for the network |
| Id | A UUID per reading, made on the phone, so sending twice changes nothing |
| Table | Adds `updated_at` and `deleted_at`; deleting only marks |
| Calls | `POST /api/sync` with changes since the last time, answered with the server's changes |
| Conflict | The newest change of a reading wins. Then the order is checked again, and a reading that breaks it is shown to the person |
| Retry | At the next start or change. No background job |
| First needed in Go | Login, a user on each reading, HTTPS, and hosting |

## 6. Trade-offs

| Choice | Gives | Costs |
|---|---|---|
| Calculate on the phone | Offline, free, private | The rules exist here and in Go |
| Store only readings | Can't disagree with itself | Old rates must stay in the app |
| Rates inside the app | No server, always there | New prices need an app update |
| Several methods, weighed by their past | Learns what fits, knows seasons after a year | Harder to explain, and each change has to be made in Go too |

To look at again: more than one meter, bills for several people, or prices that change several times a year.

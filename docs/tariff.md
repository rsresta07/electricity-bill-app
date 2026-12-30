# Tariff

How units become a bill. A port of `electricity/calculator.go` and `db/seed.sql` in `electricity-bill-predictor-go`.

## 1. Overview

Each unit costs the rate of the step it falls in, and the minimum fee of the highest step reached is added once. The Rates page shows the same numbers.

| Units | Rate | Minimum fee 5 A | 15 A | 30 A | 60 A |
|---|---|---|---|---|---|
| 0 to 20 | see below | 30 | 50 | 75 | 125 |
| 21 to 30 | 6.50 | 50 | 75 | 100 | 125 |
| 31 to 50 | 8.00 | 50 | 75 | 100 | 125 |
| 51 to 100 | 9.50 | 75 | 100 | 125 | 150 |
| 101 to 250 | 9.50 | 100 | 125 | 150 | 200 |
| 251 and more | 11.00 | 150 | 175 | 200 | 250 |

The first 20 units cost 4.00 (15 A), 5.00 (30 A) or 6.00 (60 A) each. With 5 A they are free, but cost 3.00 each once more than 20 are used.

The steps add up. 45 units with 5 A: 20 × 3.00 + 10 × 6.50 + 15 × 8.00 = 245.00, and the minimum fee of 50.00 once: 295.00.

### VAT

| Meter read | Tax |
|---|---|
| Before 17 July 2026 | None |
| From 17 July 2026 (1 Shrawan 2083) | 5% on the price of the units above 50 |
| From 16 December 2026 (1 Poush 2083) | 1% on the price of the units above 150 |

## 2. When prices change

Add a tariff at the end of `TARIFFS` in `core/tariff.ts`, with `from`: the day it starts. A bill uses the tariff of the day its meter was read, so older bills stay as they were. Never edit a tariff that is there; a test with fixed old bills fails when someone does.

## 3. Differences from the Go version

Nothing used costs the minimum fee here, and 0 there. The Go version used to skip one unit per step (100 units cost 811 instead of 835); that was corrected on 2026-12-30. Bills its database had saved before keep their old amount.

## 4. Current Scope & Limitations

- On 2026-12-30 the rates and fees equalled the tables on ev-nepal.com, solutionsnepal.com and engineeringnepal.com.np, and the VAT the reports of the Kathmandu Post and Onlinekhabar. No official notice was read.
- **Not certain:** that the 1% counts only for the units above 150. EV Nepal says this was not confirmed. The first bill above 150 units after 16 December will tell.
- Whether the 5% paid since July is given back is not known. The app gives nothing back.
- New prices reach people with an update of the app.
- A bill whose period lies partly before a change is charged at the new prices as a whole. Whether the electricity office does the same was not checked.
- The rebate for paying early, fines and other lines of a real bill are not included.

## 5. Source Files Reference

* [src/core/tariff.ts](../src/core/tariff.ts)
* [Rates page](<../src/app/(tabs)/rates.tsx>)

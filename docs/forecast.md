# Forecast

How the next bill is guessed. The website uses the same one: `electricity/predict.go` in `electricity-bill-predictor-go`.

## 1. Overview

Everything is in units per **day**, so a reading that came a week late does not look like using more. Five simple methods each make a guess:

| Method | Good for |
|---|---|
| Latest bills, each older one counting half | Something changed lately |
| The same, each older one counting 0.7 | Steady use |
| The middle one of the last six | One odd bill |
| The bill of the same time last year | Heating, cooling |
| Last year, moved by how use has changed since | Heating or cooling, and using more or less than then |

1. **Replay.** For each past bill, each method guesses it knowing only the bills before.
2. **Weigh.** The less a method missed on the last 12 bills, the more it counts. New methods start with a few average misses, so luck on one bill decides nothing.
3. **Days.** The result is multiplied by the days of a usual bill, the middle one of the last six. That also gives the date.
4. **Range.** From how far the whole thing was off on past bills. About 8 of 10 bills should land inside.

A bill of more than 1.8 times the usual is taken for a one-off and cut to that, except by the methods for last year. The units go through the [tariff](./tariff.md) of the expected date.

"Higher" or "lower than usual" on Home compares the last bill per day with the middle one of the six before it, from 10% on.

## 2. How good it is

Average miss, in percent of a usual bill, on made-up households: steady, seasonal, growing, falling, with a new appliance, and with one-off spikes. Half of them read their meter irregularly.

| Bills known | This | Go: trend line | Go: average of 3 |
|---|---|---|---|
| 3 | 18.3 | 24.4 | 18.8 |
| 6 | 17.8 | 20.3 | 17.6 |
| 12 | 16.9 | 19.7 | 16.7 |
| 14 | 15.2 | 19.8 | 16.7 |
| 26 | 14.3 | 19.4 | 16.6 |
| 26, seasonal households only | 13.7 | 27.3 | 24.7 |

- The trend line, which the website showed before, was the worst: a line through six bills follows chance.
- In the first year this is about as good as a plain average. The gain comes once there is a last year to look at.
- Part of every miss is chance that no method can know. `tests/forecast.test.ts` compares again on every run, with other households.

## 3. Keeping the Go version the same

`tests/forecast-cases.json` holds the app's answers for 42 histories and 96 bills. Both projects test against it. After changing the forecast or the tariff here: `npx tsx tests/makeForecastCases.ts`, copy the file to `electricity/testdata/` there, and change the Go code until its test passes.

## 4. Current Scope & Limitations

- Made-up households are not real ones. Home shows how far off the guesses were for the person's own bills.
- It knows no weather, holidays or plans.

## 5. Source Files Reference

* [src/core/forecast.ts](../src/core/forecast.ts)
* [src/data/readings.ts](../src/data/readings.ts): `nextBill`
* [tests/forecast.test.ts](../tests/forecast.test.ts), [tests/households.ts](../tests/households.ts)

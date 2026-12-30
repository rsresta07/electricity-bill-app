/** Writes what this app answers, so the Go version can prove it says the same. Run: npx tsx tests/makeForecastCases.ts */
import { writeFileSync } from "node:fs";
import { forecast } from "../src/core/forecast";
import { calculateBill, CAPACITIES } from "../src/core/tariff";
import { household, KINDS } from "./households";

const forecasts = KINDS.flatMap((kind, k) => [1, 2, 4, 7, 13, 25, 40].map((bills, n) => {
  const { past } = household(kind, bills, n % 2 === 0, 1000 * k + n + 1);
  return { past, want: forecast(past) };
}));
const bills = CAPACITIES.flatMap((amps) => ["2026-07-16", "2026-07-17", "2026-12-16"].flatMap((date) => [1, 20, 20.5, 50, 75.5, 150, 251, 400].map((units) => ({ amps, date, units, total: calculateBill(amps, units, date).total }))));
writeFileSync(process.argv[2] ?? "tests/forecast-cases.json", JSON.stringify({ forecasts, bills }) + "\n");

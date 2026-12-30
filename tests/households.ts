/** Made-up households, to compare ways to guess. The same `seed` always gives the same ones. */
import { addDays } from "../src/core/dates";
import type { Period } from "../src/core/forecast";

export const KINDS = ["steady", "seasonal", "growing", "falling", "new appliance", "one-off spikes"] as const;

function dice(seed: number) {
  let s = seed;
  const next = () => (s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32;
  return { next, normal: () => Math.sqrt(-2 * Math.log(next() + 1e-12)) * Math.cos(2 * Math.PI * next()) };
}

/** `bills` periods to learn from, and what really came next. */
export function household(kind: (typeof KINDS)[number], bills: number, late: boolean, seed: number) {
  const { next, normal } = dice(seed);
  for (let i = 0; i < 5; i++) next();
  const daily = 2 + next() * 6;
  const [a, b, c] = [next(), next(), next()];
  const level = (day: number) => {
    switch (kind) {
      case "steady": return 1;
      case "seasonal": return 1 + (0.2 + a * 0.35) * Math.cos((2 * Math.PI * (day - b * 365)) / 365.25);
      case "growing": return 1 + ((0.1 + a * 0.3) * day) / 365;
      case "falling": return Math.max(0.3, 1 - ((0.1 + a * 0.2) * day) / 365);
      case "new appliance": return day > bills * 30 * (0.3 + a * 0.6) ? (c < 0.5 ? 1.5 : 0.65) : 1;
      case "one-off spikes": return next() < 0.08 ? 1.9 : 1;
    }
  };
  const past: Period[] = [];
  let day = 0;
  for (let i = 0; i <= bills; i++) {
    const days = late ? Math.max(18, Math.round(30.4 + normal() * 5)) : 29 + Math.floor(next() * 3);
    const units = Math.max(1, Math.round(daily * days * level(day + days / 2) * (1 + 0.08 * normal())));
    past.push({ start: addDays("2020-01-01", day), end: addDays("2020-01-01", day + days), units });
    day += days;
  }
  return { real: past.pop()!.units, past, monthly: daily * 30 };
}

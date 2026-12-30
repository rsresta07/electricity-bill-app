/** Three years of a made-up home, for trying the app out: more use in winter, a little in summer, never quite the same. */
import { addDays, parts } from "../core/dates";
import type { Backup } from "./backup";

const BY_MONTH = [185, 165, 125, 95, 100, 115, 120, 115, 100, 95, 120, 165]; // units, January first
const LUCK = [4, -7, 9, -3, 12, -10, 2, 6, -5, 8, -12, 1, -4]; // percent; 13 of them, so no two years are alike

/** 37 readings, a month apart. The last one is five days before `today`. */
export function testReadings(today: string): Backup {
  const dates = Array.from({ length: 37 }, (_, i) => addDays(today, -5 - Math.round((36 - i) * 30.44) + (i % 5 === 2 ? 3 : 0)));
  let meter = 4210;
  return dates.map((date, i) => {
    if (i > 0) meter += Math.round(BY_MONTH[parts(date).month] * (1 + LUCK[i % LUCK.length] / 100) * (1 + i * 0.003));
    return { date, meter, amps: 15 };
  });
}

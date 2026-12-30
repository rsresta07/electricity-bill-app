/**
 * Guesses the next bill. Several simple methods each make a guess, and each counts for as much as it has been
 * right about this household's own past bills. Everything is in units per DAY, so a reading that came a week
 * late does not look like using more. How it was chosen: `docs/forecast.md`.
 */
import { daysBetween } from "./dates";

/** What was used between two readings. */
export interface Period { start: string; end: string; units: number }
/** `days`: how many days the next bill will cover. `ahead`: from the last reading to the middle of them. */
interface Next { days: number; ahead: number }
interface Day { units: number; days: number; ago: number }

const SPIKE = 1.8; // times the usual: more than this is taken for a one-off
const YEAR = 365.25;
const TESTED = 12; // past bills each method is judged on
const DOUBT = 3; // counts as this many average misses before a method has proved itself
const POWER = 3; // how strongly the better methods are preferred
const LONGEST = 36; // bills looked at

const mean = (v: number[]) => v.reduce((s, n) => s + n, 0) / v.length;
function median(v: number[]) {
  const s = [...v].sort((a, b) => a - b);
  const m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}
const rate = (d: Day) => d.units / d.days;
function rates(past: Day[]) {
  const all = past.map(rate);
  const limit = median(all) * SPIKE;
  return all.length < 3 || limit <= 0 ? all : all.map((r) => Math.min(r, limit));
}
/** Each older bill counts `keep` times as much as the one after it. */
function fading(v: number[], keep: number) {
  let total = 0;
  let weights = 0;
  v.forEach((r, i) => {
    const w = keep ** (v.length - 1 - i);
    total += r * w;
    weights += w;
  });
  return total / weights;
}

/** The bill of about a year before the next one, or null when there is none. */
function yearBefore(past: Day[], next: Next) {
  let best = -1;
  let nearest = 25; // days it may be off
  past.forEach((d, i) => {
    const off = Math.abs(d.ago + d.days / 2 + next.ahead - YEAR);
    if (off <= nearest) [best, nearest] = [i, off];
  });
  return best < 0 ? null : best;
}

type Method = (past: Day[], next: Next) => number | null;
const quick: Method = (past) => fading(rates(past), 0.5);
const usual: Method = (past) => median(past.slice(-6).map(rate));
const lastYear: Method = (past, next) => {
  const i = yearBefore(past, next);
  return i === null ? null : rate(past[i]);
};
const METHODS: Method[] = [
  quick,
  (past) => fading(rates(past), 0.7),
  usual,
  lastYear,
  // Last year, moved up or down by how use has changed since.
  (past, next) => {
    const i = yearBefore(past, next);
    if (!i) return null;
    const n = Math.min(3, i);
    const then = mean(past.slice(i - n, i).map(rate));
    return then > 0 ? rate(past[i]) * Math.min(2, Math.max(0.5, mean(rates(past.slice(-6)).slice(-n)) / then)) : null;
  },
];

/** The past as it looked before bill `t`. */
const before = (all: Day[], t: number): Day[] => all.slice(0, t).map((d) => ({ ...d, ago: d.ago - all[t].ago - all[t].days }));
const actual = (d: Day): Next => ({ days: d.days, ahead: d.days / 2 });

/** For each past bill from the third on: what each method would have said, knowing only the bills before it. */
function replay(all: Day[]) {
  return all.map((d, t) => (t < 2 ? null : METHODS.map((m) => m(before(all, t), actual(d)))));
}

/** Units per day, from the methods and how far off each was before bill `t`. */
function combine(all: Day[], said: ReturnType<typeof replay>, t: number, guesses: (number | null)[]) {
  const level = mean(all.slice(Math.max(0, t - 6), t).map(rate));
  const misses = METHODS.map((_, m) => {
    const out: number[] = [];
    for (let i = Math.max(2, t - TESTED); i < t; i++) {
      const guess = said[i]?.[m];
      if (guess != null) out.push(Math.abs(guess - rate(all[i])));
    }
    return out;
  });
  const typical = misses[1].length ? mean(misses[1]) : level * 0.15;
  let total = 0;
  let weights = 0;
  guesses.forEach((guess, m) => {
    if (guess === null) return;
    const miss = (misses[m].reduce((s, n) => s + n, 0) + DOUBT * typical) / (misses[m].length + DOUBT);
    const w = (miss + level * 0.02 + 1e-9) ** -POWER;
    total += w * guess;
    weights += w;
  });
  return total / weights;
}

export type Direction = "up" | "down" | "stable";
export interface Forecast {
  units: number;
  /** About 8 of 10 bills should land between these. */
  low: number;
  high: number;
  /** Days the next bill is expected to cover: the middle one of the last six. */
  days: number;
  /** The simple guesses next to it, over the same days. */
  recent: number;
  usual: number;
  lastYear: number | null;
  /** The last bill per day against the usual before it. Null with a single bill. */
  direction: Direction | null;
  /** How far off this would have been on past bills, in percent. Null until there are three to judge by. */
  missed: number | null;
}

/** Oldest first. Null when there is nothing to learn from yet. */
export function forecast(periods: Period[]): Forecast | null {
  if (!periods.length) return null;
  const last = periods[periods.length - 1].end;
  const all: Day[] = periods.slice(-LONGEST).map((p) => ({ units: p.units, days: Math.max(1, daysBetween(p.start, p.end)), ago: daysBetween(p.end, last) }));
  const days = Math.round(median(all.slice(-6).map((d) => d.days)));
  const next: Next = { days, ahead: days / 2 };
  const said = replay(all);
  const perDay = combine(all, said, all.length, METHODS.map((m) => m(all, next)));

  const misses: number[] = []; // share of the guess
  for (let t = Math.max(3, all.length - TESTED); t < all.length; t++) {
    const guess = combine(all, said, t, said[t]!);
    if (guess > 0) misses.push(Math.abs(rate(all[t]) - guess) / guess);
  }
  const known = misses.length >= 3;
  // Until enough is known, as if three more bills had been a fifth off.
  const spread = Math.sqrt((misses.reduce((s, m) => s + m * m, 0) + 3 * 0.2 ** 2) / (misses.length + 3)) * 1.45;

  const round = (n: number) => Math.round(n);
  const year = lastYear(all, next);
  const earlier = all.length > 1 ? median(all.slice(-7, -1).map(rate)) : null;
  const now = rate(all[all.length - 1]);
  return {
    units: round(perDay * days),
    low: round(perDay * days * Math.max(0, 1 - spread)),
    high: round(perDay * days * (1 + spread)),
    days,
    recent: round(quick(all, next)! * days),
    usual: round(usual(all, next)! * days),
    lastYear: year === null ? null : round(year * days),
    direction: earlier === null ? null : now > earlier * 1.1 ? "up" : now < earlier * 0.9 ? "down" : "stable",
    missed: known ? Math.round(100 * mean(misses)) : null,
  };
}

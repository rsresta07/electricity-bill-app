/**
 * What a number of units costs. The same rules as `electricity/calculator.go` and `db/seed.sql`.
 * Only the minimum fee differs: here it is also charged when nothing was used.
 */
export const CAPACITIES = [5, 15, 30, 60] as const;
export type Amps = (typeof CAPACITIES)[number];
export const isAmps = (n: number): n is Amps => (CAPACITIES as readonly number[]).includes(n);

interface Tariff {
  /** The first day it counts. A bill uses the tariff of the day its meter was read. */
  from: string;
  /** Last unit of each step and the price per unit in it. The first step has its price in `first`. */
  slabs: { to: number; rate: number }[];
  first: Record<Amps, number>;
  /** With 5 A the first step is free, but costs this much per unit as soon as more is used. */
  first5AAbove: number;
  /** Per step. That of the highest step reached is added once. */
  minFees: Record<Amps, number[]>;
  /** Tax on the price of the units above `above`. The minimum fee is not taxed. */
  vat?: { above: number; rate: number };
}

const SINCE_2021: Tariff = {
  from: "0000-01-01",
  slabs: [{ to: 20, rate: 0 }, { to: 30, rate: 6.5 }, { to: 50, rate: 8 }, { to: 100, rate: 9.5 }, { to: 250, rate: 9.5 }, { to: Infinity, rate: 11 }],
  first: { 5: 0, 15: 4, 30: 5, 60: 6 },
  first5AAbove: 3,
  minFees: {
    5: [30, 50, 50, 75, 100, 150],
    15: [50, 75, 75, 100, 125, 175],
    30: [75, 100, 100, 125, 150, 200],
    60: [125, 125, 125, 150, 200, 250],
  },
};
/**
 * Oldest first. WHEN PRICES CHANGE: add a tariff at the end, with the day it starts. Never edit one that is
 * there: bills are worked out from it each time, so old bills would change. A test guards the old ones.
 */
export const TARIFFS: Tariff[] = [
  SINCE_2021,
  { ...SINCE_2021, from: "2026-07-17", vat: { above: 50, rate: 0.05 } }, // 1 Shrawan 2083, budget of 2083/84
  { ...SINCE_2021, from: "2026-12-16", vat: { above: 150, rate: 0.01 } }, // 1 Poush 2083
];
export const tariffOn = (date: string, tariffs = TARIFFS) => tariffs.findLast((t) => t.from <= date) ?? tariffs[0];

export interface BillLine { from: number; to: number; units: number; rate: number; amount: number }
export interface Bill { units: number; lines: BillLine[]; energyCharge: number; minimumFee: number; /** What is taxed, and the tax on it. */ vat: { above: number; rate: number; taxed: number; amount: number } | null; total: number }

const round2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;

/** `date`: the day the meter was read. */
export function calculateBill(amps: Amps, units: number, date: string, tariffs = TARIFFS): Bill {
  const tariff = tariffOn(date, tariffs);
  const lines: BillLine[] = [];
  let from = 0;
  let highest = 0;
  tariff.slabs.forEach((slab, i) => {
    if (units > from) {
      const inSlab = Math.min(units, slab.to) - from;
      const rate = i > 0 ? slab.rate : amps === 5 && units > slab.to ? tariff.first5AAbove : tariff.first[amps];
      lines.push({ from, to: Math.min(units, slab.to), units: round2(inSlab), rate, amount: round2(inSlab * rate) });
      highest = i;
    }
    from = slab.to;
  });
  const energyCharge = round2(lines.reduce((sum, l) => sum + l.amount, 0));
  const minimumFee = tariff.minFees[amps][highest];
  let vat: Bill["vat"] = null;
  if (tariff.vat && units > tariff.vat.above) {
    const { above, rate } = tariff.vat;
    const taxed = round2(lines.reduce((sum, l) => sum + Math.max(0, l.to - Math.max(l.from, above)) * l.rate, 0));
    vat = { above, rate, taxed, amount: round2(taxed * rate) };
  }
  return { units, lines, energyCharge, minimumFee, vat, total: round2(energyCharge + minimumFee + (vat?.amount ?? 0)) };
}

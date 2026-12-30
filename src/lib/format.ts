// A space that never breaks, so an amount stays on one line.
export const formatNPR = (n: number) => `NPR\u00A0${n.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
export const formatNumber = (n: number) => n.toLocaleString("en-IN", { maximumFractionDigits: 2 });
export const formatUnits = (n: number) => `${formatNumber(n)} ${n === 1 ? "unit" : "units"}`;

/** What was typed as a number, or null when it isn't one of 0 or more. */
export function parseNumber(text: string): number | null {
  const plain = text.replace(/[,\s]/g, "");
  return /^(\d+\.?\d*|\.\d+)$/.test(plain) ? Math.round(Number(plain) * 100) / 100 : null;
}

import { Fact, Line } from "@/components/ui";
import type { Bill } from "@/core/tariff";
import { formatNPR, formatNumber } from "@/lib/format";

/** How a bill adds up. */
export function BillLines({ bill }: { bill: Bill }) {
  return (
    <>
      {bill.lines.map((l) => (
        <Fact key={l.from} label={`${formatNumber(l.units)} × ${formatNPR(l.rate)}`} note={l.from ? `Above ${l.from} units` : "First units"} value={formatNPR(l.amount)} />
      ))}
      <Fact label="Minimum fee" value={formatNPR(bill.minimumFee)} />
      {bill.vat ? <Fact label="VAT" note={`${formatNumber(bill.vat.rate * 100)}% on the units above ${bill.vat.above}`} value={formatNPR(bill.vat.amount)} /> : null}
      <Line />
      <Fact bold label="Total" value={formatNPR(bill.total)} />
    </>
  );
}

/** The tariff the app calculates with, so it can be compared with a real bill. */
import { useState } from "react";
import { Card, Fact, Screen, Txt } from "@/components/ui";
import { formatDate, localISO } from "@/core/dates";
import { TARIFFS, tariffOn, type Amps } from "@/core/tariff";
import { listReadings } from "@/data/readings";
import { AmpsPicker } from "@/features/AmpsPicker";
import { formatNPR } from "@/lib/format";
import { useData } from "@/store";

export default function Rates() {
  const last = useData(listReadings).at(-1);
  const [picked, setPicked] = useState<Amps | null>(null);
  const amps = picked ?? last?.amps ?? 5;
  const tariff = tariffOn(localISO(new Date()));
  return (
    <Screen>
      <Card>
        <AmpsPicker value={amps} onChange={setPicked} />
      </Card>
      <Card title="Price per unit" note={`Each unit costs the price of the step it falls in.${tariff === TARIFFS[0] ? "" : ` Counts since ${formatDate(tariff.from)}.`}`}>
        {tariff.slabs.map((slab, i) => {
          const from = i ? tariff.slabs[i - 1].to + 1 : 0;
          return <Fact key={slab.to} label={slab.to === Infinity ? `${from} units and more` : `${from} to ${slab.to} units`} note={`Minimum fee ${formatNPR(tariff.minFees[amps][i])}`} value={i ? formatNPR(slab.rate) : amps === 5 ? "Free" : formatNPR(tariff.first[amps])} />;
        })}
        {amps === 5 ? <Txt kind="small" color="mutedText">Above 20 units, the first 20 cost {formatNPR(tariff.first5AAbove)} each instead of being free.</Txt> : null}
        {tariff.vat ? <Txt kind="small" color="mutedText">VAT of {tariff.vat.rate * 100}% is added on the price of the units above {tariff.vat.above}.</Txt> : null}
        <Txt kind="small" color="mutedText">The minimum fee is added once, for the highest step you reach. If your bill shows other prices, the prices have changed and the app needs an update. Bills from before a change keep their old prices.</Txt>
      </Card>
    </Screen>
  );
}

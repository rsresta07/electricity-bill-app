import { useState } from "react";
import { Card, NumberField, Problem, Screen, Txt } from "@/components/ui";
import { AmpsPicker } from "@/features/AmpsPicker";
import { BillLines } from "@/features/BillLines";
import { formatNPR, parseNumber } from "@/lib/format";
import { localISO } from "@/core/dates";
import { calculateBill, type Amps } from "@/core/tariff";
import { listReadings } from "@/data/readings";
import { useData } from "@/store";

export default function CalculatorScreen() {
  const last = useData(listReadings).at(-1);
  const [text, setText] = useState("");
  const [picked, setPicked] = useState<Amps | null>(null);
  const amps = picked ?? last?.amps ?? 5;
  const units = parseNumber(text);
  const bill = units === null ? null : calculateBill(amps, units, localISO(new Date()));
  return (
    <Screen>
      <Card title="What would it cost?" note="Nothing you type here is saved.">
        <NumberField label="Units used (kWh)" placeholder="For example 120" value={text} onChange={setText} />
        <AmpsPicker value={amps} onChange={setPicked} />
        <Problem text={text.trim() && !bill ? "Enter a number, such as 120 or 120.5." : ""} />
      </Card>
      {bill ? (
        <Card>
          <Txt color="mutedText">The bill would be</Txt>
          <Txt kind="hero">{formatNPR(bill.total)}</Txt>
          <BillLines bill={bill} />
        </Card>
      ) : null}
    </Screen>
  );
}

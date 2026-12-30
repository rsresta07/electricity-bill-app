/** Add a reading, or change one when opened with an `id`. */
import { router, Stack, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Pressable } from "react-native";
import { DateField } from "@/components/DateField";
import { Trash2 } from "@/components/icons";
import { Button, Card, confirm, NumberField, Problem, Screen, Txt } from "@/components/ui";
import { formatDate, localISO } from "@/core/dates";
import { AmpsPicker } from "@/features/AmpsPicker";
import { BillLines } from "@/features/BillLines";
import { formatNumber, formatUnits, parseNumber } from "@/lib/format";
import { calculateBill, type Amps } from "@/core/tariff";
import { deleteReading, listReadings, saveReading } from "@/data/readings";
import { change, useData } from "@/store";

export default function ReadingScreen() {
  const id = Number(useLocalSearchParams<{ id?: string }>().id) || undefined;
  const readings = useData(listReadings);
  const old = readings.find((r) => r.id === id);
  const today = localISO(new Date());
  const [text, setText] = useState(old ? String(old.meter) : "");
  const [date, setDate] = useState(old?.date ?? today);
  const [amps, setAmps] = useState<Amps>(old?.amps ?? readings.at(-1)?.amps ?? 5);
  const [askAmps, setAskAmps] = useState(readings.length === 0);
  const [problem, setProblem] = useState("");

  const meter = parseNumber(text);
  const before = readings.filter((r) => r.date < date && r.id !== id).at(-1);
  const units = meter !== null && before && meter >= before.meter ? Math.round((meter - before.meter) * 100) / 100 : null;
  const leave = () => (router.canGoBack() ? router.back() : router.replace("/"));
  const finish = (error: string) => (error ? setProblem(error) : leave());

  return (
    <Screen>
      <Stack.Screen options={{ title: old ? "Change reading" : "Add a reading" }} />
      <Card>
        <NumberField label="Number on the meter (kWh)" placeholder={before ? `Last time ${formatNumber(before.meter)}` : "For example 4350"} value={text} onChange={(t) => { setText(t); setProblem(""); }} />
        <DateField label="Date of the reading" value={date} max={today} onChange={(d) => { setDate(d); setProblem(""); }} />
        {askAmps ? <AmpsPicker value={amps} onChange={setAmps} /> : (
          <Pressable accessibilityRole="button" accessibilityLabel={`Meter of ${amps} ampere. Change`} onPress={() => setAskAmps(true)} style={{ minHeight: 44, flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
            <Txt kind="small" color="mutedText">Meter of {amps} A</Txt>
            <Txt kind="small" bold color="accentText">Change</Txt>
          </Pressable>
        )}
      </Card>
      {units !== null && before ? (
        <Card title={`${formatUnits(units)} used`} note={`Since ${formatDate(before.date)}`}>
          <BillLines bill={calculateBill(amps, units, date)} />
        </Card>
      ) : null}
      <Problem text={problem} />
      <Button title={old ? "Save changes" : "Save reading"} onPress={() => finish(change((db) => saveReading(db, { id: old?.id, date, meter, amps }, today)))} />
      {old ? (
        <Button
          variant="destructive" icon={Trash2} title="Delete reading"
          onPress={() => confirm("Delete this reading?", "The bill after it is worked out again without it.", "Delete", () => finish(change((db) => deleteReading(db, old.id))))}
        />
      ) : null}
    </Screen>
  );
}

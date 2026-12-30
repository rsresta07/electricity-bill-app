import { router } from "expo-router";
import { View } from "react-native";
import { Minus, Plus, Save, TrendingDown, TrendingUp, Zap } from "@/components/icons";
import { Button, Card, Fact, Screen, Txt } from "@/components/ui";
import { UsageChart, type Bar } from "@/components/UsageChart";
import { addDays, formatDate, localISO, shortMonth } from "@/core/dates";
import type { Direction } from "@/core/forecast";
import { lastBackup } from "@/data/backup";
import { listReadings, nextBill, usages } from "@/data/readings";
import { formatNPR, formatUnits } from "@/lib/format";
import { useData } from "@/store";
import { space, useColors } from "@/theme";

const TREND = {
  up: { icon: TrendingUp, color: "warning", text: "Your last bill was higher than usual. Look for something you can switch off." },
  down: { icon: TrendingDown, color: "good", text: "Your last bill was lower than usual." },
  stable: { icon: Minus, color: "mutedText", text: "Your last bill was about as usual." },
} as const satisfies Record<Direction, object>;

export default function Home() {
  const c = useColors();
  const readings = useData(listReadings);
  const backup = useData(lastBackup);
  const next = nextBill(readings);

  if (!next) {
    const first = readings[0];
    return (
      <Screen>
        <Card>
          <Zap size={36} color={c.accent} />
          <Txt kind="title">{first ? "One more reading to go" : "See your next bill before it comes"}</Txt>
          <Txt color="mutedText">
            {first
              ? `Counting starts from your reading of ${formatDate(first.date)}. Add the next one when your meter is read again, and your bill and a guess for the one after appear here.`
              : "Type in the number on your electricity meter once per bill. With two readings the app works out your bill and guesses the next one. Older readings from past bills count too, and make the guess better."}
          </Txt>
        </Card>
        <Button title="Add a reading" icon={Plus} onPress={() => router.push("/reading")} />
      </Screen>
    );
  }

  const bars: Bar[] = usages(readings).slice(-6).map((u) => ({ key: String(u.id), label: shortMonth(u.date), name: `Reading of ${formatDate(u.date)}`, units: u.units, cost: u.bill.total }));
  bars.push({ key: "next", label: shortMonth(next.due), name: `Next bill, around ${formatDate(next.due)}`, units: next.units, cost: next.cost(next.units), guess: true });
  const trend = next.direction && TREND[next.direction];
  const noBackup = readings.length >= 3 && backup < addDays(localISO(new Date()), -60);

  return (
    <Screen>
      <Card style={{ backgroundColor: c.primary, gap: space.xs }}>
        <Txt color="onPrimary">Your next bill will likely be</Txt>
        <Txt kind="hero" color="onPrimary">{formatNPR(next.cost(next.units))}</Txt>
        <Txt color="onPrimary">For {formatUnits(next.units)}, around {formatDate(next.due)}</Txt>
        <Txt color="onPrimary">Most likely between {formatNPR(next.cost(next.low))} and {formatNPR(next.cost(next.high))}</Txt>
      </Card>
      <Card title="Units per bill">
        <UsageChart bars={bars} />
        {trend ? (
          <View style={{ flexDirection: "row", gap: space.sm, alignItems: "center" }}>
            <trend.icon size={20} color={c[trend.color]} />
            <Txt color={trend.color} style={{ flex: 1 }}>{trend.text}</Txt>
          </View>
        ) : null}
      </Card>
      <Card
        title="Where the guess comes from"
        note={next.missed === null ? "With more readings the app learns which of these fits you best." : `What was right for your past bills counts most. Past guesses were ${next.missed}% off on average.`}
      >
        <Fact label="Your latest bills" note={formatUnits(next.recent)} value={formatNPR(next.cost(next.recent))} />
        <Fact label="A usual bill" note={`The middle one of the last six: ${formatUnits(next.usual)}`} value={formatNPR(next.cost(next.usual))} />
        {next.lastYear === null ? null : <Fact label="Same time last year" note={`${formatUnits(next.lastYear)}, at today's prices`} value={formatNPR(next.cost(next.lastYear))} />}
      </Card>
      {noBackup ? (
        <Card title="Keep your readings safe" note="They are only on this phone. Save a copy somewhere else.">
          <Button variant="secondary" title="Save a backup" icon={Save} onPress={() => router.push("/backup")} />
        </Card>
      ) : null}
    </Screen>
  );
}

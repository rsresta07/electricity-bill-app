import { router } from "expo-router";
import { FlatList, Pressable, View } from "react-native";
import { ChevronRight, Plus, Save } from "@/components/icons";
import { Button, Card, Txt } from "@/components/ui";
import { formatDate } from "@/core/dates";
import { formatNPR, formatNumber, formatUnits } from "@/lib/format";
import { listReadings, usages } from "@/data/readings";
import { useData } from "@/store";
import { radius, space, useColors } from "@/theme";

export default function HistoryScreen() {
  const c = useColors();
  const readings = useData(listReadings);
  const used = new Map(usages(readings).map((u) => [u.id, u]));
  return (
    <FlatList
      style={{ backgroundColor: c.background }}
      contentContainerStyle={{ padding: space.lg, gap: space.sm }}
      data={[...readings].reverse()}
      keyExtractor={(r) => String(r.id)}
      ListEmptyComponent={
        <View style={{ gap: space.lg }}>
          <Card title="No readings yet" note="Add the number on your meter and it shows up here." />
          <Button title="Add a reading" icon={Plus} onPress={() => router.push("/reading")} />
        </View>
      }
      ListFooterComponent={<View style={{ paddingTop: space.sm }}><Button variant="secondary" title={readings.length ? "Save or restore a backup" : "Restore a backup"} icon={Save} onPress={() => router.push("/backup")} /></View>}
      renderItem={({ item }) => {
        const u = used.get(item.id);
        return (
          <Pressable
            accessibilityRole="button" accessibilityHint="Opens the reading to change or delete it"
            onPress={() => router.push({ pathname: "/reading", params: { id: item.id } })}
            style={({ pressed }) => ({ flexDirection: "row", alignItems: "center", gap: space.md, minHeight: 72, padding: space.lg, borderRadius: radius.input, backgroundColor: pressed ? c.accentSoft : c.card })}
          >
            <View style={{ flex: 1, gap: 2 }}>
              <Txt bold>{formatDate(item.date)}</Txt>
              <Txt kind="small" color="mutedText">Meter at {formatNumber(item.meter)}, {item.amps} A</Txt>
            </View>
            <View style={{ alignItems: "flex-end", gap: 2 }}>
              <Txt bold>{u ? formatNPR(u.bill.total) : "Start"}</Txt>
              {u ? <Txt kind="small" color="mutedText">{formatUnits(u.units)}</Txt> : null}
            </View>
            <ChevronRight size={18} color={c.mutedText} />
          </Pressable>
        );
      }}
    />
  );
}

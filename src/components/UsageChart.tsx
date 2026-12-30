/** Units per bill as bars, with the guess for the next one last. A tap picks a bar; History has the same figures as a list. */
import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { formatNPR, formatNumber, formatUnits } from "@/lib/format";
import { space, useColors } from "@/theme";
import { Txt } from "./ui";

export interface Bar { key: string; label: string; name: string; units: number; cost: number; guess?: boolean }
const HEIGHT = 140;

export function UsageChart({ bars }: { bars: Bar[] }) {
  const c = useColors();
  const [key, setKey] = useState("");
  const picked = bars.find((b) => b.key === key) ?? bars[bars.length - 1];
  const top = Math.max(1, ...bars.map((b) => b.units));
  const look = (guess?: boolean) => (guess ? { backgroundColor: c.primary, borderColor: c.primaryEdge, borderWidth: 1 } : { backgroundColor: c.accent });
  return (
    <View style={{ gap: space.md }}>
      <View accessibilityLiveRegion="polite">
        <Txt kind="small" color="mutedText">{picked.name}</Txt>
        <Txt kind="title">{picked.guess ? "Likely " : ""}{formatUnits(picked.units)}, {formatNPR(picked.cost)}</Txt>
      </View>
      <View style={{ flexDirection: "row" }}>
        {bars.map((b) => {
          const on = b === picked;
          return (
            <Pressable key={b.key} accessibilityRole="button" accessibilityState={{ selected: on }} accessibilityLabel={`${b.name}: ${b.guess ? "likely " : ""}${formatUnits(b.units)}, ${formatNPR(b.cost)}`} onPress={() => setKey(b.key)} style={{ flex: 1 }}>
              <View style={[s.plot, { borderColor: c.input }]}>
                {on || b.guess ? <Txt kind="small" bold={on} lines={1}>{formatNumber(Math.round(b.units))}</Txt> : null}
                <View style={[s.bar, { height: Math.max(2, (b.units / top) * HEIGHT) }, look(b.guess)]} />
              </View>
              <Txt kind="small" bold={on} color={on ? "foreground" : "mutedText"} lines={1} style={{ textAlign: "center", marginTop: space.xs }}>{b.label}</Txt>
            </Pressable>
          );
        })}
      </View>
      <View style={{ flexDirection: "row", gap: space.lg }}>
        {[false, true].map((guess) => (
          <View key={String(guess)} style={{ flexDirection: "row", alignItems: "center", gap: space.sm }}>
            <View style={[{ width: 12, height: 12, borderRadius: 3 }, look(guess)]} />
            <Txt kind="small" color="mutedText">{guess ? "Likely next" : "Used"}</Txt>
          </View>
        ))}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  plot: { height: HEIGHT + 24, justifyContent: "flex-end", alignItems: "center", borderBottomWidth: 1 },
  bar: { width: "60%", maxWidth: 32, borderTopLeftRadius: 4, borderTopRightRadius: 4 },
});

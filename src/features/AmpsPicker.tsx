import { Pressable, View } from "react-native";
import { Labeled, Txt } from "@/components/ui";
import { CAPACITIES, type Amps } from "@/core/tariff";
import { radius, space, useColors } from "@/theme";

export function AmpsPicker({ value, onChange }: { value: Amps; onChange: (amps: Amps) => void }) {
  const c = useColors();
  return (
    <Labeled label="Capacity of your meter (on your bill)">
      <View style={{ flexDirection: "row", gap: space.sm }} accessibilityRole="radiogroup">
        {CAPACITIES.map((a) => {
          const on = a === value;
          return (
            <Pressable key={a} accessibilityRole="radio" accessibilityState={{ checked: on }} accessibilityLabel={`${a} ampere`} onPress={() => onChange(a)} style={{ flex: 1, minHeight: 48, borderWidth: 1, borderRadius: radius.pill, alignItems: "center", justifyContent: "center", backgroundColor: on ? c.accentSoft : c.background, borderColor: on ? c.accent : c.input }}>
              <Txt bold={on} color={on ? "accentText" : "foreground"}>{a} A</Txt>
            </Pressable>
          );
        })}
      </View>
    </Labeled>
  );
}

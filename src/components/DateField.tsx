/** A date with a calendar that opens under it. Days after `max` can't be chosen. */
import { useState } from "react";
import { Keyboard, Pressable, StyleSheet, View } from "react-native";
import { daysIn, firstWeekday, formatDate, iso, monthTitle, parts } from "@/core/dates";
import { radius, space, useColors } from "@/theme";
import { CalendarDays, ChevronLeft, ChevronRight } from "./icons";
import { IconButton, Labeled, Txt } from "./ui";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function DateField({ label, value, max, onChange }: { label: string; value: string; max: string; onChange: (date: string) => void }) {
  const c = useColors();
  const [open, setOpen] = useState(false);
  const [shown, setShown] = useState(parts(value));
  const { year, month } = shown;
  const move = (by: number) => setShown({ year: year + Math.floor((month + by) / 12), month: (month + by + 12) % 12, day: 1 });
  const cells: (number | null)[] = [...Array(firstWeekday(year, month)).fill(null), ...Array.from({ length: daysIn(year, month) }, (_, i) => i + 1)];
  while (cells.length % 7) cells.push(null);
  return (
    <Labeled label={label}>
      <Pressable
        accessibilityRole="button" accessibilityLabel={`${label}: ${formatDate(value)}`} accessibilityState={{ expanded: open }}
        onPress={() => { Keyboard.dismiss(); setShown(parts(value)); setOpen(!open); }}
        style={[s.field, { backgroundColor: c.background, borderColor: open ? c.accent : c.input }]}
      >
        <Txt kind="value">{formatDate(value)}</Txt>
        <CalendarDays size={20} color={c.accent} />
      </Pressable>
      {open ? (
        <View>
          <View style={s.head}>
            <IconButton icon={ChevronLeft} label="Earlier month" onPress={() => move(-1)} />
            <Txt bold>{monthTitle(year, month)}</Txt>
            <IconButton icon={ChevronRight} label="Later month" disabled={iso(year, month, daysIn(year, month)) >= max} onPress={() => move(1)} />
          </View>
          <View style={s.week}>{WEEKDAYS.map((d) => <Txt key={d} kind="small" color="mutedText" style={s.weekday}>{d}</Txt>)}</View>
          {Array.from({ length: cells.length / 7 }, (_, w) => (
            <View key={w} style={s.week}>
              {cells.slice(w * 7, w * 7 + 7).map((day, i) => {
                if (!day) return <View key={i} style={s.day} />;
                const date = iso(year, month, day);
                const on = date === value;
                const late = date > max;
                return (
                  <Pressable
                    key={i} disabled={late} accessibilityRole="button" accessibilityLabel={formatDate(date)} accessibilityState={{ selected: on, disabled: late }}
                    onPress={() => { onChange(date); setOpen(false); }}
                    style={({ pressed }) => [s.day, { opacity: late ? 0.35 : 1, backgroundColor: on ? c.primary : pressed ? c.accentSoft : undefined }]}
                  >
                    <Txt bold={on} color={on ? "onPrimary" : "foreground"}>{day}</Txt>
                  </Pressable>
                );
              })}
            </View>
          ))}
        </View>
      ) : null}
    </Labeled>
  );
}

const s = StyleSheet.create({
  field: { minHeight: 56, borderWidth: 1, borderRadius: radius.input, paddingHorizontal: space.lg, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  head: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  week: { flexDirection: "row" },
  weekday: { flex: 1, textAlign: "center" },
  day: { flex: 1, height: 44, borderRadius: radius.input, alignItems: "center", justifyContent: "center" },
});

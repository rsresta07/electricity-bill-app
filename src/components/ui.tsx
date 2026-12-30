/** The building blocks every screen is made of. */
import { useState, type ReactNode } from "react";
import {
  Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View,
  type StyleProp, type TextStyle, type ViewStyle,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { radius, space, useColors, type ColorName } from "@/theme";
import { CircleAlert, type LucideIcon } from "./icons";

const TEXT = {
  hero: { fontSize: 36, fontWeight: "700", letterSpacing: -0.8 },
  title: { fontSize: 17, fontWeight: "700" },
  value: { fontSize: 20, fontWeight: "600" },
  body: { fontSize: 15 },
  small: { fontSize: 13 },
} as const satisfies Record<string, TextStyle>;

export function Txt({ kind = "body", color = "foreground", bold, lines, style, children }: { kind?: keyof typeof TEXT; color?: ColorName; bold?: boolean; lines?: number; style?: StyleProp<TextStyle>; children: ReactNode }) {
  const c = useColors();
  return <Text numberOfLines={lines} style={[TEXT[kind], { color: c[color], fontVariant: ["tabular-nums"] }, bold && { fontWeight: "700" }, style]}>{children}</Text>;
}

export function Screen({ children }: { children: ReactNode }) {
  const { bottom } = useSafeAreaInsets();
  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: useColors().background }} behavior="padding" keyboardVerticalOffset={90}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: space.lg, paddingBottom: bottom + space.xl, gap: space.lg }}>{children}</ScrollView>
    </KeyboardAvoidingView>
  );
}

export function Card({ title, note, children, style }: { title?: string; note?: string; children?: ReactNode; style?: StyleProp<ViewStyle> }) {
  return (
    <View style={[s.card, { backgroundColor: useColors().card }, style]}>
      {title ? (
        <View style={{ gap: 2 }}>
          <Txt kind="title">{title}</Txt>
          {note ? <Txt kind="small" color="mutedText">{note}</Txt> : null}
        </View>
      ) : null}
      {children}
    </View>
  );
}

/** Name on the left, figure on the right. */
export function Fact({ label, note, value, bold }: { label: string; note?: string; value: string; bold?: boolean }) {
  return (
    <View style={s.between}>
      <View style={{ flex: 1 }}>
        <Txt bold={bold}>{label}</Txt>
        {note ? <Txt kind="small" color="mutedText">{note}</Txt> : null}
      </View>
      <Txt bold={bold}>{value}</Txt>
    </View>
  );
}
export const Line = () => <View style={{ height: 1, backgroundColor: useColors().border }} />;

export function Button({ title, icon: Icon, variant = "primary", onPress }: { title: string; icon?: LucideIcon; variant?: "primary" | "secondary" | "destructive"; onPress: () => void }) {
  const c = useColors();
  const { color, rest, pressed: down } = ({
    primary: { color: "onPrimary", rest: "primary", pressed: "primaryPressed" },
    secondary: { color: "accentText", rest: "accentSoft", pressed: "border" },
    destructive: { color: "destructive", rest: null, pressed: "destructiveSoft" },
  } as const)[variant];
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [s.button, { backgroundColor: pressed ? c[down] : rest ? c[rest] : undefined }]}>
      {Icon ? <Icon size={20} color={c[color]} /> : null}
      <Txt bold color={color} style={{ fontSize: 16 }}>{title}</Txt>
    </Pressable>
  );
}

export function IconButton({ icon: Icon, label, disabled, onPress }: { icon: LucideIcon; label: string; disabled?: boolean; onPress: () => void }) {
  const c = useColors();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ disabled }} disabled={disabled} onPress={onPress} style={({ pressed }) => [s.icon, { opacity: disabled ? 0.3 : 1, backgroundColor: pressed ? c.accentSoft : undefined }]}>
      <Icon size={22} color={c.foreground} />
    </Pressable>
  );
}

/** Space for the name of a field, above what is in it. */
export function Labeled({ label, children }: { label: string; children: ReactNode }) {
  return <View style={{ gap: space.sm }}><Txt kind="small" color="mutedText">{label}</Txt>{children}</View>;
}

export function NumberField({ label, value, onChange, placeholder }: { label: string; value: string; onChange: (text: string) => void; placeholder?: string }) {
  const c = useColors();
  const [focused, setFocused] = useState(false);
  return (
    <Labeled label={label}>
      <TextInput
        accessibilityLabel={label} value={value} onChangeText={onChange} placeholder={placeholder} placeholderTextColor={c.mutedText}
        inputMode="decimal" maxLength={12} selectTextOnFocus onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
        style={[s.field, TEXT.value, { color: c.foreground, backgroundColor: c.background, borderColor: focused ? c.accent : c.input }, Platform.OS === "web" && ({ outlineStyle: "none" } as object)]}
      />
    </Labeled>
  );
}

export function Problem({ text }: { text: string }) {
  const c = useColors();
  return text ? (
    <View accessibilityRole="alert" style={[s.problem, { backgroundColor: c.destructiveSoft }]}>
      <CircleAlert size={20} color={c.destructive} />
      <Txt color="destructive" style={{ flex: 1 }}>{text}</Txt>
    </View>
  ) : null;
}

export function confirm(title: string, text: string, action: string, onYes: () => void) {
  // The browser preview has no Alert.
  if (Platform.OS === "web") {
    if (window.confirm(`${title}\n${text}`)) onYes();
    return;
  }
  Alert.alert(title, text, [{ text: "Cancel", style: "cancel" }, { text: action, style: "destructive", onPress: onYes }]);
}

const s = StyleSheet.create({
  card: { borderRadius: radius.card, padding: space.xl, gap: space.md },
  between: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: space.md },
  button: { minHeight: 52, borderRadius: radius.pill, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: space.sm, paddingHorizontal: space.xl },
  icon: { width: 44, height: 44, borderRadius: radius.pill, alignItems: "center", justifyContent: "center" },
  field: { minHeight: 56, borderWidth: 1, borderRadius: radius.input, paddingHorizontal: space.lg },
  problem: { flexDirection: "row", gap: space.sm, padding: space.md, borderRadius: radius.input },
});

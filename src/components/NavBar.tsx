/** The bar at the bottom of every page, with + in the middle. Drawn once, in `app/_layout.tsx`. */
import { usePathname, useRouter } from "expo-router";
import { Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/theme";
import { Calculator, History, House, Plus, Receipt, type LucideIcon } from "./icons";
import { Txt } from "./ui";

const LEFT = [{ href: "/", label: "Home", icon: House }, { href: "/history", label: "History", icon: History }] as const;
const RIGHT = [{ href: "/calculator", label: "Calculator", icon: Calculator }, { href: "/rates", label: "Rates", icon: Receipt }] as const;

export function NavBar() {
  const c = useColors();
  const router = useRouter();
  const path = usePathname();
  const { bottom } = useSafeAreaInsets();
  if (path === "/reading") return null; // the form uses the whole screen
  const item = (t: (typeof LEFT)[number] | (typeof RIGHT)[number]) => <Item key={t.href} icon={t.icon} label={t.label} active={path === t.href} onPress={() => router.dismissTo(t.href)} />;
  return (
    <View style={{ flexDirection: "row", height: 64 + bottom, paddingBottom: bottom, backgroundColor: c.card }}>
      {LEFT.map(item)}
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
        <Pressable
          accessibilityRole="button" accessibilityLabel="Add a reading" onPress={() => router.push("/reading")}
          style={({ pressed }) => ({ width: 48, height: 48, borderRadius: 24, backgroundColor: c.primary, alignItems: "center", justifyContent: "center", transform: [{ scale: pressed ? 0.95 : 1 }] })}
        >
          <Plus size={24} color={c.onPrimary} />
        </Pressable>
      </View>
      {RIGHT.map(item)}
    </View>
  );
}

function Item({ icon: Icon, label, active, onPress }: { icon: LucideIcon; label: string; active: boolean; onPress: () => void }) {
  const c = useColors();
  const color = active ? "accentText" : "mutedText";
  return (
    <Pressable accessibilityRole="tab" accessibilityState={{ selected: active }} onPress={onPress} style={({ pressed }) => ({ flex: 1, alignItems: "center", justifyContent: "center", gap: 4, opacity: pressed ? 0.6 : 1 })}>
      <Icon size={20} color={c[color]} />
      <Txt color={color} lines={1} style={{ fontSize: 11, fontWeight: active ? "700" : "500" }}>{label}</Txt>
    </Pressable>
  );
}

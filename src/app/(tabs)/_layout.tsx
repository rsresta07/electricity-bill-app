/** The pages in the bar. `Tabs` keeps each one as you left it. The bar itself is our own `NavBar`, drawn in `app/_layout.tsx`. */
import { Tabs } from "expo-router/js-tabs";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const BAR = 44; // low, because the bar below already says which page this is

export default function TabsLayout() {
  const { top } = useSafeAreaInsets();
  return (
    <Tabs tabBar={() => null} screenOptions={{ headerShadowVisible: false, headerStyle: { height: top + BAR }, headerTitleStyle: { fontSize: 18, fontWeight: "700" } }}>
      <Tabs.Screen name="index" options={{ title: "Home" }} />
      <Tabs.Screen name="history" options={{ title: "History" }} />
      <Tabs.Screen name="calculator" options={{ title: "Calculator" }} />
      <Tabs.Screen name="rates" options={{ title: "Rates" }} />
    </Tabs>
  );
}

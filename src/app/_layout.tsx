/** The frame around every screen. Expo Router starts here. */
import { DarkTheme, DefaultTheme, ThemeProvider } from "expo-router";
import { Stack } from "expo-router/stack";
import { StatusBar } from "expo-status-bar";
import { setBackgroundColorAsync } from "expo-system-ui";
import { useEffect } from "react";
import { useColorScheme, View } from "react-native";
import { NavBar } from "@/components/NavBar";
import { useColors } from "@/theme";

// Expo Router shows this when a screen throws.
export { Crash as ErrorBoundary } from "@/features/Crash";

export default function RootLayout() {
  const c = useColors();
  const base = useColorScheme() === "dark" ? DarkTheme : DefaultTheme;
  // Behind everything the app draws, or white shows in dark mode while pages slide.
  useEffect(() => void setBackgroundColorAsync(c.background), [c.background]);
  return (
    <ThemeProvider value={{ ...base, colors: { ...base.colors, background: c.background, card: c.background, text: c.foreground, primary: c.accentText, border: c.border } }}>
      <StatusBar style="auto" />
      <View style={{ flex: 1, backgroundColor: c.background }}>
        <Stack screenOptions={{ headerShadowVisible: false, headerTitleStyle: { fontSize: 18, fontWeight: "700" } }}>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="reading" options={{ presentation: "modal", title: "Add a reading" }} />
          <Stack.Screen name="backup" options={{ title: "Backup" }} />
        </Stack>
      </View>
      <NavBar />
    </ThemeProvider>
  );
}

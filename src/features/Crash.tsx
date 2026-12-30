/** Shown instead of the app when a screen can't be drawn, so the app never just closes. */
import { View } from "react-native";
import { Button, Txt } from "@/components/ui";
import { space, useColors } from "@/theme";

export function Crash({ error, retry }: { error: Error; retry: () => Promise<void> }) {
  return (
    <View style={{ flex: 1, justifyContent: "center", padding: space.xl, gap: space.lg, backgroundColor: useColors().background }}>
      <Txt kind="title">Something went wrong</Txt>
      <Txt>Your readings are still on this phone.</Txt>
      <Button title="Try again" onPress={() => void retry()} />
      <Txt kind="small" color="mutedText">{error.message}</Txt>
    </View>
  );
}

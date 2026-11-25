import { Stack } from "expo-router";

export default function RootLayout() {
  return (
    // Tabs sit inside a stack so "New voice-over" can open over them as a modal
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="new" options={{ presentation: "modal" }} />
    </Stack>
  );
}

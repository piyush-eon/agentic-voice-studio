import { ClerkProvider, useAuth } from "@clerk/expo";
import { tokenCache } from "@clerk/expo/token-cache";
import { QueryClientProvider } from "@tanstack/react-query";
import { setAudioModeAsync } from "expo-audio";
import { Stack } from "expo-router";
import { GestureHandlerRootView } from "react-native-gesture-handler";

import { queryClient } from "@/lib/query/client";

import "@/global.css";

// Play voice-overs even when the iPhone's silent switch is on, like any audio app
setAudioModeAsync({ playsInSilentMode: true }).catch(() => {});

const publishableKey = process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY!;

if (!publishableKey) {
  throw new Error("Add EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY to the .env file");
}

export default function RootLayout() {
  return (
    // Swipe gestures (swipe to delete) need this at the root
    <GestureHandlerRootView style={{ flex: 1 }}>
      {/* Server data cache for every screen; Settings clears it on sign out */}
      <QueryClientProvider client={queryClient}>
        <ClerkProvider publishableKey={publishableKey} tokenCache={tokenCache}>
          <RootNavigator />
        </ClerkProvider>
      </QueryClientProvider>
    </GestureHandlerRootView>
  );
}

function RootNavigator() {
  const { isLoaded, isSignedIn } = useAuth();

  // Wait until Clerk has read the saved session, so signed-in users don't see the sign-in screen flash
  if (!isLoaded) return null;

  return (
    // Tabs sit inside a stack so "New voice-over" can open over them as a modal
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Protected guard={isSignedIn}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="new" options={{ presentation: "modal" }} />
        <Stack.Screen name="settings" options={{ presentation: "modal" }} />
        <Stack.Screen name="generation/[id]" options={{ presentation: "modal" }} />
        <Stack.Screen name="clone" options={{ presentation: "modal" }} />
        <Stack.Screen
          name="record"
          options={{ presentation: "formSheet", sheetAllowedDetents: "fitToContents", sheetGrabberVisible: true }}
        />
        {/* Native sheets sized to their content */}
        <Stack.Screen
          name="edit-profile"
          options={{ presentation: "formSheet", sheetAllowedDetents: "fitToContents", sheetGrabberVisible: true }}
        />
        <Stack.Screen
          name="enable-biometrics"
          options={{ presentation: "formSheet", sheetAllowedDetents: "fitToContents", sheetGrabberVisible: true }}
        />
      </Stack.Protected>

      <Stack.Protected guard={!isSignedIn}>
        <Stack.Screen name="sign-in" />
      </Stack.Protected>
    </Stack>
  );
}

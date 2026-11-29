import { ClerkProvider, useAuth } from "@clerk/expo";
import { tokenCache } from "@clerk/expo/token-cache";
import { QueryClientProvider } from "@tanstack/react-query";
import { setAudioModeAsync } from "expo-audio";
import { Image } from "expo-image";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect, useState } from "react";
import { View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";

import { queryClient } from "@/lib/query/client";

import "@/global.css";

// The splash shows for at least this long, so it doesn't just flash when the session loads quickly
const MIN_SPLASH_MS = 800;

// Keep the splash (the "timbr" wordmark) up until Clerk has read the saved session, then fade it out
SplashScreen.preventAutoHideAsync().catch(() => {});
SplashScreen.setOptions({ duration: 300, fade: true });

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
  const [shownLongEnough, setShownLongEnough] = useState(false);
  const ready = isLoaded && shownLongEnough;

  // The native splash hands over to the same picture below straight away
  useEffect(() => {
    SplashScreen.hide();
    const timer = setTimeout(() => setShownLongEnough(true), MIN_SPLASH_MS);
    return () => clearTimeout(timer);
  }, []);

  // Wait until Clerk has read the saved session, so signed-in users don't see the sign-in screen flash.
  // Meanwhile the same picture as the native splash (app.json), so a build shows no jump, and Expo Go,
  // which shows its own loading screen instead of the native splash, still gets the splash.
  if (!ready) {
    return (
      <View className="flex-1 items-center justify-center bg-background">
        <Image source={require("@/assets/brand/wordmark/wordmark-blue.png")} style={{ width: 200, aspectRatio: 617 / 240 }} />
      </View>
    );
  }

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

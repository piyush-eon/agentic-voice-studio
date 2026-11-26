import { ClerkProvider, useAuth } from "@clerk/expo";
import { tokenCache } from "@clerk/expo/token-cache";
import { QueryClientProvider } from "@tanstack/react-query";
import { Stack } from "expo-router";

import { queryClient } from "@/lib/query/client";

import "@/global.css";

const publishableKey = process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY!;

if (!publishableKey) {
  throw new Error("Add EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY to the .env file");
}

export default function RootLayout() {
  return (
    // Server data cache for every screen; Settings clears it on sign out
    <QueryClientProvider client={queryClient}>
      <ClerkProvider publishableKey={publishableKey} tokenCache={tokenCache}>
        <RootNavigator />
      </ClerkProvider>
    </QueryClientProvider>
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

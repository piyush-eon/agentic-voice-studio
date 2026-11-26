import { focusManager, onlineManager, QueryClient } from "@tanstack/react-query";
import * as Network from "expo-network";
import { AppState, Platform } from "react-native";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 1,
    },
  },
});

// On the web TanStack already listens to window focus and online events. The web build is also
// rendered on the server, where there's no window, so these phone listeners stay native-only.
if (Platform.OS !== "web") {
  // React Native has no window focus, so refetch stale queries when the app comes back to the foreground
  focusManager.setEventListener((setFocused) => {
    const subscription = AppState.addEventListener("change", (state) => setFocused(state === "active"));
    return () => subscription.remove();
  });

  // Pause queries while offline and retry them as soon as the phone reconnects
  onlineManager.setEventListener((setOnline) => {
    const subscription = Network.addNetworkStateListener((state) => setOnline(!!state.isConnected));
    return () => subscription.remove();
  });
}

import { useAuth, useUser } from "@clerk/expo";
import { isSessionTransferError, openInBrowser, prepareSessionTransfer } from "@clerk/expo/native-to-web";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import Constants from "expo-constants";
import * as Linking from "expo-linking";
import * as WebBrowser from "expo-web-browser";
import { Alert, AppState, Platform } from "react-native";

import { messageFor } from "@/lib/errors";
import { queryKeys } from "@/lib/query/keys";

// Clerk's checkout only runs on the web, so upgrading opens the web build of src/app/upgrade.web.tsx.
// In development the Expo dev server serves it on the laptop's IP; a real launch would set
// EXPO_PUBLIC_UPGRADE_URL to a hosted copy.
function upgradePageUrl() {
  if (process.env.EXPO_PUBLIC_UPGRADE_URL) return process.env.EXPO_PUBLIC_UPGRADE_URL;
  const host = Constants.expoConfig?.hostUri;
  return host ? `http://${host}/upgrade` : null;
}

// Resolves the next time the app comes back to the foreground
function nextTimeAppIsActive() {
  return new Promise<void>((resolve) => {
    const subscription = AppState.addEventListener("change", (state) => {
      if (state !== "active") return;
      subscription.remove();
      resolve();
    });
  });
}

// A mutation, so buttons get isPending for their spinner; a failure shows an alert by itself.
// upgrade.mutate() opens the plans; upgrade.mutate({ manage: true }) opens Clerk's Billing page to
// cancel or change Pro.
export function useUpgrade() {
  const { getToken } = useAuth();
  const { user } = useUser();
  const queryClient = useQueryClient();

  const open = async (manage: boolean) => {
    const page = upgradePageUrl();
    if (!page) throw new Error("Couldn't find the upgrade page. Start the app with npx expo start.");

    // The page sends the browser here after checkout, which closes the sheet.
    // timbr://settings in a development build, exp://…/--/settings in Expo Go.
    const returnUrl = Linking.createURL("settings");
    const destination = `${page}?return=${encodeURIComponent(returnUrl)}${manage ? "&manage=1" : ""}`;

    try {
      // Clerk's Native to Web SSO opens the page already signed in as the app's user
      if (Platform.OS === "android") {
        // Chrome Custom Tabs can't redeem the sign-in link, so Android uses the system browser
        await openInBrowser({ destination });
        await nextTimeAppIsActive();
      } else {
        // A one-time link, valid for 60 seconds, opened in an in-app browser sheet
        const transfer = await prepareSessionTransfer({ destination, presentation: "browser" });
        await WebBrowser.openAuthSessionAsync(transfer.url, returnUrl);
      }
    } catch (error) {
      if (isSessionTransferError(error) && error.code === "feature_not_enabled") {
        throw new Error("Turn on Native to Web SSO in the Clerk Dashboard, under Native applications.");
      }
      throw error;
    }

    // Fetch a fresh session token so has({ plan: "pro" }) sees the new plan
    await getToken({ skipCache: true });
    await user?.reload();
    await queryClient.invalidateQueries({ queryKey: queryKeys.subscription(user?.id) });
  };

  return useMutation({
    mutationFn: (options: { manage?: boolean } | void) => open(!!(options && options.manage)),
    onError: (error) => Alert.alert("Couldn't open the plans", messageFor(error)),
  });
}

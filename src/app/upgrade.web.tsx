import { PricingTable, UserProfile } from "@clerk/expo/web";
import { useLocalSearchParams } from "expo-router";
import { useEffect } from "react";
import { Pressable, ScrollView, Text } from "react-native";

import { Wordmark } from "@/components/wordmark";
import colors from "@/constants/colors";

// Only send the browser back into the app (timbr:// or Expo Go's exp://), never to another site
function appLink(url?: string) {
  return url && /^(timbr|exps?):\/\//.test(url) ? url : undefined;
}

// Opened from Settings in a browser (see hooks/use-upgrade.ts). Clerk's Native to Web SSO signs the
// app's user in on the way here; if that fails, Clerk adds __clerk_status and __clerk_error_code.
export default function Upgrade() {
  const params = useLocalSearchParams<{
    return?: string;
    manage?: string;
    __clerk_status?: string;
    __clerk_error_code?: string;
  }>();
  const backToApp = appLink(params.return);
  const signInFailed = params.__clerk_status === "session_transfer_failed";
  // "Manage subscription" opens Clerk's profile on its Billing page, where Pro can be cancelled or changed
  const manage = params.manage === "1";
  const appearance = { variables: { colorPrimary: colors.button, fontFamily: "inherit" } };

  useEffect(() => {
    // UserProfile keeps its pages in the URL hash; start on Billing instead of Account
    if (manage && !window.location.hash) window.location.hash = "/billing";
  }, [manage]);

  return (
    <ScrollView className="flex-1 bg-background" contentContainerClassName="mx-auto w-full max-w-[760px] gap-5 px-4 py-10">
      <Wordmark height={32} color={colors.ink} />
      <Text className="text-[28px] font-extrabold tracking-[-0.4px] text-ink">
        {manage ? "Your subscription" : "Pick your plan"}
      </Text>
      <Text className="text-[15px] text-muted">
        {manage
          ? "Cancel or switch your plan, update your card and see invoices. A cancelled plan stays active until the end of the period you paid for."
          : "Billing by Clerk. In development, pay with Stripe's test card 4242 4242 4242 4242, any future date and any CVC."}
      </Text>

      {signInFailed && (
        <Text className="rounded-button bg-warn-soft p-3 text-sm text-warn">
          We couldn&apos;t sign you in automatically ({params.__clerk_error_code ?? "unknown error"}). Go back to
          Timbr and tap Upgrade again, or sign in with the same email you use in the app.
        </Text>
      )}

      {manage ? (
        <UserProfile routing="hash" appearance={appearance} />
      ) : (
        <PricingTable for="user" newSubscriptionRedirectUrl={backToApp} appearance={appearance} />
      )}

      {backToApp && (
        // Reaching the app link closes the browser sheet
        <Pressable accessibilityRole="link" onPress={() => window.location.assign(backToApp)} className="self-center p-3">
          <Text className="text-base font-bold text-accent">Back to Timbr</Text>
        </Pressable>
      )}
    </ScrollView>
  );
}

import { router } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useState } from "react";
import { ActivityIndicator, Alert, Pressable, Text, View } from "react-native";

import colors from "@/constants/colors";
import { useBiometrics } from "@/hooks/use-biometrics";
import { isCanceled } from "@/lib/biometrics";
import { messageFor } from "@/lib/errors";

// Offered once after signing in on a phone that supports it. Settings has the same switch.
export default function EnableBiometrics() {
  const { label, turnOn } = useBiometrics();
  const [busy, setBusy] = useState(false);

  const enable = async () => {
    setBusy(true);
    try {
      await turnOn();
      router.back();
    } catch (error) {
      if (!isCanceled(error)) Alert.alert(`Couldn't turn on ${label}`, messageFor(error));
      setBusy(false);
    }
  };

  return (
    <View className="items-center gap-3.5 bg-card px-6 pb-10 pt-8">
      <SymbolView
        name={{ ios: label === "Touch ID" ? "touchid" : "faceid", android: "fingerprint" }}
        size={72}
        tintColor={colors.accent}
      />
      <Text className="text-center text-[22px] font-extrabold text-ink">Sign in faster next time?</Text>
      <Text className="max-w-[290px] text-center text-[15px] leading-[21px] text-muted">
        Use {label} instead of an email code on this phone. You can turn it off in Settings.
      </Text>
      <Pressable
        accessibilityRole="button"
        disabled={busy}
        onPress={enable}
        className="mt-1 h-[52px] self-stretch items-center justify-center rounded-button bg-button active:opacity-80"
      >
        {busy ? (
          <ActivityIndicator color={colors["on-button"]} />
        ) : (
          <Text className="text-base font-bold text-on-button">Turn on {label}</Text>
        )}
      </Pressable>
      <Pressable accessibilityRole="button" onPress={() => router.back()} hitSlop={8} className="px-4 py-2">
        <Text className="text-[15px] font-bold text-muted">Not now</Text>
      </Pressable>
    </View>
  );
}

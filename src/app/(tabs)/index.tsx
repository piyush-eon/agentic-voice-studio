import { useUser } from "@clerk/expo";
import { router } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useEffect } from "react";
import { Platform, Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Avatar } from "@/components/avatar";
import { NewVoiceOverButton } from "@/components/new-voice-over-button";
import { Waveform } from "@/components/waveform";
import colors from "@/constants/colors";
import { useBiometrics } from "@/hooks/use-biometrics";
import { markAskedToEnable, wasAskedToEnable } from "@/lib/biometrics";

const tile = "gap-1.5 rounded-tile border border-line bg-card p-3.5";
const label = "text-[13px] text-muted";

export default function Home() {
  const insets = useSafeAreaInsets();
  const { user } = useUser();
  const { status: biometrics } = useBiometrics();
  const today = new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "short" });

  // Falls back to the part of the email before the @ for accounts made without a name
  const email = user?.primaryEmailAddress?.emailAddress ?? "";
  const name = user?.firstName || email.split("@")[0] || "there";

  // Offer biometric sign-in once per account, when the phone supports it and it isn't on yet
  const userId = user?.id;
  useEffect(() => {
    if (biometrics.state !== "off" || !userId) return;
    wasAskedToEnable(userId).then(async (asked) => {
      if (asked) return;
      await markAskedToEnable(userId);
      router.push("/enable-biometrics");
    });
  }, [biometrics.state, userId]);

  return (
    <View className="flex-1 bg-background">
      <ScrollView
        // iOS adds the status bar and tab bar insets to the first scroll view itself
        contentInsetAdjustmentBehavior="automatic"
        // Bottom padding leaves room for the floating "+" so the last card isn't hidden behind it
        contentContainerClassName="gap-2.5 px-4 pt-4 pb-[110px]"
        contentContainerStyle={Platform.OS === "android" ? { paddingTop: insets.top + 16 } : undefined}
      >
        <View className="mb-2 flex-row items-start justify-between px-1">
          <View className="gap-1">
            <Text className="text-sm text-muted">{today}</Text>
            <Text className="text-[30px] font-extrabold leading-[34px] tracking-[-0.6px] text-ink">
              Good evening,{"\n"}
              {name}
            </Text>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Settings"
            onPress={() => router.push("/settings")}
            className="active:opacity-80"
          >
            <Avatar name={name} imageUrl={user?.hasImage ? user.imageUrl : null} />
          </Pressable>
        </View>

        <Pressable
          accessibilityRole="button"
          onPress={() => router.push("/new")}
          className="min-h-[140px] gap-1 overflow-hidden rounded-tile bg-button p-4 active:opacity-80"
        >
          <View className="mb-1.5 h-11 w-11 items-center justify-center rounded-button bg-white/20">
            <SymbolView name={{ ios: "mic.fill", android: "mic" }} size={22} tintColor={colors["on-button"]} />
          </View>
          <Text className="text-xl font-bold text-on-button">New voice-over</Text>
          <Text className="text-sm text-white/90">Describe it, the agent does the rest</Text>
          <View className="absolute bottom-3.5 right-3.5">
            <Waveform bars={30} height={52} color="rgba(255, 255, 255, 0.35)" seed={5} />
          </View>
        </Pressable>

        <View className="flex-row gap-2.5">
          <View className={`${tile} flex-1`}>
            <Text className={label}>Today</Text>
            <Text className="text-[32px] font-extrabold tracking-[-0.6px] text-ink">
              7<Text className="text-[15px] font-semibold text-muted"> left</Text>
            </Text>
            <Text className={label}>of 10 today</Text>
            <View className="mt-0.5 h-1.5 overflow-hidden rounded-full bg-line">
              <View className="h-full w-[70%] bg-accent" />
            </View>
          </View>

          <View className={`${tile} flex-1`}>
            <Text className={label}>Your voice</Text>
            <Text className="text-base font-bold text-ink">Piyush (cloned)</Text>
            <Waveform bars={20} height={26} seed={9} barWidth={3} />
            <Text className={label}>Used 12 times</Text>
          </View>
        </View>

        <Pressable
          accessibilityRole="button"
          onPress={() => router.navigate("/library")}
          className={`${tile} flex-row items-center gap-3 active:opacity-80`}
        >
          <View className="h-10 w-10 items-center justify-center rounded-full bg-button">
            <SymbolView name={{ ios: "play.fill", android: "play_arrow" }} size={16} tintColor={colors["on-button"]} />
          </View>
          <View className="flex-1 gap-0.5">
            <Text className="text-base font-bold text-ink">AI coding agents explained</Text>
            <Text className={label}>Last render · 0:58 · $0.0000</Text>
          </View>
          <Text className="overflow-hidden rounded-tag bg-ok-soft px-2 py-[3px] text-xs font-bold text-ok">Ready</Text>
        </Pressable>

        <View className="mt-2 flex-row items-baseline justify-between px-1">
          <Text className="text-lg font-bold text-ink">Drafts</Text>
          <Text className={label}>1</Text>
        </View>

        <Pressable
          accessibilityRole="button"
          onPress={() => router.navigate("/studio")}
          className={`${tile} flex-row items-center gap-3 active:opacity-80`}
        >
          <View className="flex-1 gap-0.5">
            <Text className="text-base font-bold text-ink">Next.js prefetching</Text>
            <Text className={label}>15s · v2 · waiting for approval</Text>
          </View>
          <Text className="overflow-hidden rounded-tag bg-warn-soft px-2 py-[3px] text-xs font-bold text-warn">Draft</Text>
        </Pressable>
      </ScrollView>

      <NewVoiceOverButton />
    </View>
  );
}

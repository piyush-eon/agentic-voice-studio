import { useUser } from "@clerk/expo";
import { router } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useEffect, useState } from "react";
import { ActivityIndicator, Alert, Platform, Pressable, RefreshControl, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Avatar } from "@/components/avatar";
import { NewVoiceOverButton } from "@/components/new-voice-over-button";
import { SwipeToDelete } from "@/components/swipe-to-delete";
import { Timbo } from "@/components/timbo";
import { Waveform } from "@/components/waveform";
import colors from "@/constants/colors";
import { useConfirmDeleteProject } from "@/hooks/mutations/use-library-mutations";
import { useStartClone } from "@/hooks/mutations/use-voice-mutations";
import { useLibraryQuery } from "@/hooks/queries/use-projects-query";
import { useUsageQuery } from "@/hooks/queries/use-usage-query";
import { useVoicesQuery } from "@/hooks/queries/use-voices-query";
import { useBiometrics } from "@/hooks/use-biometrics";
import { usePlan } from "@/hooks/use-plan";
import { useUpgrade } from "@/hooks/use-upgrade";
import { markAskedToEnable, wasAskedToEnable } from "@/lib/biometrics";
import { messageFor } from "@/lib/errors";
import { findFormat } from "@/lib/formats";
import { PLAN_LIMITS } from "@/lib/plans";
import type { LibraryProject } from "@/lib/services/projects";
import { ACCENTS } from "@/lib/voices";
import { useStudioStore } from "@/store/studio-store";

const tile = "gap-1.5 rounded-tile border border-line bg-card p-3.5";
const label = "text-[13px] text-muted";

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

// Drafts first (they need you), then the rest, newest first within each
function recentProjects(projects: LibraryProject[]) {
  const drafts = projects.filter((project) => project.status === "DRAFT");
  const others = projects.filter((project) => project.status !== "DRAFT");
  return [...drafts, ...others].slice(0, 4);
}

// 58 → "0:58"
function formatDuration(seconds: number) {
  const whole = Math.round(seconds);
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, "0")}`;
}

export default function Home() {
  const insets = useSafeAreaInsets();
  const { user } = useUser();
  const { status: biometrics } = useBiometrics();
  const today = new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "short" });

  const projects = useLibraryQuery();
  const confirmDelete = useConfirmDeleteProject();
  const usage = useUsageQuery();
  const { pro } = usePlan();
  const upgrade = useUpgrade();
  const [planBusy, setPlanBusy] = useState(false);
  const voices = useVoicesQuery();
  const startClone = useStartClone();
  const [refreshing, setRefreshing] = useState(false);

  const recent = recentProjects(projects.data ?? []);
  // The selected voice when it's a clone, else the clone picked last (or your first) while a library voice is selected
  const selectedVoice = useStudioStore((state) => state.voice);
  const lastClone = useStudioStore((state) => state.clone);
  const clones = voices.data ?? [];
  const clone =
    clones.find((voice) => voice.id === selectedVoice) ?? clones.find((voice) => voice.id === lastClone) ?? clones[0];
  const loadFailed = projects.isError || usage.isError || voices.isError;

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

  // Opens the plans page in a browser sheet, already signed in
  const openPlans = async () => {
    setPlanBusy(true);
    try {
      await upgrade();
    } catch (error) {
      Alert.alert("Couldn't open the plans", messageFor(error));
    }
    setPlanBusy(false);
  };

  const refresh = async () => {
    setRefreshing(true);
    await Promise.all([projects.refetch(), usage.refetch(), voices.refetch()]);
    setRefreshing(false);
  };

  return (
    <View className="flex-1 bg-background">
      <ScrollView
        // iOS adds the status bar and tab bar insets to the first scroll view itself
        contentInsetAdjustmentBehavior="automatic"
        // Bottom padding leaves room for the floating "+" so the last card isn't hidden behind it
        contentContainerClassName="gap-2.5 px-4 pt-4 pb-[110px]"
        contentContainerStyle={Platform.OS === "android" ? { paddingTop: insets.top + 16 } : undefined}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} />}
      >
        <View className="mb-2 flex-row items-start justify-between px-1">
          <View className="gap-1">
            <Text className="text-sm text-muted">{today}</Text>
            <Text className="text-[30px] font-extrabold leading-[34px] tracking-[-0.6px] text-ink">
              {greeting()},{"\n"}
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

        {loadFailed && (
          <Text className="px-1 text-sm text-danger">Couldn&apos;t load everything. Pull down to try again.</Text>
        )}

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
            <Text className={label}>This month</Text>
            <Text className="text-[32px] font-extrabold tracking-[-0.6px] text-ink">
              {usage.data?.left ?? "–"}
              <Text className="text-[15px] font-semibold text-muted"> left</Text>
            </Text>
            <Text className={label}>of {usage.data?.limit ?? "–"} voice-overs</Text>
            <View className="mt-0.5 h-1.5 overflow-hidden rounded-full bg-line">
              <View
                className="h-full bg-accent"
                style={{ width: usage.data ? `${(usage.data.left / usage.data.limit) * 100}%` : 0 }}
              />
            </View>
          </View>

          <Pressable
            accessibilityRole="button"
            onPress={clone ? () => router.navigate("/voices") : startClone}
            className={`${tile} flex-1 active:opacity-80`}
          >
            <Text className={label}>Your voice</Text>
            <Text className="text-base font-bold text-ink" numberOfLines={1}>
              {clone ? `${clone.name} (cloned)` : "Clone your voice"}
            </Text>
            <Waveform bars={20} height={26} seed={9} barWidth={3} color={clone ? undefined : colors.line} />
            <Text className={label}>{clone ? "Ready to use" : "10 to 20 seconds of you"}</Text>
          </Pressable>
        </View>

        {/* Free only: what Pro adds. Pro users see their recordings under Recent instead. */}
        {!pro && (
          <View className="flex-row items-center gap-3 overflow-hidden rounded-tile bg-ink py-2.5 pl-2 pr-3">
            <Timbo state="done" size={40} />
            <View className="flex-1">
              <Text className="text-[15px] font-bold text-white">Timbr Pro · $9.99/mo</Text>
              <Text className="text-xs text-white/75" numberOfLines={1}>
                {PLAN_LIMITS.pro.monthlyVoiceOvers} a month, {ACCENTS.length} accents, unlimited clones
              </Text>
            </View>
            <Pressable
              accessibilityRole="button"
              onPress={openPlans}
              disabled={planBusy}
              className="h-9 min-w-[84px] items-center justify-center rounded-[10px] bg-white px-3 active:opacity-80"
            >
              {planBusy ? <ActivityIndicator color={colors.ink} /> : <Text className="text-sm font-extrabold text-ink">Upgrade</Text>}
            </Pressable>
          </View>
        )}

        {recent.length > 0 && (
          <>
            <View className="mt-2 flex-row items-baseline justify-between px-1">
              <Text className="text-lg font-bold text-ink">Recent</Text>
              <Pressable accessibilityRole="button" onPress={() => router.navigate("/library")} hitSlop={8}>
                <Text className="text-sm font-semibold text-accent">See all</Text>
              </Pressable>
            </View>

            {recent.map((project) => {
              const clip = project.clip;
              return (
                <SwipeToDelete key={project.id} onDelete={() => confirmDelete(project)}>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityHint={clip ? "Opens the player" : "Opens the chat in Studio"}
                    // A recording opens its player; a draft or an unrecorded script opens its chat
                    onPress={() => {
                      if (clip) {
                        router.push({ pathname: "/generation/[id]", params: { id: clip.id } });
                        return;
                      }
                      useStudioStore.getState().setProjectId(project.id);
                      router.navigate("/studio");
                    }}
                    className={`${tile} flex-row items-center gap-3 active:opacity-80`}
                  >
                    <View className="flex-1 gap-0.5">
                      <Text className="text-base font-bold text-ink" numberOfLines={1}>
                        {project.title}
                      </Text>
                      <Text className={label} numberOfLines={1}>
                        {findFormat(project.format).label} · {project.target_seconds}s ·{" "}
                        {project.status === "DRAFT"
                          ? project.revision
                            ? `v${project.revision} · waiting for approval`
                            : "No script yet"
                          : clip
                            ? `Recorded · ${formatDuration(clip.seconds ?? 0)}`
                            : "Approved"}
                      </Text>
                    </View>
                    {project.status === "DRAFT" ? (
                      <Text className="overflow-hidden rounded-tag bg-warn-soft px-2 py-[3px] text-xs font-bold text-warn">Draft</Text>
                    ) : clip ? (
                      // The whole row opens the player; the button just shows it's playable
                      <View className="h-9 w-9 items-center justify-center rounded-full bg-button">
                        <SymbolView name={{ ios: "play.fill", android: "play_arrow" }} size={14} tintColor={colors["on-button"]} />
                      </View>
                    ) : (
                      <Text className="overflow-hidden rounded-tag bg-ok-soft px-2 py-[3px] text-xs font-bold text-ok">Approved</Text>
                    )}
                  </Pressable>
                </SwipeToDelete>
              );
            })}
          </>
        )}

      </ScrollView>

      <NewVoiceOverButton />
    </View>
  );
}

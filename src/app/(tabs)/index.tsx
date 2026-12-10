import { useUser } from "@clerk/expo";
import { Image } from "expo-image";
import { router } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useEffect, useState } from "react";
import { ActivityIndicator, Platform, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from "react-native";
import Animated from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Avatar } from "@/components/avatar";
import { NewVoiceOverButton } from "@/components/new-voice-over-button";
import { SwipeToDelete } from "@/components/swipe-to-delete";
import { Timbo } from "@/components/timbo";
import { Waveform } from "@/components/waveform";
import { Wordmark } from "@/components/wordmark";
import colors from "@/constants/colors";
import { useConfirmDeleteProject } from "@/hooks/mutations/use-library-mutations";
import { useStartClone } from "@/hooks/mutations/use-voice-mutations";
import { useAudioUrlQuery } from "@/hooks/queries/use-generations-query";
import { useLibraryQuery } from "@/hooks/queries/use-projects-query";
import { useUsageQuery } from "@/hooks/queries/use-usage-query";
import { useVoicesQuery } from "@/hooks/queries/use-voices-query";
import { useBiometrics } from "@/hooks/use-biometrics";
import { usePlan } from "@/hooks/use-plan";
import { useUpgrade } from "@/hooks/use-upgrade";
import { markAskedToEnable, wasAskedToEnable } from "@/lib/biometrics";
import { findFormat } from "@/lib/formats";
import { PLAN_LIMITS } from "@/lib/plans";
import type { LibraryProject } from "@/lib/services/projects";
import { clock } from "@/lib/time";
import { ACCENTS } from "@/lib/voices";
import { openProject, useStudioStore } from "@/store/studio-store";

const tile = "gap-1.5 rounded-tile border border-line bg-card p-3.5";

// The "Continue where you left off" card's border fades between a light and the full accent blue
const pulse = {
  borderRadius: 22,
  borderWidth: 1.5,
  overflow: "hidden",
  animationName: { from: { borderColor: "rgba(47, 95, 224, 0.3)" }, to: { borderColor: colors.accent } },
  animationDuration: "1.2s",
  animationTimingFunction: "ease-in-out",
  animationIterationCount: "infinite",
  animationDirection: "alternate",
} as const;

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

// "Short · 30s · v2 · waiting for approval"
function projectLine(project: LibraryProject) {
  const state =
    project.status === "DRAFT"
      ? project.revision
        ? `v${project.revision} · waiting for approval`
        : "No script yet"
      : project.clip
        ? `Recorded · ${clock(project.clip.seconds ?? 0)}`
        : "Not recorded yet";
  return `${findFormat(project.format).label} · ${project.target_seconds}s · ${state}`;
}

function StatusTag({ project }: { project: LibraryProject }) {
  return project.status === "DRAFT" ? (
    <Text className="overflow-hidden rounded-tag bg-warn-soft px-2 py-[3px] text-xs font-bold text-warn">Draft</Text>
  ) : (
    <Text className="overflow-hidden rounded-tag bg-ok-soft px-2 py-[3px] text-xs font-bold text-ok">Script approved</Text>
  );
}

export default function Home() {
  const insets = useSafeAreaInsets();
  const { user } = useUser();
  const { status: biometrics } = useBiometrics();
  const projects = useLibraryQuery();
  const confirmDelete = useConfirmDeleteProject();
  const usage = useUsageQuery();
  const { pro } = usePlan();
  const upgrade = useUpgrade();
  const voices = useVoicesQuery();
  const startClone = useStartClone();
  const [refreshing, setRefreshing] = useState(false);

  // The newest project that isn't finished: a draft, or an approved script with no recording yet.
  // The list is newest first, so it's the first match; Recent shows the others.
  const unfinished = projects.data?.find((project) => project.status === "DRAFT" || !project.clip);
  const recent = (projects.data ?? []).filter((project) => project !== unfinished).slice(0, 4);
  // The selected voice when it's a clone, else the clone picked last (or your first) while a library voice is selected
  const selectedVoice = useStudioStore((state) => state.voice);
  const lastClone = useStudioStore((state) => state.clone);
  const clones = voices.data ?? [];
  const clone =
    clones.find((voice) => voice.id === selectedVoice) ?? clones.find((voice) => voice.id === lastClone) ?? clones[0];
  // A signed link to the clone's photo in the private bucket, when it has one
  const clonePhoto = useAudioUrlQuery(clone?.photo_path).data;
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
        <View className="mb-2 gap-3 px-1">
          <View className="flex-row items-center justify-between">
            <Wordmark height={28} color={colors.accent} />
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Settings"
              onPress={() => router.push("/settings")}
              className="active:opacity-80"
            >
              <Avatar name={name} imageUrl={user?.hasImage ? user.imageUrl : null} />
            </Pressable>
          </View>
          <View className="gap-0.5">
            <Text className="text-2xl font-extrabold tracking-[-0.4px] text-ink" numberOfLines={1}>
              {greeting()}, {name}
            </Text>
            <Text className="text-[15px] text-muted">What should we voice today?</Text>
          </View>
        </View>

        {loadFailed && (
          <Text className="px-1 text-sm text-danger">Couldn&apos;t load everything. Pull down to try again.</Text>
        )}

        <Pressable
          accessibilityRole="button"
          onPress={() => router.push("/new")}
          className="min-h-[140px] gap-1 overflow-hidden rounded-tile bg-button p-4 active:opacity-80"
        >
          {/* A studio mic, faded into the button blue on the left so the text stays readable */}
          <Image
            source={require("@/assets/images/new-voice-over.jpg")}
            style={{ position: "absolute", top: 0, right: 0, bottom: 0, left: 0 }}
            contentFit="cover"
            contentPosition="right"
          />
          <View className="mb-1.5 h-11 w-11 items-center justify-center rounded-button bg-white/20">
            <SymbolView name={{ ios: "mic.fill", android: "mic" }} size={22} tintColor={colors["on-button"]} />
          </View>
          <Text className="text-xl font-bold text-on-button">New voice-over</Text>
          <Text className="text-sm text-white/90">Describe it, the agent does the rest</Text>
        </Pressable>

        <View className="flex-row gap-2.5">
          <View className={`${tile} flex-1`}>
            <Text className="text-[13px] text-muted">This month</Text>
            <Text className="text-[32px] font-extrabold tracking-[-0.6px] text-ink">
              {usage.data?.left ?? "–"}
              <Text className="text-[15px] font-semibold text-muted"> left</Text>
            </Text>
            <Text className="text-[13px] text-muted">of {usage.data?.limit ?? "–"} voice-overs</Text>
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
            className={`${tile} flex-1 overflow-hidden active:opacity-80`}
          >
            {/* The clone's photo, darkened so the white text stays readable */}
            {clonePhoto && (
              <>
                <Image source={{ uri: clonePhoto }} style={StyleSheet.absoluteFill} contentFit="cover" />
                <View className="absolute inset-0 bg-black/45" />
              </>
            )}
            <Text className={`text-[13px] ${clonePhoto ? "text-white/85" : "text-muted"}`}>Your voice</Text>
            <Text className={`text-base font-bold ${clonePhoto ? "text-white" : "text-ink"}`} numberOfLines={1}>
              {clone ? `${clone.name} (cloned)` : "Clone your voice"}
            </Text>
            <Waveform bars={20} height={26} seed={9} barWidth={3} color={clonePhoto ? "#ffffff" : clone ? undefined : colors.line} />
            <Text className={`text-[13px] ${clonePhoto ? "text-white/85" : "text-muted"}`}>{clone ? "Ready to use" : "10 to 20 seconds of you"}</Text>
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
              onPress={() => upgrade.mutate()}
              disabled={upgrade.isPending}
              className="h-9 min-w-[84px] items-center justify-center rounded-[10px] bg-white px-3 active:opacity-80"
            >
              {upgrade.isPending ? <ActivityIndicator color={colors.ink} /> : <Text className="text-sm font-extrabold text-ink">Upgrade</Text>}
            </Pressable>
          </View>
        )}

        {unfinished && (
          <>
            <Text className="mt-2 px-1 text-lg font-bold text-ink">Continue where you left off</Text>
            <Animated.View style={pulse}>
              <Pressable
                accessibilityRole="button"
                accessibilityHint="Opens the chat in Studio"
                onPress={() => openProject(unfinished.id)}
                className="flex-row items-center gap-3 bg-card p-3.5 active:opacity-80"
              >
                <View className="flex-1 gap-0.5">
                  <Text className="text-base font-bold text-ink" numberOfLines={1}>
                    {unfinished.title}
                  </Text>
                  <Text className="text-[13px] text-muted" numberOfLines={1}>
                    {projectLine(unfinished)}
                  </Text>
                </View>
                <StatusTag project={unfinished} />
              </Pressable>
            </Animated.View>
          </>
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
                    onPress={() =>
                      clip ? router.push({ pathname: "/generation/[id]", params: { id: clip.id } }) : openProject(project.id)
                    }
                    className={`${tile} flex-row items-center gap-3 active:opacity-80`}
                  >
                    <View className="flex-1 gap-0.5">
                      <Text className="text-base font-bold text-ink" numberOfLines={1}>
                        {project.title}
                      </Text>
                      <Text className="text-[13px] text-muted" numberOfLines={1}>
                        {projectLine(project)}
                      </Text>
                    </View>
                    {project.status !== "DRAFT" && clip ? (
                      // The whole row opens the player; the button just shows it's playable
                      <View className="h-9 w-9 items-center justify-center rounded-full bg-button">
                        <SymbolView name={{ ios: "play.fill", android: "play_arrow" }} size={14} tintColor={colors["on-button"]} />
                      </View>
                    ) : (
                      <StatusTag project={project} />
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

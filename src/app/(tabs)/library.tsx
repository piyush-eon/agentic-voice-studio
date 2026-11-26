import { router, useFocusEffect } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useCallback, useState } from "react";
import { ActivityIndicator, Alert, Platform, Pressable, RefreshControl, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Chip } from "@/components/chip";
import { SwipeToDelete } from "@/components/swipe-to-delete";
import { Timbo } from "@/components/timbo";
import { VoiceAvatar } from "@/components/voice-avatar";
import { Waveform } from "@/components/waveform";
import colors from "@/constants/colors";
import { useConfirmDeleteProject } from "@/hooks/mutations/use-library-mutations";
import { useLibraryQuery } from "@/hooks/queries/use-projects-query";
import { useClipPlayer } from "@/hooks/use-clip-player";
import { useVoiceInfo } from "@/hooks/use-voice-info";
import { messageFor } from "@/lib/errors";
import { findFormat, FORMATS } from "@/lib/formats";
import type { Generation } from "@/lib/services/generations";
import type { LibraryProject } from "@/lib/services/projects";
import { useStudioStore } from "@/store/studio-store";

const label = "text-[13px] text-muted";

// 58 → "0:58"
function formatDuration(seconds: number | null) {
  const whole = Math.round(seconds ?? 0);
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, "0")}`;
}

// 36 bars of 3px with 2px gaps; the played part is drawn over it at the same width
const WAVE_BARS = 36;
const WAVE_WIDTH = WAVE_BARS * 5 - 2;

// "2026-11-26T…" → "26 Nov"
function shortDate(iso: string) {
  return new Date(iso).toLocaleDateString(undefined, { day: "numeric", month: "short" });
}

// The same waveform every time for a project, different between projects
function seedFor(id: string) {
  return [...id].reduce((total, char) => total + char.charCodeAt(0), 0);
}

// The script as plain words for a preview: no [tags] or Host:/Guest: labels
function preview(script: string) {
  return script
    .replace(/\[[^\]]*\]/g, "")
    .replace(/^\s*(host|guest)\s*:\s*/gim, "")
    .replace(/\s+/g, " ")
    .trim();
}

// A waveform that fills with the accent colour as the voice-over plays
function ProgressWave({ seed, progress }: { seed: number; progress: number }) {
  return (
    <View style={{ width: WAVE_WIDTH }}>
      <Waveform bars={WAVE_BARS} height={28} seed={seed} color={colors.line} />
      <View className="absolute inset-y-0 left-0 overflow-hidden" style={{ width: `${progress * 100}%` }}>
        <Waveform bars={WAVE_BARS} height={28} seed={seed} />
      </View>
    </View>
  );
}

function Stat({ value, title }: { value: string; title: string }) {
  return (
    <View className="flex-1 gap-0.5 rounded-tile border border-line bg-card px-3 py-2.5">
      <Text className="text-[22px] font-extrabold tracking-[-0.4px] text-ink">{value}</Text>
      <Text className={label}>{title}</Text>
    </View>
  );
}

// Every project in one list. A recorded one opens the player (▶ plays it inline, the chat icon opens its
// chat); the rest open their chat in Studio.
export default function Library() {
  const insets = useSafeAreaInsets();
  const library = useLibraryQuery();
  const clips = useClipPlayer();
  const confirmDelete = useConfirmDeleteProject();
  const voiceInfo = useVoiceInfo();
  const [filter, setFilter] = useState<string>("ALL");
  const [refreshing, setRefreshing] = useState(false);

  const projects = library.data ?? [];
  const formatOf = (project: LibraryProject) => findFormat(project.format).value;
  // Only the formats you've actually used get a chip
  const formats = FORMATS.filter((format) => projects.some((project) => formatOf(project) === format.value));
  const shown = filter === "ALL" ? projects : projects.filter((project) => formatOf(project) === filter);
  const recorded = projects.filter((project) => project.clip);
  const totalSeconds = recorded.reduce((total, project) => total + (project.clip?.seconds ?? 0), 0);
  const draftCount = projects.filter((project) => project.status === "DRAFT").length;

  // Stop playing when you leave the tab
  const { pause } = clips;
  useFocusEffect(useCallback(() => pause, [pause]));

  const refresh = async () => {
    setRefreshing(true);
    await library.refetch();
    setRefreshing(false);
  };

  const openChat = (project: LibraryProject) => {
    useStudioStore.getState().setProjectId(project.id);
    router.navigate("/studio");
  };

  const play = (project: LibraryProject) =>
    project.clip && clips.toggle(project.clip).catch((error) => Alert.alert("Couldn't play this voice-over", messageFor(error)));

  const openPlayer = (clip: Generation) => router.push({ pathname: "/generation/[id]", params: { id: clip.id } });

  return (
    <View className="flex-1 bg-background">
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        contentContainerClassName="gap-3 px-4 pb-[110px] pt-4"
        contentContainerStyle={Platform.OS === "android" ? { paddingTop: insets.top + 16 } : undefined}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} />}
      >
        <View className="flex-row items-baseline justify-between px-1">
          <Text className="text-[30px] font-extrabold tracking-[-0.6px] text-ink">Library</Text>
          <Text className={label}>
            {projects.length} {projects.length === 1 ? "project" : "projects"}
          </Text>
        </View>

        {library.isLoading ? (
          <ActivityIndicator color={colors.accent} className="mt-10" />
        ) : library.isError ? (
          <Text className="px-1 text-sm text-danger">Couldn&apos;t load your library. Pull down to try again.</Text>
        ) : projects.length === 0 ? (
          <View className="mt-16 items-center gap-2 px-6">
            <Timbo stand state="idle" size={120} />
            <Text className="mt-2 text-xl font-extrabold text-ink">No voice-overs yet</Text>
            <Text className="text-center text-[15px] text-muted">
              Tell Timbo what you need. He writes the script, you approve it, and it records.
            </Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => router.push("/new")}
              className="mt-3 h-[50px] items-center justify-center rounded-button bg-button px-6 active:opacity-80"
            >
              <Text className="text-base font-bold text-on-button">Plan a voice-over</Text>
            </Pressable>
          </View>
        ) : (
          <>
            <View className="flex-row gap-2.5">
              <Stat value={String(recorded.length)} title="Recorded" />
              <Stat value={formatDuration(totalSeconds)} title="Of audio" />
              <Stat value={String(draftCount)} title={draftCount === 1 ? "Draft" : "Drafts"} />
            </View>

            {formats.length > 1 && (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} className="grow-0" contentContainerClassName="gap-2">
                <Chip label="All" selected={filter === "ALL"} onPress={() => setFilter("ALL")} />
                {formats.map((format) => (
                  <Chip key={format.value} label={format.label} selected={filter === format.value} onPress={() => setFilter(format.value)} />
                ))}
              </ScrollView>
            )}

            {shown.map((project) => {
              const clip = project.clip;
              const meta = [findFormat(project.format).label, project.speakers === 2 ? "2 voices" : null, shortDate(project.updated_at)]
                .filter(Boolean)
                .join(" · ");

              if (clip) {
                const playing = clips.playingId === clip.id;
                const progress = clips.progress(clip.id);
                // Each speaker once: both voices of a dialogue, or the one voice
                const voiceIds = [...new Set(clip.turns?.length ? clip.turns.map((turn) => turn.voice) : [clip.voice])];
                return (
                  <SwipeToDelete key={project.id} onDelete={() => confirmDelete(project)}>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={project.title}
                      accessibilityHint="Opens the player"
                      onPress={() => openPlayer(clip)}
                      className="gap-3 rounded-tile border border-line bg-card p-3.5 active:opacity-80"
                    >
                      <View className="flex-row items-center gap-3">
                        <View className="flex-row">
                          {voiceIds.map((voiceId, index) => {
                            const voice = voiceInfo(voiceId);
                            return (
                              <View key={voiceId} className={`rounded-full border-2 border-card ${index ? "-ml-3" : ""}`}>
                                <VoiceAvatar name={voice.name} color={voice.color} image={voice.image} photoPath={voice.photoPath} size={40} />
                              </View>
                            );
                          })}
                        </View>
                        <View className="flex-1 gap-0.5">
                          <Text className="text-base font-bold text-ink" numberOfLines={1}>
                            {project.title}
                          </Text>
                          <Text className={label} numberOfLines={1}>
                            {voiceIds.map((voiceId) => voiceInfo(voiceId).name).join(" & ")} · {meta}
                          </Text>
                        </View>
                        <Pressable
                          accessibilityRole="button"
                          accessibilityLabel="Open chat"
                          onPress={() => openChat(project)}
                          hitSlop={8}
                          className="h-9 w-9 items-center justify-center rounded-full bg-accent-soft active:opacity-80"
                        >
                          <SymbolView name={{ ios: "bubble.left.and.text.bubble.right", android: "forum" }} size={16} tintColor={colors.accent} />
                        </Pressable>
                      </View>

                      <View className="flex-row items-center gap-3 rounded-2xl bg-card-muted p-2">
                        <Pressable
                          accessibilityRole="button"
                          accessibilityLabel={playing ? "Pause the voice-over" : "Play the voice-over"}
                          onPress={() => play(project)}
                          disabled={clips.loadingId === clip.id}
                          hitSlop={6}
                          className="h-10 w-10 items-center justify-center rounded-full bg-button active:opacity-80"
                        >
                          {clips.loadingId === clip.id ? (
                            <ActivityIndicator color={colors["on-button"]} />
                          ) : (
                            <SymbolView
                              name={playing ? { ios: "pause.fill", android: "pause" } : { ios: "play.fill", android: "play_arrow" }}
                              size={15}
                              tintColor={colors["on-button"]}
                            />
                          )}
                        </Pressable>
                        <View className="flex-1 items-center">
                          <ProgressWave seed={seedFor(project.id)} progress={progress} />
                        </View>
                        {/* Counts up while playing, otherwise the full length */}
                        <Text className="w-10 text-right text-[13px] font-semibold text-muted" style={{ fontVariant: ["tabular-nums"] }}>
                          {formatDuration(progress > 0 ? progress * (clip.seconds ?? 0) : clip.seconds)}
                        </Text>
                      </View>

                    </Pressable>
                  </SwipeToDelete>
                );
              }

              // Not recorded yet: a peek at the script, and where to pick it up
              const draft = project.status === "DRAFT";
              const text = preview(project.script);
              return (
                <SwipeToDelete key={project.id} onDelete={() => confirmDelete(project)}>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={project.title}
                    accessibilityHint="Opens the chat in Studio"
                    onPress={() => openChat(project)}
                    className="gap-2.5 rounded-tile border border-line bg-card p-3.5 active:opacity-80"
                  >
                    <View className="flex-row items-center gap-3">
                      <View className={`h-10 w-10 items-center justify-center rounded-button ${draft ? "bg-warn-soft" : "bg-ok-soft"}`}>
                        <SymbolView
                          name={draft ? { ios: "pencil.line", android: "edit" } : { ios: "checkmark", android: "check" }}
                          size={17}
                          tintColor={draft ? colors.warn : colors.ok}
                        />
                      </View>
                      <View className="flex-1 gap-0.5">
                        <Text className="text-base font-bold text-ink" numberOfLines={1}>
                          {project.title}
                        </Text>
                        <Text className={label} numberOfLines={1}>
                          {meta} · {project.revision ? `v${project.revision}` : "no script yet"}
                        </Text>
                      </View>
                      <Text
                        className={`overflow-hidden rounded-tag px-2 py-[3px] text-xs font-bold ${draft ? "bg-warn-soft text-warn" : "bg-ok-soft text-ok"}`}
                      >
                        {draft ? "Draft" : "Approved"}
                      </Text>
                    </View>

                    <Text className="text-sm leading-5 text-muted" numberOfLines={2}>
                      {text || "Timbo hasn't written this one yet."}
                    </Text>

                    <Pressable
                      accessibilityRole="button"
                      onPress={() => openChat(project)}
                      className="h-10 flex-row items-center justify-center gap-1.5 rounded-button bg-accent-soft active:opacity-80"
                    >
                      <SymbolView name={{ ios: "bubble.left.and.text.bubble.right", android: "forum" }} size={15} tintColor={colors.accent} />
                      <Text className="text-sm font-bold text-accent">{draft ? "Continue in chat" : "Open chat to record"}</Text>
                    </Pressable>
                  </Pressable>
                </SwipeToDelete>
              );
            })}
          </>
        )}
      </ScrollView>
    </View>
  );
}

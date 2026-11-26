import { router, useFocusEffect } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useCallback, useState } from "react";
import { ActionSheetIOS, ActivityIndicator, Alert, Platform, Pressable, RefreshControl, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Chip } from "@/components/chip";
import { SwipeToDelete } from "@/components/swipe-to-delete";
import { Timbo } from "@/components/timbo";
import colors from "@/constants/colors";
import { useConfirmDeleteProject } from "@/hooks/mutations/use-library-mutations";
import { useLibraryQuery } from "@/hooks/queries/use-projects-query";
import { useClipFile } from "@/hooks/use-clip-file";
import { useClipPlayer } from "@/hooks/use-clip-player";
import { messageFor } from "@/lib/errors";
import { findFormat, FORMATS } from "@/lib/formats";
import type { LibraryProject } from "@/lib/services/projects";
import { findLibraryVoice } from "@/lib/voices";
import { useStudioStore } from "@/store/studio-store";

const label = "text-[13px] text-muted";

// 58 → "0:58"
function formatDuration(seconds: number | null) {
  const whole = Math.round(seconds ?? 0);
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, "0")}`;
}

// "AI coding agents" → "AI"
function initials(title: string) {
  const words = title.split(/\s+/).filter(Boolean);
  return (words.length > 1 ? words[0][0] + words[1][0] : title.slice(0, 2)).toUpperCase();
}

// "Recorded · 0:24", "Draft v2" or "No script yet"
function projectStatus(project: LibraryProject) {
  if (project.clip) return `Recorded · ${formatDuration(project.clip.seconds)}`;
  if (!project.revision) return "No script yet";
  return `${project.status === "APPROVED" ? "Approved" : "Draft"} v${project.revision}`;
}

// Every project in one list. Tap a project to open its chat in Studio; ▶ plays its latest recording.
export default function Library() {
  const insets = useSafeAreaInsets();
  const library = useLibraryQuery();
  const clips = useClipPlayer();
  const clipFile = useClipFile();
  const confirmDelete = useConfirmDeleteProject();
  const [filter, setFilter] = useState<string>("ALL");
  const [refreshing, setRefreshing] = useState(false);

  const projects = library.data ?? [];
  const formatOf = (project: LibraryProject) => findFormat(project.format).value;
  // Only the formats you've actually used get a chip
  const formats = FORMATS.filter((format) => projects.some((project) => formatOf(project) === format.value));
  const shown = filter === "ALL" ? projects : projects.filter((project) => formatOf(project) === filter);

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

  const share = async (project: LibraryProject) => {
    if (!project.clip) return;
    try {
      await clipFile.share(project.clip, project.title);
    } catch (error) {
      Alert.alert("Couldn't share this voice-over", messageFor(error));
    }
  };

  const openMenu = (project: LibraryProject) => {
    // Recorded projects can also open the full player or be shared
    const clip = project.clip;
    const actions = [
      { text: "Open chat in Studio", onPress: () => openChat(project) },
      ...(clip
        ? [
            { text: "Open player", onPress: () => router.push({ pathname: "/generation/[id]", params: { id: clip.id } }) },
            { text: "Share MP3", onPress: () => share(project) },
          ]
        : []),
      { text: "Delete project", onPress: () => confirmDelete(project), destructive: true },
    ];

    if (Platform.OS === "ios") {
      ActionSheetIOS.showActionSheetWithOptions(
        {
          title: project.title,
          options: [...actions.map((action) => action.text), "Cancel"],
          destructiveButtonIndex: actions.length - 1,
          cancelButtonIndex: actions.length,
        },
        (index) => actions[index]?.onPress(),
      );
    } else {
      // Android alerts hold at most 3 buttons, so the player stays a tap on ▶ there
      Alert.alert(
        project.title,
        undefined,
        actions
          .filter((action) => action.text !== "Open player")
          .map((action) => ({ text: action.text, onPress: action.onPress, style: action.destructive ? ("destructive" as const) : undefined })),
        { cancelable: true },
      );
    }
  };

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
              const voice = findLibraryVoice(clip?.voice);
              const playing = !!clip && clips.playingId === clip.id;
              const progress = clip ? clips.progress(clip.id) : 0;
              return (
                <SwipeToDelete key={project.id} onDelete={() => confirmDelete(project)}>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={project.title}
                    accessibilityHint="Opens the chat in Studio"
                    onPress={() => openChat(project)}
                    className="flex-row items-center gap-3 rounded-card border border-line bg-card p-3 active:opacity-80"
                  >
                    <View
                      className="h-12 w-12 items-center justify-center rounded-button"
                      style={{ backgroundColor: clip ? (voice?.color ?? colors.button) : colors["card-muted"] }}
                    >
                      <Text className={`text-[15px] font-extrabold ${clip ? "text-white" : "text-muted"}`}>{initials(project.title)}</Text>
                    </View>

                    <View className="flex-1 gap-1">
                      <Text className="text-base font-bold text-ink" numberOfLines={1}>
                        {project.title}
                      </Text>
                      {/* Fills in as the voice-over plays */}
                      {clip && (
                        <View className="h-1 overflow-hidden rounded-full bg-line">
                          <View className="h-full bg-accent" style={{ width: `${progress * 100}%` }} />
                        </View>
                      )}
                      <Text className={label} numberOfLines={1}>
                        {findFormat(project.format).label} · {project.target_seconds}s · {projectStatus(project)}
                      </Text>
                    </View>

                    {clip ? (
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
                            size={16}
                            tintColor={colors["on-button"]}
                          />
                        )}
                      </Pressable>
                    ) : (
                      <Text className="overflow-hidden rounded-tag bg-warn-soft px-2 py-[3px] text-xs font-bold text-warn">Draft</Text>
                    )}

                    <Pressable accessibilityRole="button" accessibilityLabel="More" onPress={() => openMenu(project)} hitSlop={10}>
                      <SymbolView name={{ ios: "ellipsis", android: "more_horiz" }} size={20} tintColor={colors.muted} />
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

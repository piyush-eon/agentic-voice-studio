import { useAudioPlayer, useAudioPlayerStatus } from "expo-audio";
import { Image } from "expo-image";
import { router, useFocusEffect, useLocalSearchParams } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Timbo } from "@/components/timbo";
import { Waveform } from "@/components/waveform";
import colors from "@/constants/colors";
import { useGenerateAudio } from "@/hooks/mutations/use-generate-audio";
import {
  useAudioUrlQuery,
  useGenerationQuery,
} from "@/hooks/queries/use-generations-query";
import { useClipFile } from "@/hooks/use-clip-file";
import { useVoiceInfo } from "@/hooks/use-voice-info";
import { cachedAudio } from "@/lib/audio-cache";
import { messageFor } from "@/lib/errors";
import { isPaidSpeech, speechModelFor } from "@/lib/services/openrouter";
import { usePlan } from "@/hooks/use-plan";
import { findFormat } from "@/lib/formats";
import { watch } from "@/lib/notifications";
import { countWords } from "@/lib/script-guards";
import type { GenerationWithProject } from "@/lib/services/generations";
import { useStudioStore } from "@/store/studio-store";

// Recordings already started on this phone, so reopening this screen never records twice
const started = new Set<string>();
// A RUNNING row older than this was cut off (the app closed mid-recording)
const STALE_AFTER_MS = 3 * 60 * 1000;

// 58 → "0:58"
function formatTime(seconds: number) {
  const whole = Math.max(0, Math.floor(seconds));
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, "0")}`;
}

function Step({
  label,
  state,
}: {
  label: string;
  state: "done" | "running" | "waiting";
}) {
  return (
    <View className="flex-row items-center gap-[9px]">
      <View
        className={`h-2 w-2 rounded-full ${
          state === "done"
            ? "bg-ok"
            : state === "running"
            ? "bg-accent"
            : "bg-line"
        }`}
        style={
          state === "running"
            ? { boxShadow: `0 0 0 4px ${colors["accent-soft"]}` }
            : undefined
        }
      />
      <Text
        className={`text-sm ${
          state === "waiting" ? "text-muted/50" : "text-muted"
        }`}
      >
        {label}
      </Text>
    </View>
  );
}

// A voice's picture filling its part of the cover: a library voice's photo or a clone's (signed link),
// else its colour with a big initial
function CoverPhoto({
  voice,
}: {
  voice: ReturnType<ReturnType<typeof useVoiceInfo>>;
}) {
  const url = useAudioUrlQuery(voice.image ? null : voice.photoPath).data;
  const source = voice.image ?? (url ? { uri: url } : null);
  return (
    <View
      className="flex-1 items-center justify-center"
      style={{ backgroundColor: voice.color }}
    >
      {source ? (
        <Image
          source={source}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
        />
      ) : (
        <Text className="text-[88px] font-extrabold text-white/90">
          {voice.name[0]}
        </Text>
      )}
    </View>
  );
}

// A waveform across the cover that turns solid white as the voice-over plays. The played part is the
// same waveform clipped to the progress, so it needs the full width measured.
function ProgressWave({ progress }: { progress: number }) {
  const [width, setWidth] = useState(0);
  return (
    <View onLayout={(event) => setWidth(event.nativeEvent.layout.width)}>
      <Waveform
        stretch
        bars={44}
        height={36}
        seed={7}
        color="rgba(255, 255, 255, 0.4)"
      />
      <View
        className="absolute inset-y-0 left-0 overflow-hidden"
        style={{ width: width * progress }}
      >
        <View style={{ width }}>
          <Waveform stretch bars={44} height={36} seed={7} color="#ffffff" />
        </View>
      </View>
    </View>
  );
}

// The lines of the voice-over, each with who says it and where it starts (0 to 1). Fish doesn't return
// timings, so the position comes from word counts: close enough to follow along, not exact.
function timeline(generation: GenerationWithProject) {
  const lines = generation.turns?.length
    ? generation.turns.map((turn) => ({ voice: turn.voice, text: turn.text }))
    : (generation.script.match(/[^.!?]+[.!?]*/g) ?? [generation.script]).map(
        (text) => ({ voice: generation.voice, text })
      );
  const spoken = lines
    .map((line) => ({
      ...line,
      text: line.text
        .replace(/\[[^\]]*\]/g, "")
        .replace(/\s+/g, " ")
        .trim(),
    }))
    .filter((line) => line.text);
  const total =
    spoken.reduce((sum, line) => sum + countWords(line.text), 0) || 1;
  let before = 0;
  return spoken.map((line) => {
    const start = before / total;
    before += countWords(line.text);
    return { ...line, start };
  });
}

function Player({
  uri,
  generation,
}: {
  uri: string;
  generation: GenerationWithProject;
}) {
  const player = useAudioPlayer({ uri });
  const status = useAudioPlayerStatus(player);
  const voiceInfo = useVoiceInfo();
  const voice = voiceInfo(generation.voice);
  // A dialogue lists both speakers: "Adrian & Hannah"
  const speakers = generation.turns?.length
    ? [
        ...new Set(generation.turns.map((turn) => voiceInfo(turn.voice).name)),
      ].join(" & ")
    : null;
  const title = generation.projects?.title ?? "Untitled";
  const duration = status.duration || generation.seconds || 0;
  const progress = duration ? Math.min(status.currentTime / duration, 1) : 0;

  const lines = timeline(generation);
  const started = status.playing || status.currentTime > 0;
  // The line being spoken now; before playing, the opening line
  const current = lines.findLast((line) => line.start <= progress) ?? lines[0];
  // Each speaker once, in the order they first speak
  const voiceIds = [...new Set(lines.map((line) => line.voice))];
  const tag = [
    findFormat(generation.projects?.format ?? "").label,
    voiceIds.length > 1 ? "2 voices" : null,
  ]
    .filter(Boolean)
    .join(" · ");

  const toggle = async () => {
    if (status.playing) return player.pause();
    if (status.didJustFinish || status.currentTime >= duration - 0.2)
      await player.seekTo(0);
    player.play();
  };

  return (
    <View className="flex-1 justify-center gap-6 px-6">
      <View
        className="aspect-square overflow-hidden rounded-[28px]"
        style={{ backgroundColor: voice.color }}
      >
        {/* One photo, or the two speakers side by side; whoever is talking stays bright */}
        <View className="flex-1 flex-row">
          {voiceIds.map((voiceId) => (
            <View
              key={voiceId}
              className="flex-1"
              style={{
                opacity:
                  voiceIds.length > 1 && started && current?.voice !== voiceId
                    ? 0.4
                    : 1,
              }}
            >
              <CoverPhoto voice={voiceInfo(voiceId)} />
            </View>
          ))}
        </View>

        <View className="absolute inset-x-0 top-0 flex-row justify-between p-4">
          <Text className="overflow-hidden rounded-tag bg-black/35 px-2 py-[3px] text-xs font-bold text-white">
            {tag}
          </Text>
          {voiceIds.length > 1 && started && current && (
            <Text className="overflow-hidden rounded-tag bg-black/35 px-2 py-[3px] text-xs font-bold text-white">
              {voiceInfo(current.voice).name} speaking
            </Text>
          )}
        </View>

        {/* The line being spoken, over a dark fade so it reads on any photo */}
        <View
          className="absolute inset-x-0 bottom-0 gap-3 px-4 pb-4 pt-16"
          style={{
            backgroundImage:
              "linear-gradient(to bottom, rgba(0, 0, 0, 0), rgba(0, 0, 0, 0.72))",
          }}
        >
          {current && (
            <Text
              className="text-[17px] font-bold leading-[23px] text-white"
              numberOfLines={3}
            >
              {current.text}
            </Text>
          )}
          <ProgressWave progress={progress} />
        </View>
      </View>

      <View className="gap-1">
        <Text className="text-[22px] font-extrabold text-ink" numberOfLines={2}>
          {title}
        </Text>
        <Text className="text-sm text-muted">
          {speakers
            ? `Dialogue · ${speakers}`
            : `${voice.name} · ${voice.style}`}
        </Text>
      </View>

      <View className="gap-1.5">
        <View className="h-1.5 overflow-hidden rounded-full bg-line">
          <View
            className="h-full bg-accent"
            style={{ width: `${progress * 100}%` }}
          />
        </View>
        <View className="flex-row justify-between">
          <Text className="text-[13px] text-muted">
            {formatTime(status.currentTime)}
          </Text>
          <Text className="text-[13px] text-muted">{formatTime(duration)}</Text>
        </View>
      </View>

      <View className="flex-row items-center justify-center gap-10">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Back 10 seconds"
          onPress={() => player.seekTo(Math.max(status.currentTime - 10, 0))}
          hitSlop={10}
        >
          <Text className="text-[15px] font-bold text-muted">−10s</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={status.playing ? "Pause" : "Play"}
          onPress={toggle}
          className="h-16 w-16 items-center justify-center rounded-full bg-button active:opacity-80"
        >
          <SymbolView
            name={
              status.playing
                ? { ios: "pause.fill", android: "pause" }
                : { ios: "play.fill", android: "play_arrow" }
            }
            size={26}
            tintColor={colors["on-button"]}
          />
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Forward 10 seconds"
          onPress={() =>
            player.seekTo(Math.min(status.currentTime + 10, duration))
          }
          hitSlop={10}
        >
          <Text className="text-[15px] font-bold text-muted">+10s</Text>
        </Pressable>
      </View>

      <View className="flex-row justify-between border-t border-line pt-3">
        <Text className="text-[13px] text-muted">{isPaidSpeech(generation.model) ? "Fish S2.1 Pro" : "Fish S2.1 · Free model"}</Text>
        <Text className="text-[13px] text-muted">
          Cost ${(generation.cost_usd ?? 0).toFixed(4)}
        </Text>
      </View>
    </View>
  );
}

// "Generating", then the player once it's done. Opened from the Record sheet (start=1 begins recording),
// or from Home's last render to play it again.
export default function GenerationScreen() {
  const insets = useSafeAreaInsets();
  const { id, start } = useLocalSearchParams<{ id: string; start?: string }>();
  const { pro } = usePlan();
  const { data: generation } = useGenerationQuery(id);
  const generate = useGenerateAudio();
  const clipFile = useClipFile();
  const [sharing, setSharing] = useState(false);
  const { mutate } = generate;
  // When this screen opened, to spot a recording that was cut off before it
  const [openedAt] = useState(() => Date.now());
  // While you're watching it here, finishing doesn't also send a notification
  useFocusEffect(useCallback(() => watch(`generation:${id}`), [id]));

  // The MP3 saved on this phone plays straight away; otherwise a signed link to the stored copy
  const localUri =
    generation?.status === "DONE"
      ? cachedAudio(`generation-${generation.id}`)
      : null;
  const remote = useAudioUrlQuery(
    generation?.status === "DONE" && !localUri ? generation.audio_path : null
  );
  const uri = localUri ?? remote.data;

  useEffect(() => {
    // The row refreshes every 2 seconds while RUNNING; `started` makes sure only the first load records
    if (
      !generation ||
      start !== "1" ||
      started.has(id) ||
      generation.status !== "RUNNING"
    )
      return;
    started.add(id);
    mutate(generation);
  }, [generation, id, start, mutate]);

  const stale =
    generation?.status === "RUNNING" &&
    !generate.isPending &&
    openedAt - Date.parse(generation.created_at) > STALE_AFTER_MS;
  const failed = generation?.status === "FAILED" || stale;
  const recording =
    !failed && (generate.isPending || generation?.status === "RUNNING");
  const voiceInfo = useVoiceInfo();
  const voiceName = generation?.turns?.length
    ? "two voices"
    : voiceInfo(generation?.voice).name;
  const done = !!generation && !recording && !failed && !!uri;

  // Share and Export both open the share sheet with the MP3 named after the voice-over;
  // "Save to Files" there is how you export it on a phone
  // Back to the project's chat and script in the Studio tab
  const openInStudio = () => {
    if (!generation) return;
    useStudioStore.getState().setProjectId(generation.project_id);
    router.back();
    router.navigate("/studio");
  };

  const share = async () => {
    if (!generation) return;
    setSharing(true);
    try {
      await clipFile.share(
        generation,
        generation.projects?.title ?? "Voice-over"
      );
    } catch (error) {
      Alert.alert("Couldn't share this voice-over", messageFor(error));
    }
    setSharing(false);
  };

  return (
    <View
      className="flex-1 bg-background"
      style={{ paddingBottom: Math.max(insets.bottom, 16) }}
    >
      <View
        className="flex-row items-center px-3 pb-1 pt-3"
        style={
          Platform.OS === "android" ? { paddingTop: insets.top + 8 } : undefined
        }
      >
        <Pressable
          accessibilityRole="button"
          onPress={() => router.back()}
          hitSlop={8}
          className="h-11 w-[72px] justify-center"
        >
          <Text className="pl-2 text-base font-semibold text-accent">
            {recording ? "Hide" : "Close"}
          </Text>
        </Pressable>
        <Text
          className="flex-1 text-center text-base font-bold text-ink"
          numberOfLines={1}
        >
          {recording ? "Recording" : generation?.projects?.title ?? ""}
        </Text>
        {done ? (
          <Pressable
            accessibilityRole="button"
            onPress={share}
            disabled={sharing}
            hitSlop={8}
            className="h-11 w-[72px] items-end justify-center"
          >
            <Text className="pr-2 text-base font-semibold text-accent">
              Share
            </Text>
          </Pressable>
        ) : (
          <View className="h-11 w-[72px]" />
        )}
      </View>

      {!generation ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator color={colors.accent} />
        </View>
      ) : recording ? (
        <View className="flex-1 justify-center gap-6 px-6">
          <View className="items-center gap-3">
            <Timbo state="thinking" size={110} />
            <Waveform bars={34} height={44} seed={3} />
            <Text className="text-xl font-extrabold text-ink">
              Recording in {voiceName}…
            </Text>
            <Text className="text-sm text-muted">Usually 5 to 25 seconds</Text>
          </View>
          <View className="gap-2.5 rounded-card border border-line bg-card p-4">
            <Step label="Script approved" state="done" />
            <Step label={isPaidSpeech(speechModelFor(pro)) ? "Recording with Fish S2.1 Pro" : "Recording with Fish S2.1 (free)"} state="running" />
            <Step label="Saving to your library" state="waiting" />
          </View>
          <Text className="text-center text-[13px] text-muted">
            Keep Timbr open until it&apos;s done.
          </Text>
        </View>
      ) : failed ? (
        <View className="flex-1 items-center justify-center gap-3 px-8">
          <Timbo state="error" size={96} />
          <Text className="text-xl font-extrabold text-ink">
            {stale ? "This recording was cut off" : "Couldn't record this one"}
          </Text>
          <Text className="text-center text-[15px] text-muted">
            {stale
              ? "Timbr was closed before it finished."
              : generate.error?.message ??
                generation.error ??
                "Something went wrong."}{" "}
            It doesn&apos;t count toward today&apos;s limit.
          </Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              started.add(generation.id);
              mutate(generation);
            }}
            className="mt-2 h-[50px] items-center justify-center rounded-button bg-button px-8 active:opacity-80"
          >
            <Text className="text-base font-bold text-on-button">
              Try again
            </Text>
          </Pressable>
        </View>
      ) : uri ? (
        <>
          <Player key={uri} uri={uri} generation={generation} />
          <Pressable
            accessibilityRole="button"
            onPress={openInStudio}
            hitSlop={6}
            className="mb-3 flex-row items-center justify-center gap-1.5 active:opacity-70"
          >
            <SymbolView
              name={{
                ios: "bubble.left.and.text.bubble.right",
                android: "forum",
              }}
              size={16}
              tintColor={colors.accent}
            />
            <Text className="text-[15px] font-bold text-accent">
              Open the chat in Studio
            </Text>
          </Pressable>
          <View className="flex-row gap-2 px-6">
            <Pressable
              accessibilityRole="button"
              onPress={() =>
                router.replace({
                  pathname: "/record",
                  params: { projectId: generation.project_id },
                })
              }
              className="h-[50px] flex-1 items-center justify-center rounded-button border border-line active:opacity-80"
            >
              <Text className="text-base font-bold text-ink">Record again</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              onPress={share}
              disabled={sharing}
              className="h-[50px] flex-1 flex-row items-center justify-center gap-2 rounded-button bg-button active:opacity-80"
            >
              {sharing ? (
                <ActivityIndicator color={colors["on-button"]} />
              ) : (
                <>
                  <SymbolView
                    name={{ ios: "square.and.arrow.down", android: "download" }}
                    size={17}
                    tintColor={colors["on-button"]}
                  />
                  <Text className="text-base font-bold text-on-button">
                    Export MP3
                  </Text>
                </>
              )}
            </Pressable>
          </View>
        </>
      ) : (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator color={colors.accent} />
        </View>
      )}
    </View>
  );
}

import { useUser } from "@clerk/expo";
import { useMutation } from "@tanstack/react-query";
import {
  RecordingPresets,
  requestRecordingPermissionsAsync,
  setAudioModeAsync,
  useAudioPlayer,
  useAudioPlayerStatus,
  useAudioRecorder,
  useAudioRecorderState,
} from "expo-audio";
import { File } from "expo-file-system";
import { Image } from "expo-image";
import * as ImagePicker from "expo-image-picker";
import { router, usePreventRemove } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useEffect, useRef, useState } from "react";
import { ActivityIndicator, Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Timbo } from "@/components/timbo";
import { Waveform } from "@/components/waveform";
import colors from "@/constants/colors";
import { useCreateVoice } from "@/hooks/mutations/use-voice-mutations";
import { useSupabase } from "@/hooks/use-supabase";
import { saveAudio } from "@/lib/audio-cache";
import { messageFor } from "@/lib/errors";
import { createSpeech } from "@/lib/services/openrouter";
import { logUsage } from "@/lib/services/usage";
import { SAMPLE_TYPES } from "@/lib/services/voices";

// What you read aloud while recording, about 25 seconds at a normal pace
const LINES = [
  "Hey everyone, welcome back to the channel.",
  "Today we're building something I've wanted to make for a long time.",
  "Let's get straight into it.",
  "First, I'll show you how it works, and then we'll build it step by step.",
  "If you've ever wanted to hear your ideas in your own voice, this one's for you.",
  "Stick around till the end, because the best part is coming.",
];
// When each line comes up, from its word count at about 2.6 words a second
const LINE_STARTS = LINES.reduce<number[]>(
  (starts, line, index) => [...starts, index ? starts[index - 1] + LINES[index - 1].split(" ").length / 2.6 : 0],
  [],
);
const MIN_SECONDS = 10;
const MAX_SECONDS = 30;
// Uploaded samples are sent with every request in this voice, so keep them small
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;

// The first thing your cloned voice says
const PREVIEW_LINE = "[excited] Hey, it's me, inside Timbr. Write the script, and I'll read it in my own voice.";

type Sample = { uri: string; extension: string };

// 12.4 → "0:12"
function formatTime(seconds: number) {
  const whole = Math.floor(seconds);
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, "0")}`;
}

function Header({ step }: { step: 1 | 2 }) {
  const insets = useSafeAreaInsets();
  return (
    <View className="flex-row items-center px-3 pb-2 pt-3" style={Platform.OS === "android" ? { paddingTop: insets.top + 8 } : undefined}>
      <Pressable accessibilityRole="button" onPress={() => router.back()} hitSlop={8} className="h-11 w-20 justify-center">
        <Text className="pl-2 text-[15px] font-semibold text-muted">Cancel</Text>
      </Pressable>
      <Text className="flex-1 text-center text-[17px] font-bold text-ink">Clone your voice</Text>
      <Text className="w-20 text-center text-sm text-muted">{step}/2</Text>
    </View>
  );
}

// Step 1: read the lines aloud. The current line is big, the one before fades, and the rings follow
// your mic level. Or upload a clip of just you talking.
function RecordStep({ onSample }: { onSample: (sample: Sample) => void }) {
  // Set when you tap stop, so the recorder's own "finished" event only handles the 30-second auto-stop
  const stopping = useRef(false);
  const recorder = useAudioRecorder(
    { ...RecordingPresets.HIGH_QUALITY, numberOfChannels: 1, isMeteringEnabled: true },
    (status) => {
      if (!status.isFinished || stopping.current) return;
      setAudioModeAsync({ allowsRecording: false, playsInSilentMode: true }).catch(() => {});
      if (status.url) onSample({ uri: status.url, extension: "m4a" });
    },
  );
  const state = useAudioRecorderState(recorder, 100);
  const seconds = state.durationMillis / 1000;
  const recording = state.isRecording;
  const [recorded, setRecorded] = useState(0);

  const current = recording ? LINE_STARTS.findLastIndex((start) => seconds >= start) : 0;
  // Metering is in decibels, about -50 when quiet to 0 at the loudest
  const level = recording ? Math.min(Math.max(((state.metering ?? -60) + 50) / 50, 0), 1) : 0;

  const start = async () => {
    const { granted } = await requestRecordingPermissionsAsync();
    if (!granted) {
      Alert.alert("Timbr needs the microphone", "Turn on microphone access for Timbr in Settings to record your voice.");
      return;
    }
    try {
      await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true });
      await recorder.prepareToRecordAsync();
      stopping.current = false;
      // Stops by itself at 30 seconds; more doesn't make the clone better
      recorder.record({ forDuration: MAX_SECONDS });
    } catch (error) {
      Alert.alert("Couldn't start recording", messageFor(error));
    }
  };

  const stop = async () => {
    const length = seconds;
    stopping.current = true;
    await recorder.stop();
    // Recording mode sends playback to the earpiece on iPhone, so switch back for the preview
    await setAudioModeAsync({ allowsRecording: false, playsInSilentMode: true });
    setRecorded(length);
    if (length < MIN_SECONDS) {
      Alert.alert("A little longer", `Keep reading for at least ${MIN_SECONDS} seconds, so Timbo has enough of your voice.`);
      return;
    }
    if (recorder.uri) onSample({ uri: recorder.uri, extension: "m4a" });
  };

  // Leaving mid-recording turns recording mode off again
  useEffect(() => () => void setAudioModeAsync({ allowsRecording: false, playsInSilentMode: true }).catch(() => {}), []);

  const upload = async () => {
    try {
      const picked = await File.pickFileAsync({ mimeTypes: ["audio/*"] });
      if (picked.canceled) return;
      const file = picked.result;
      const extension = file.extension.replace(".", "").toLowerCase();
      if (!SAMPLE_TYPES[extension]) {
        Alert.alert("That file won't work", "Pick an MP3, M4A, WAV or AAC file.");
        return;
      }
      if ((file.size ?? 0) > MAX_UPLOAD_BYTES) {
        Alert.alert("That file is too big", "Use 10 to 30 seconds of just you talking (under 5 MB).");
        return;
      }
      onSample({ uri: file.uri, extension });
    } catch (error) {
      Alert.alert("Couldn't open that file", messageFor(error));
    }
  };

  const hint = !recording
    ? "Tap the button and read the lines out loud, somewhere quiet."
    : seconds < MIN_SECONDS
      ? "Keep going. 10 to 20 seconds is enough."
      : "That's plenty. Finish the line and tap Done.";

  return (
    <View className="flex-1 gap-[18px] px-[26px] pb-4 pt-3">
      <View className="gap-2" style={{ minHeight: 150 }}>
        {current > 0 && <Text className="text-[17px] font-semibold leading-6 text-muted/60">{LINES[current - 1]}</Text>}
        <Text className="text-[21px] font-semibold leading-7 text-ink">{LINES[current]}</Text>
        {current < LINES.length - 1 && <Text className="text-[17px] font-semibold leading-6 text-muted">{LINES[current + 1]}</Text>}
      </View>

      {/* Three rings that grow with your voice around the record / stop button */}
      <View className="h-[190px] w-[190px] items-center justify-center self-center">
        {[0, 20, 40].map((inset, index) => (
          <View
            key={inset}
            className="absolute rounded-full border-2"
            style={{
              top: inset,
              bottom: inset,
              left: inset,
              right: inset,
              borderColor: `rgba(214, 58, 48, ${recording ? [0.18, 0.32, 0.55][index] : 0.12})`,
              transform: [{ scale: 1 + level * (0.04 + index * 0.05) }],
            }}
          />
        ))}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={recording ? "Stop recording" : "Start recording"}
          onPress={recording ? stop : start}
          className={`h-[70px] w-[70px] items-center justify-center bg-danger active:opacity-80 ${recording ? "rounded-[22px]" : "rounded-full"}`}
          style={{ boxShadow: "0 0 40px 8px rgba(214, 58, 48, 0.3)" }}
        >
          {recording ? (
            <View className="h-6 w-6 rounded-md bg-white" />
          ) : (
            <SymbolView name={{ ios: "mic.fill", android: "mic" }} size={28} tintColor="#ffffff" />
          )}
        </Pressable>
      </View>

      <Text className="text-center text-[32px] font-extrabold text-ink" style={{ fontVariant: ["tabular-nums"] }}>
        {formatTime(recording ? seconds : recorded)}
      </Text>
      <View className="items-center">
        <Waveform bars={50} height={40} seed={41} barWidth={3} color={recording ? colors.danger : colors.line} />
      </View>
      <Text className="text-center text-[15px] text-muted">{hint}</Text>

      <View className="mt-auto flex-row gap-2">
        <Pressable
          accessibilityRole="button"
          onPress={upload}
          disabled={recording}
          className={`h-[52px] flex-1 items-center justify-center rounded-button border border-line active:opacity-80 ${recording ? "opacity-40" : ""}`}
        >
          <Text className="text-base font-bold text-ink">Upload file</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          onPress={stop}
          disabled={!recording || seconds < MIN_SECONDS}
          className={`h-[52px] flex-1 items-center justify-center rounded-button bg-button active:opacity-80 ${!recording || seconds < MIN_SECONDS ? "opacity-40" : ""}`}
        >
          <Text className="text-base font-bold text-on-button">Done</Text>
        </Pressable>
      </View>
    </View>
  );
}

// Step 2: Timbo speaks a line in the cloned voice (one free Fish request), then you name it and save
function ReviewStep({ sample, onRetake }: { sample: Sample; onRetake: () => void }) {
  const { user } = useUser();
  const supabase = useSupabase();
  const save = useCreateVoice();
  const player = useAudioPlayer(null);
  const status = useAudioPlayerStatus(player);
  const [name, setName] = useState(user?.firstName ? `${user.firstName}'s voice` : "My voice");
  // Optional: shown instead of the initial wherever this voice appears
  const [photo, setPhoto] = useState<string | null>(null);

  const pickPhoto = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ["images"], allowsEditing: true, aspect: [1, 1], quality: 0.7 });
    const asset = result.assets?.[0];
    if (!result.canceled && asset) setPhoto(asset.uri);
  };

  const clone = useMutation({
    mutationFn: async () => {
      const file = new File(sample.uri);
      const [bytes, data] = await Promise.all([file.arrayBuffer(), file.base64()]);
      const speech = await createSpeech({ input: PREVIEW_LINE, reference: { data, format: sample.extension } });
      if (user) logUsage(supabase, user.id, { kind: "CLONE", model: speech.model, cost_usd: 0 }).catch(() => {});
      // Played from the cache; saving the voice keeps it under the voice's own name
      const uri = await saveAudio("clone-draft-preview", speech.audio);
      return { sample: bytes, preview: speech.audio, uri };
    },
    onSuccess: ({ uri }) => {
      player.replace({ uri });
      player.play();
    },
  });
  const { mutate } = clone;

  // Starts as soon as this step opens. The ref stops a second request when React runs effects twice
  // in development.
  const started = useRef(false);
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    mutate();
  }, [mutate]);

  const toggle = async () => {
    if (status.playing) return player.pause();
    if (status.didJustFinish || status.currentTime >= status.duration - 0.2) await player.seekTo(0);
    player.play();
  };

  // A cloned voice that isn't saved yet: Cancel or swiping the sheet down asks before throwing it away
  const disablePrevention = usePreventRemove(clone.isSuccess, ({ repeat }) =>
    Alert.alert("Discard this voice?", "It isn't saved yet. Cloning it again uses another free request.", [
      { text: "Keep editing", style: "cancel" },
      { text: "Discard", style: "destructive", onPress: repeat },
    ]),
  );

  const finish = () => {
    if (!clone.data || !name.trim()) return;
    save.mutate(
      { name: name.trim(), sample: clone.data.sample, extension: sample.extension, preview: clone.data.preview, photo },
      {
        onSuccess: () => {
          disablePrevention();
          router.back();
        },
        onError: (error) => Alert.alert("Couldn't save your voice", messageFor(error)),
      },
    );
  };

  // Scrolls above the keyboard, so the Name field never hides the Save button
  return (
    <View className="flex-1">
      <ScrollView className="flex-1" contentContainerClassName="gap-5 px-[26px] pb-4 pt-6" keyboardShouldPersistTaps="handled">
        <View className="items-center gap-3">
          <Timbo stand state={clone.isPending ? "thinking" : clone.isError ? "error" : "done"} size={120} />
          <Text className="text-center text-xl font-extrabold text-ink">
            {clone.isPending ? "Learning your voice…" : clone.isError ? "Couldn't clone that one" : "Here's you in Timbr"}
          </Text>
          <Text className="text-center text-[15px] text-muted">
            {clone.isPending
              ? "Usually 5 to 10 seconds"
              : clone.isError
                ? messageFor(clone.error)
                : "That's your cloned voice. Play it again, or record once more if it doesn't sound like you."}
          </Text>
        </View>

        {clone.isSuccess && (
          <View className="flex-row items-center gap-3 rounded-card border border-line bg-card p-3">
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={status.playing ? "Pause" : "Play your cloned voice"}
              onPress={toggle}
              className="h-11 w-11 items-center justify-center rounded-full bg-button active:opacity-80"
            >
              <SymbolView
                name={status.playing ? { ios: "pause.fill", android: "pause" } : { ios: "play.fill", android: "play_arrow" }}
                size={17}
                tintColor={colors["on-button"]}
              />
            </Pressable>
            <View className="flex-1">
              <Waveform stretch bars={36} height={30} seed={17} />
            </View>
          </View>
        )}

        {clone.isSuccess && (
          <View className="gap-1.5">
            <Text className="text-[13px] text-muted">Name</Text>
            <TextInput
              value={name}
              onChangeText={setName}
              maxLength={30}
              returnKeyType="done"
              className="h-[50px] rounded-button border border-line bg-card px-4 text-base text-ink"
            />
          </View>
        )}

        {clone.isSuccess && (
          <View className="gap-1.5">
            <Text className="text-[13px] text-muted">Photo (optional)</Text>
            <View className="flex-row items-center gap-3">
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={photo ? "Change photo" : "Add a photo"}
                onPress={pickPhoto}
                className="h-14 w-14 items-center justify-center overflow-hidden rounded-full border border-dashed border-line bg-card active:opacity-80"
              >
                {photo ? (
                  <Image source={{ uri: photo }} style={{ width: 56, height: 56 }} contentFit="cover" />
                ) : (
                  <SymbolView name={{ ios: "camera.fill", android: "photo_camera" }} size={20} tintColor={colors.muted} />
                )}
              </Pressable>
              <Pressable accessibilityRole="button" onPress={pickPhoto} hitSlop={6}>
                <Text className="text-[15px] font-bold text-accent">{photo ? "Change photo" : "Add a photo"}</Text>
              </Pressable>
              {photo && (
                <Pressable accessibilityRole="button" onPress={() => setPhoto(null)} hitSlop={6}>
                  <Text className="text-[15px] font-semibold text-muted">Remove</Text>
                </Pressable>
              )}
            </View>
          </View>
        )}

      </ScrollView>

        <View className="flex-row gap-2 px-[26px] pt-2">
          <Pressable
            accessibilityRole="button"
            onPress={onRetake}
            disabled={save.isPending}
            className="h-[52px] flex-1 items-center justify-center rounded-button border border-line active:opacity-80"
          >
            <Text className="text-base font-bold text-ink">Record again</Text>
          </Pressable>
          {clone.isError ? (
            <Pressable
              accessibilityRole="button"
              onPress={() => mutate()}
              className="h-[52px] flex-1 items-center justify-center rounded-button bg-button active:opacity-80"
            >
              <Text className="text-base font-bold text-on-button">Try again</Text>
            </Pressable>
          ) : (
            <Pressable
              accessibilityRole="button"
              onPress={finish}
              disabled={!clone.isSuccess || save.isPending || !name.trim()}
              className={`h-[52px] flex-1 items-center justify-center rounded-button bg-button active:opacity-80 ${clone.isSuccess ? "" : "opacity-40"}`}
            >
              {save.isPending ? <ActivityIndicator color={colors["on-button"]} /> : <Text className="text-base font-bold text-on-button">Save voice</Text>}
            </Pressable>
          )}
        </View>
    </View>
  );
}

// Clone your voice: record about 20 seconds (or upload a clip), hear it, name it and save.
// Fish clones from the sample on every request, so saving just stores the sample.
export default function Clone() {
  const insets = useSafeAreaInsets();
  const [sample, setSample] = useState<Sample | null>(null);

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-background"
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      style={{ paddingBottom: Math.max(insets.bottom, 16) }}
    >
      <Header step={sample ? 2 : 1} />
      {sample ? <ReviewStep sample={sample} onRetake={() => setSample(null)} /> : <RecordStep onSample={setSample} />}
    </KeyboardAvoidingView>
  );
}

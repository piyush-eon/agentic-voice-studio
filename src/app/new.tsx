import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Chip } from "@/components/chip";
import { VoicePicker } from "@/components/voice-picker";
import { Timbo } from "@/components/timbo";
import colors from "@/constants/colors";
import { useCreateProject } from "@/hooks/mutations/use-project-mutations";
import { messageFor } from "@/lib/errors";
import { findFormat, FORMATS, type ProjectFormat } from "@/lib/formats";
import { titleFromBrief } from "@/lib/services/projects";
import { LIBRARY_VOICES } from "@/lib/voices";
import { useStudioStore } from "@/store/studio-store";

const LENGTHS = ["15s", "30s", "60s"] as const;
// Separate from the format: any format can be one narrator or a Host and Guest conversation
const SPEAKERS = [
  { value: 1, label: "One voice" },
  { value: 2, label: "Two voices" },
] as const;
const SUGGESTIONS = [
  "60s narration: the history of the internet in 5 moments",
  "Podcast intro: this week, why AI coding agents still need humans",
];

const label = "text-[13px] text-muted";

// Opened from the "+" (empty), or from one of Home's ideas (filled in through the params)
export default function NewVoiceOver() {
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ idea?: string; format?: string; length?: string; speakers?: string }>();
  const [idea, setIdea] = useState(params.idea ?? "");
  const [format, setFormat] = useState<ProjectFormat>(findFormat(params.format ?? "SHORT").value);
  const [length, setLength] = useState<(typeof LENGTHS)[number]>(LENGTHS.find((item) => item === params.length) ?? "30s");
  const [speakers, setSpeakers] = useState<1 | 2>(params.speakers === "2" ? 2 : 1);
  const guestVoice = useStudioStore((state) => state.guestVoice) ?? LIBRARY_VOICES[1].id;
  const setGuestVoice = useStudioStore((state) => state.setGuestVoice);
  const createProject = useCreateProject();

  const start = () => {
    const brief = idea.trim();
    if (!brief) {
      Alert.alert("Describe your idea first", "Or tap one of the examples below.");
      return;
    }
    createProject.mutate(
      {
        title: titleFromBrief(brief),
        brief,
        format,
        target_seconds: parseInt(length, 10),
        speakers,
      },
      {
        // Closes this modal and opens the Studio tab, where the agent starts writing straight away
        onSuccess: (project) => {
          // Close this sheet first, then switch to the Studio tab, so Studio isn't stacked on top as another sheet
          useStudioStore.getState().setProjectId(project.id);
          router.dismiss();
          router.navigate("/studio");
        },
        onError: (error) => Alert.alert("Couldn't start the voice-over", messageFor(error)),
      },
    );
  };

  return (
    <KeyboardAvoidingView className="flex-1 bg-background" behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <View
        className="flex-row items-center px-3 pb-1 pt-3"
        style={Platform.OS === "android" ? { paddingTop: insets.top + 8 } : undefined}
      >
        <Pressable accessibilityRole="button" onPress={() => router.back()} hitSlop={8} className="h-11 w-[72px] justify-center">
          <Text className="pl-2 text-base font-semibold text-accent">Close</Text>
        </Pressable>
        <Text className="flex-1 text-center text-base font-bold text-ink">Plan a voice-over</Text>
        <View className="h-11 w-[72px]" />
      </View>

      <ScrollView contentContainerClassName="gap-4 px-5 pb-5 pt-2" keyboardShouldPersistTaps="handled">
        <View className="flex-row items-center gap-3">
          <Timbo state="idle" size={56} />
          <View className="flex-1 gap-0.5">
            <Text className="text-[23px] font-extrabold tracking-[-0.4px] text-ink">What should we voice?</Text>
            <Text className="text-sm text-muted">Timbo plans it, checks facts and writes the script.</Text>
          </View>
        </View>

        <View className="gap-1.5 rounded-card border border-line bg-card p-3.5">
          <Text className={label}>Your idea</Text>
          <TextInput
            value={idea}
            onChangeText={setIdea}
            placeholder="e.g. 30s Short on how React Server Components work, use the official docs"
            placeholderTextColor={colors.muted}
            multiline
            className="min-h-[72px] p-0 text-base leading-[22px] tracking-normal text-ink"
            style={{ textAlignVertical: "top" }}
          />
        </View>

        <View className="gap-2">
          <Text className={label}>Format</Text>
          <View className="flex-row flex-wrap gap-2">
            {FORMATS.map((item) => (
              <Chip key={item.value} label={item.label} selected={format === item.value} onPress={() => setFormat(item.value)} />
            ))}
          </View>
        </View>

        <View className="gap-2">
          <Text className={label}>Length</Text>
          <View className="flex-row flex-wrap gap-2">
            {LENGTHS.map((item) => (
              <Chip key={item} label={item} selected={length === item} onPress={() => setLength(item)} />
            ))}
          </View>
        </View>

        <View className="gap-2">
          <Text className={label}>Voices</Text>
          <View className="flex-row flex-wrap gap-2">
            {SPEAKERS.map((item) => (
              <Chip key={item.value} label={item.label} selected={speakers === item.value} onPress={() => setSpeakers(item.value)} />
            ))}
          </View>
        </View>

        {speakers === 2 ? (
          <>
            <View className="gap-2">
              <Text className={label}>Host</Text>
              <VoicePicker />
            </View>
            <View className="gap-2">
              <Text className={label}>Guest</Text>
              <VoicePicker value={guestVoice} onChange={setGuestVoice} />
            </View>
          </>
        ) : (
          <View className="gap-2">
            <Text className={label}>Voice</Text>
            <VoicePicker />
          </View>
        )}

        <View className="gap-2">
          <Text className={label}>Or try one</Text>
          {SUGGESTIONS.map((suggestion) => (
            <Pressable
              key={suggestion}
              accessibilityRole="button"
              onPress={() => setIdea(suggestion)}
              className="rounded-button border border-dashed border-line p-3 active:opacity-80"
            >
              <Text className="text-sm text-ink">{suggestion}</Text>
            </Pressable>
          ))}
        </View>
      </ScrollView>

      <View className="px-5 pt-2" style={{ paddingBottom: Math.max(insets.bottom, 16) }}>
        <Pressable
          accessibilityRole="button"
          onPress={start}
          disabled={createProject.isPending}
          className="h-[54px] items-center justify-center rounded-2xl bg-button active:opacity-80"
        >
          {createProject.isPending ? (
            <ActivityIndicator color={colors["on-button"]} />
          ) : (
            <Text className="text-base font-bold text-on-button">Start with Timbo</Text>
          )}
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

import { router } from "expo-router";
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
import { Timbo } from "@/components/timbo";
import colors from "@/constants/colors";
import { useCreateProject } from "@/hooks/mutations/use-project-mutations";
import { useVoicesQuery } from "@/hooks/queries/use-voices-query";
import { messageFor } from "@/lib/errors";
import { useStudioStore } from "@/store/studio-store";

const FORMATS = ["Short", "Narration", "Dialogue"] as const;
const LENGTHS = ["15s", "30s", "60s"] as const;
const SUGGESTIONS = [
  "60s narration: the history of the internet in 5 moments",
  "Podcast cold open: two hosts on AI coding agents",
];

const label = "text-[13px] text-muted";

// First line of the idea, cut to fit a card. The agent can rename it later.
function titleFrom(idea: string) {
  const line = idea.split("\n")[0].trim();
  return line.length > 48 ? `${line.slice(0, 47).trimEnd()}…` : line;
}

export default function NewVoiceOver() {
  const insets = useSafeAreaInsets();
  const [idea, setIdea] = useState("");
  const [format, setFormat] = useState<(typeof FORMATS)[number]>("Short");
  const [length, setLength] = useState<(typeof LENGTHS)[number]>("30s");
  const createProject = useCreateProject();
  const delivery = useStudioStore((state) => state.delivery);
  const clone = useVoicesQuery().data?.[0];

  const start = () => {
    const brief = idea.trim();
    if (!brief) {
      Alert.alert("Describe your idea first", "Or tap one of the examples below.");
      return;
    }
    createProject.mutate(
      {
        title: titleFrom(brief),
        brief,
        // Short and Narration are both one voice; the brief tells the agent which style to write
        format: format === "Dialogue" ? "DIALOGUE" : "VOICEOVER",
        target_seconds: parseInt(length, 10),
      },
      {
        // Closes this modal and opens the Studio tab on the new project. Nothing is sent to the agent yet.
        onSuccess: (project) => router.navigate({ pathname: "/studio", params: { projectId: project.id } }),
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
        <Text className="flex-1 text-center text-base font-bold text-ink">New voice-over</Text>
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
              <Chip key={item} label={item} selected={format === item} onPress={() => setFormat(item)} />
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

        <View className="flex-row items-center gap-3 rounded-card border border-line bg-card p-3">
          <View className="h-9 w-9 items-center justify-center rounded-full bg-[#2350c8]">
            <Text className="text-sm font-extrabold text-on-button">P</Text>
          </View>
          <View className="flex-1 gap-px">
            <Text className={label}>Voice</Text>
            <Text className="text-[15px] font-bold text-ink">
              {clone ? `${clone.name} (cloned)` : "Library voice"} · {delivery}
            </Text>
          </View>
          <Text className={label}>Change ›</Text>
        </View>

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

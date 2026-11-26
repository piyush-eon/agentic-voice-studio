import { router } from "expo-router";
import { useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Chip } from "@/components/chip";
import { Timbo } from "@/components/timbo";
import colors from "@/constants/colors";

const FORMATS = ["Short", "Narration", "Dialogue"] as const;
const LENGTHS = ["15s", "30s", "60s"] as const;
const SUGGESTIONS = [
  "60s narration: the history of the internet in 5 moments",
  "Podcast cold open: two hosts on AI coding agents",
];

const label = "text-[13px] text-muted";

export default function NewVoiceOver() {
  const insets = useSafeAreaInsets();
  const [idea, setIdea] = useState("");
  const [format, setFormat] = useState<(typeof FORMATS)[number]>("Short");
  const [length, setLength] = useState<(typeof LENGTHS)[number]>("30s");

  const start = () => {
    // Closes this modal and opens the Studio tab with the idea. Nothing is sent to the agent yet.
    router.navigate({ pathname: "/studio", params: { idea: idea.trim(), format, length } });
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
            <Text className="text-[15px] font-bold text-ink">You (cloned) · Energetic</Text>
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
          className="h-[54px] items-center justify-center rounded-2xl bg-button active:opacity-80"
        >
          <Text className="text-base font-bold text-on-button">Start with Timbo</Text>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

import { router } from "expo-router";
import { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Chip } from "@/components/chip";
import { Timbo } from "@/components/timbo";
import { colors, radius } from "@/constants/theme";

const FORMATS = ["Short", "Narration", "Dialogue"] as const;
const LENGTHS = ["15s", "30s", "60s"] as const;
const SUGGESTIONS = [
  "60s narration: the history of the internet in 5 moments",
  "Podcast cold open: two hosts on AI coding agents",
];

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
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <View style={[styles.header, Platform.OS === "android" && { paddingTop: insets.top + 8 }]}>
        <Pressable accessibilityRole="button" onPress={() => router.back()} hitSlop={8} style={styles.headerSide}>
          <Text style={styles.close}>Close</Text>
        </Pressable>
        <Text style={styles.headerTitle}>New voice-over</Text>
        <View style={styles.headerSide} />
      </View>

      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.intro}>
          <Timbo state="idle" size={56} />
          <View style={styles.introText}>
            <Text style={styles.title}>What should we voice?</Text>
            <Text style={styles.subtitle}>Timbo plans it, checks facts and writes the script.</Text>
          </View>
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Your idea</Text>
          <TextInput
            value={idea}
            onChangeText={setIdea}
            placeholder="e.g. 30s Short on how React Server Components work, use the official docs"
            placeholderTextColor={colors.muted}
            multiline
            style={styles.input}
          />
        </View>

        <View style={styles.group}>
          <Text style={styles.label}>Format</Text>
          <View style={styles.chips}>
            {FORMATS.map((item) => (
              <Chip key={item} label={item} selected={format === item} onPress={() => setFormat(item)} />
            ))}
          </View>
        </View>

        <View style={styles.group}>
          <Text style={styles.label}>Length</Text>
          <View style={styles.chips}>
            {LENGTHS.map((item) => (
              <Chip key={item} label={item} selected={length === item} onPress={() => setLength(item)} />
            ))}
          </View>
        </View>

        <View style={styles.voiceRow}>
          <View style={styles.voiceAvatar}>
            <Text style={styles.voiceAvatarText}>P</Text>
          </View>
          <View style={styles.voiceText}>
            <Text style={styles.label}>Voice</Text>
            <Text style={styles.voiceName}>You (cloned) · Energetic</Text>
          </View>
          <Text style={styles.label}>Change ›</Text>
        </View>

        <View style={styles.group}>
          <Text style={styles.label}>Or try one</Text>
          {SUGGESTIONS.map((suggestion) => (
            <Pressable
              key={suggestion}
              accessibilityRole="button"
              onPress={() => setIdea(suggestion)}
              style={({ pressed }) => [styles.suggestion, pressed && styles.pressed]}
            >
              <Text style={styles.suggestionText}>{suggestion}</Text>
            </Pressable>
          ))}
        </View>
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 16) }]}>
        <Pressable
          accessibilityRole="button"
          onPress={start}
          style={({ pressed }) => [styles.startButton, pressed && styles.pressed]}
        >
          <Text style={styles.startText}>Start with Timbo</Text>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingTop: 12,
    paddingBottom: 4,
  },
  headerSide: {
    width: 72,
    height: 44,
    justifyContent: "center",
  },
  close: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.accent,
    paddingLeft: 8,
  },
  headerTitle: {
    flex: 1,
    textAlign: "center",
    fontSize: 16,
    fontWeight: "700",
    color: colors.text,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 20,
    gap: 16,
  },
  intro: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  introText: {
    flex: 1,
    gap: 2,
  },
  title: {
    fontSize: 23,
    fontWeight: "800",
    letterSpacing: -0.4,
    color: colors.text,
  },
  subtitle: {
    fontSize: 14,
    color: colors.muted,
  },
  field: {
    padding: 14,
    borderRadius: radius.card,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.line,
    gap: 6,
  },
  label: {
    fontSize: 13,
    color: colors.muted,
  },
  input: {
    minHeight: 72,
    fontSize: 16,
    lineHeight: 22,
    color: colors.text,
    textAlignVertical: "top",
    padding: 0,
  },
  group: {
    gap: 8,
  },
  chips: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  voiceRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 12,
    borderRadius: radius.card,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.line,
  },
  voiceAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#2350c8",
    alignItems: "center",
    justifyContent: "center",
  },
  voiceAvatarText: {
    fontSize: 14,
    fontWeight: "800",
    color: colors.onButton,
  },
  voiceText: {
    flex: 1,
    gap: 1,
  },
  voiceName: {
    fontSize: 15,
    fontWeight: "700",
    color: colors.text,
  },
  suggestion: {
    padding: 12,
    borderRadius: radius.button,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: colors.line,
  },
  suggestionText: {
    fontSize: 14,
    color: colors.text,
  },
  footer: {
    paddingHorizontal: 20,
    paddingTop: 8,
  },
  startButton: {
    height: 54,
    borderRadius: 16,
    backgroundColor: colors.button,
    alignItems: "center",
    justifyContent: "center",
  },
  startText: {
    fontSize: 16,
    fontWeight: "700",
    color: colors.onButton,
  },
  pressed: {
    opacity: 0.85,
  },
});

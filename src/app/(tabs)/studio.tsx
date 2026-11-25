import { useLocalSearchParams } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useEffect, useState } from "react";
import {
  Alert,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-screens/experimental";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Timbo } from "@/components/timbo";
import { colors, radius } from "@/constants/theme";

const SAMPLE_IDEA = "20s Short on how Next.js prefetches links. Use the official docs.";

const STEPS = [
  { label: "Planned: hook, how it works, one tip", done: true },
  { label: "Read nextjs.org/docs/…/link", done: true },
  { label: "Writing draft", done: false },
];

export default function Studio() {
  const insets = useSafeAreaInsets();
  const { idea } = useLocalSearchParams<{ idea?: string }>();
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState<string[]>([]);
  const [keyboardOpen, setKeyboardOpen] = useState(false);

  useEffect(() => {
    // iOS fires the "will" events in step with the keyboard animation; Android only has "did"
    const showEvent = Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow";
    const hideEvent = Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide";
    const show = Keyboard.addListener(showEvent, () => setKeyboardOpen(true));
    const hide = Keyboard.addListener(hideEvent, () => setKeyboardOpen(false));
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);

  const send = () => {
    const text = message.trim();
    if (!text) return;
    // UI only for now: the message shows in the chat but isn't sent to the agent
    setSent((previous) => [...previous, text]);
    setMessage("");
  };

  return (
    <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
        <Text style={styles.title}>Studio</Text>
        <Text style={styles.modelTag}>Free · Nemotron</Text>
      </View>

      <ScrollView contentContainerStyle={styles.chat} keyboardShouldPersistTaps="handled">
        <Text style={styles.userBubble}>{idea || SAMPLE_IDEA}</Text>

        <View style={styles.agentRow}>
          <Timbo state="thinking" size={46} />
          <View>
            <Text style={styles.agentTitle}>Working on it</Text>
            <Text style={styles.muted}>3 steps · 9s</Text>
          </View>
        </View>

        <View style={styles.timeline}>
          {STEPS.map((step) => (
            <View key={step.label} style={styles.step}>
              <View style={[styles.stepDot, step.done ? styles.stepDone : styles.stepRunning]} />
              <Text style={styles.stepText}>{step.label}</Text>
            </View>
          ))}
        </View>

        <View style={styles.draft}>
          <View style={styles.draftHeader}>
            <Text style={styles.draftTitle}>Draft v1</Text>
            <Text style={styles.savedTag}>Saved</Text>
          </View>
          <Text style={styles.script}>
            <Text style={styles.deliveryTag}>[excited]</Text> Your links load before anyone clicks them.{" "}
            <Text style={styles.deliveryTag}>[pause]</Text> Next.js prefetches every Link in view…
          </Text>
          <View style={styles.meter}>
            <View style={styles.meterLabels}>
              <Text style={styles.muted}>Length</Text>
              <Text style={styles.muted}>19s of 20s</Text>
            </View>
            <View style={styles.meterTrack}>
              <View style={styles.meterFill} />
              <View style={styles.meterTarget} />
            </View>
          </View>
        </View>

        <View style={styles.actions}>
          <Pressable
            accessibilityRole="button"
            style={({ pressed }) => [styles.secondaryButton, pressed && styles.pressed]}
          >
            <Text style={styles.secondaryText}>Revise</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            onPress={() => Alert.alert("Approve and record", "The record sheet is the next screen we build.")}
            style={({ pressed }) => [styles.primaryButton, pressed && styles.pressed]}
          >
            <Text style={styles.primaryText}>Approve and record</Text>
          </Pressable>
        </View>

        {sent.map((text, i) => (
          <Text key={i} style={styles.userBubble}>
            {text}
          </Text>
        ))}
      </ScrollView>

      {/* The native safe area's bottom inset includes the tab bar, so the input sits right above it.
          While the keyboard is open it covers the tab bar, so that inset is dropped. */}
      <SafeAreaView edges={{ bottom: !keyboardOpen }} style={styles.composerArea}>
        <View style={styles.composer}>
          <TextInput
            value={message}
            onChangeText={setMessage}
            placeholder="Ask for changes…"
            placeholderTextColor={colors.muted}
            style={styles.composerInput}
            returnKeyType="send"
            onSubmitEditing={send}
          />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Send"
            onPress={send}
            style={({ pressed }) => [styles.sendButton, pressed && styles.pressed]}
          >
            <SymbolView name={{ ios: "arrow.up", android: "arrow_upward" }} size={18} tintColor={colors.accent} />
          </Pressable>
        </View>
      </SafeAreaView>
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
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingBottom: 12,
  },
  title: {
    fontSize: 26,
    fontWeight: "800",
    letterSpacing: -0.3,
    color: colors.text,
  },
  modelTag: {
    fontSize: 12,
    fontWeight: "700",
    color: colors.accent,
    backgroundColor: colors.accentSoft,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.tag,
    overflow: "hidden",
  },
  chat: {
    paddingHorizontal: 16,
    paddingBottom: 16,
    gap: 12,
  },
  userBubble: {
    alignSelf: "flex-end",
    maxWidth: "86%",
    paddingHorizontal: 13,
    paddingVertical: 10,
    borderRadius: 18,
    borderBottomRightRadius: 6,
    backgroundColor: colors.button,
    color: colors.onButton,
    fontSize: 15,
    lineHeight: 20,
    overflow: "hidden",
  },
  agentRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  agentTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: colors.text,
  },
  muted: {
    fontSize: 13,
    color: colors.muted,
  },
  timeline: {
    marginLeft: 22,
    paddingLeft: 10,
    paddingVertical: 2,
    borderLeftWidth: 1,
    borderStyle: "dashed",
    borderColor: colors.line,
    gap: 8,
  },
  step: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
  },
  stepDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  stepDone: {
    backgroundColor: colors.ok,
  },
  stepRunning: {
    backgroundColor: colors.accent,
    boxShadow: `0 0 0 4px ${colors.accentSoft}`,
  },
  stepText: {
    fontSize: 14,
    color: colors.muted,
  },
  draft: {
    padding: 14,
    borderRadius: radius.card,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.line,
    gap: 10,
  },
  draftHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  draftTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: colors.text,
  },
  savedTag: {
    fontSize: 12,
    fontWeight: "700",
    color: colors.accent,
    backgroundColor: colors.accentSoft,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.tag,
    overflow: "hidden",
  },
  script: {
    fontSize: 15,
    lineHeight: 22,
    color: colors.text,
  },
  deliveryTag: {
    fontWeight: "700",
    color: colors.accent,
  },
  meter: {
    gap: 6,
  },
  meterLabels: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  meterTrack: {
    height: 7,
    borderRadius: 4,
    backgroundColor: colors.line,
  },
  meterFill: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    width: "86%",
    borderRadius: 4,
    backgroundColor: colors.ok,
  },
  meterTarget: {
    position: "absolute",
    left: "90%",
    top: -3,
    bottom: -3,
    width: 2,
    backgroundColor: colors.text,
  },
  actions: {
    flexDirection: "row",
    gap: 8,
  },
  secondaryButton: {
    flex: 1,
    height: 50,
    borderRadius: radius.button,
    backgroundColor: colors.accentSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  secondaryText: {
    fontSize: 16,
    fontWeight: "700",
    color: colors.accent,
  },
  primaryButton: {
    flex: 1.4,
    height: 50,
    borderRadius: radius.button,
    backgroundColor: colors.button,
    alignItems: "center",
    justifyContent: "center",
  },
  primaryText: {
    fontSize: 16,
    fontWeight: "700",
    color: colors.onButton,
  },
  composerArea: {
    // SafeAreaView from react-native-screens defaults to flex: 1, which made it take half the screen
    flex: 0,
    paddingHorizontal: 16,
  },
  composer: {
    height: 52,
    marginBottom: 8,
    paddingLeft: 16,
    paddingRight: 8,
    borderRadius: radius.card,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.line,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  composerInput: {
    flex: 1,
    fontSize: 15,
    color: colors.text,
  },
  sendButton: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: colors.accentSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  pressed: {
    opacity: 0.85,
  },
});

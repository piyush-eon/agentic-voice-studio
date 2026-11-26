import { useLocalSearchParams } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useEffect, useState } from "react";
import { Alert, Keyboard, KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-screens/experimental";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Timbo } from "@/components/timbo";
import colors from "@/constants/colors";
import { useProjectQuery } from "@/hooks/queries/use-projects-query";
import { usePlan } from "@/hooks/use-plan";

const SAMPLE_IDEA = "20s Short on how Next.js prefetches links. Use the official docs.";

const STEPS = [
  { label: "Planned: hook, how it works, one tip", done: true },
  { label: "Read nextjs.org/docs/…/link", done: true },
  { label: "Writing draft", done: false },
];

const userBubble =
  "max-w-[86%] self-end overflow-hidden rounded-[18px] rounded-br-md bg-button px-[13px] py-2.5 text-[15px] leading-5 text-on-button";
const tag = "overflow-hidden rounded-tag bg-accent-soft px-2 py-[3px] text-xs font-bold text-accent";

export default function Studio() {
  const insets = useSafeAreaInsets();
  // Opened from New voice-over or a Home draft; the agent and script steps below are still mock UI
  const { projectId } = useLocalSearchParams<{ projectId?: string }>();
  const { data: project } = useProjectQuery(projectId);
  const { pro } = usePlan();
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
    <KeyboardAvoidingView className="flex-1 bg-background" behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <View className="flex-row items-center justify-between px-5 pb-3" style={{ paddingTop: insets.top + 12 }}>
        <Text className="text-[26px] font-extrabold tracking-[-0.3px] text-ink">Studio</Text>
        {/* The Pro model gets picked from OpenRouter once the credits arrive */}
        <Text className={tag}>{pro ? "Pro" : "Free · Nemotron"}</Text>
      </View>

      <ScrollView contentContainerClassName="gap-3 px-4 pb-4" keyboardShouldPersistTaps="handled">
        <Text className={userBubble}>{project?.brief || SAMPLE_IDEA}</Text>

        <View className="flex-row items-center gap-3">
          <Timbo state="thinking" size={46} />
          <View>
            <Text className="text-base font-bold text-ink">Working on it</Text>
            <Text className="text-[13px] text-muted">3 steps · 9s</Text>
          </View>
        </View>

        <View className="ml-[22px] gap-2 border-l border-dashed border-line py-0.5 pl-2.5">
          {STEPS.map((step) => (
            <View key={step.label} className="flex-row items-center gap-[9px]">
              <View
                className={`h-2 w-2 rounded-full ${step.done ? "bg-ok" : "bg-accent"}`}
                style={step.done ? undefined : { boxShadow: `0 0 0 4px ${colors["accent-soft"]}` }}
              />
              <Text className="text-sm text-muted">{step.label}</Text>
            </View>
          ))}
        </View>

        <View className="gap-2.5 rounded-card border border-line bg-card p-3.5">
          <View className="flex-row items-center justify-between">
            <Text className="text-base font-bold text-ink">Draft v1</Text>
            <Text className={tag}>Saved</Text>
          </View>
          <Text className="text-[15px] leading-[22px] text-ink">
            <Text className="font-bold text-accent">[excited]</Text> Your links load before anyone clicks them.{" "}
            <Text className="font-bold text-accent">[pause]</Text> Next.js prefetches every Link in view…
          </Text>
          <View className="gap-1.5">
            <View className="flex-row justify-between">
              <Text className="text-[13px] text-muted">Length</Text>
              <Text className="text-[13px] text-muted">19s of 20s</Text>
            </View>
            <View className="h-[7px] rounded bg-line">
              <View className="absolute inset-y-0 left-0 w-[86%] rounded bg-ok" />
              <View className="absolute -bottom-[3px] -top-[3px] left-[90%] w-0.5 bg-ink" />
            </View>
          </View>
        </View>

        <View className="flex-row gap-2">
          <Pressable
            accessibilityRole="button"
            className="h-[50px] flex-1 items-center justify-center rounded-button bg-accent-soft active:opacity-80"
          >
            <Text className="text-base font-bold text-accent">Revise</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            onPress={() => Alert.alert("Approve and record", "The record sheet is the next screen we build.")}
            className="h-[50px] flex-[1.4] items-center justify-center rounded-button bg-button active:opacity-80"
          >
            <Text className="text-base font-bold text-on-button">Approve and record</Text>
          </Pressable>
        </View>

        {sent.map((text, i) => (
          <Text key={i} className={userBubble}>
            {text}
          </Text>
        ))}
      </ScrollView>

      {/* The native safe area's bottom inset includes the tab bar, so the input sits right above it.
          While the keyboard is open it covers the tab bar, so that inset is dropped.
          This SafeAreaView defaults to flex: 1, which made it take half the screen, hence flex: 0. */}
      <SafeAreaView edges={{ bottom: !keyboardOpen }} style={{ flex: 0, paddingHorizontal: 16 }}>
        <View className="mb-2 h-[52px] flex-row items-center gap-2 rounded-card border border-line bg-card pl-4 pr-2">
          <TextInput
            value={message}
            onChangeText={setMessage}
            placeholder="Ask for changes…"
            placeholderTextColor={colors.muted}
            className="flex-1 text-[15px] tracking-normal text-ink"
            returnKeyType="send"
            onSubmitEditing={send}
          />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Send"
            onPress={send}
            className="h-9 w-9 items-center justify-center rounded-xl bg-accent-soft active:opacity-80"
          >
            <SymbolView name={{ ios: "arrow.up", android: "arrow_upward" }} size={18} tintColor={colors.accent} />
          </Pressable>
        </View>
      </SafeAreaView>
    </KeyboardAvoidingView>
  );
}

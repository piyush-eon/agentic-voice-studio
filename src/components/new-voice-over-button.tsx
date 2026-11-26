import { router } from "expo-router";
import { SymbolView } from "expo-symbols";
import { Pressable } from "react-native";
import { SafeAreaView } from "react-native-screens/experimental";

import colors from "@/constants/colors";

// Floating "+" on Home that opens the New voice-over modal.
// The native SafeAreaView's bottom inset already includes the tab bar,
// so the button sits just above it without guessing the tab bar height.
// SafeAreaView isn't a core component, so it keeps a plain style instead of className.
export function NewVoiceOverButton() {
  return (
    <SafeAreaView
      edges={{ bottom: true }}
      style={{ position: "absolute", left: 0, right: 0, bottom: 0, alignItems: "flex-end" }}
      pointerEvents="box-none"
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="New voice-over"
        onPress={() => router.push("/new")}
        className="mb-4 mr-6 h-[62px] w-[62px] items-center justify-center rounded-full bg-button active:opacity-80"
        style={{ boxShadow: "0 10px 24px -8px rgba(29, 58, 138, 0.55)" }}
      >
        <SymbolView name={{ ios: "plus", android: "add" }} size={28} tintColor={colors["on-button"]} />
      </Pressable>
    </SafeAreaView>
  );
}

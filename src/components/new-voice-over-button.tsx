import { router } from "expo-router";
import { SymbolView } from "expo-symbols";
import { Pressable, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-screens/experimental";

// Floating "+" on Home that opens the New voice-over modal.
// The native SafeAreaView's bottom inset already includes the tab bar,
// so the button sits just above it without guessing the tab bar height.
export function NewVoiceOverButton() {
  return (
    <SafeAreaView edges={{ bottom: true }} style={styles.overlay} pointerEvents="box-none">
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="New voice-over"
        onPress={() => router.push("/new")}
        style={({ pressed }) => [styles.button, pressed && styles.pressed]}
      >
        <SymbolView name={{ ios: "plus", android: "add" }} size={28} tintColor="#ffffff" />
      </Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: "flex-end",
  },
  button: {
    marginRight: 24,
    marginBottom: 16,
    width: 62,
    height: 62,
    borderRadius: 31,
    backgroundColor: "#3d6ef5",
    alignItems: "center",
    justifyContent: "center",
    boxShadow: "0 10px 24px -8px rgba(29, 58, 138, 0.55)",
  },
  pressed: {
    opacity: 0.85,
  },
});

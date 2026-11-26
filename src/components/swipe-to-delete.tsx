import { SymbolView } from "expo-symbols";
import type { ReactNode } from "react";
import { Pressable, Text } from "react-native";
import ReanimatedSwipeable from "react-native-gesture-handler/ReanimatedSwipeable";

import colors from "@/constants/colors";

// Swipe a row left to show a red Delete button. Tapping it calls onDelete, which should confirm first;
// the row slides back either way, and disappears once the list refreshes without it.
export function SwipeToDelete({ children, onDelete }: { children: ReactNode; onDelete: () => void }) {
  return (
    <ReanimatedSwipeable
      friction={2}
      rightThreshold={40}
      overshootRight={false}
      renderRightActions={(_progress, _translation, swipeable) => (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Delete"
          onPress={() => {
            swipeable.close();
            onDelete();
          }}
          className="ml-2 w-[84px] items-center justify-center gap-1 rounded-card bg-danger active:opacity-80"
        >
          <SymbolView name={{ ios: "trash.fill", android: "delete" }} size={18} tintColor={colors["on-button"]} />
          <Text className="text-xs font-bold text-white">Delete</Text>
        </Pressable>
      )}
    >
      {children}
    </ReanimatedSwipeable>
  );
}

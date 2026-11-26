import { SymbolView } from "expo-symbols";
import type { ReactNode } from "react";
import { Pressable } from "react-native";
import ReanimatedSwipeable, { type SwipeableMethods } from "react-native-gesture-handler/ReanimatedSwipeable";
import Animated, { useAnimatedStyle, type SharedValue } from "react-native-reanimated";

import colors from "@/constants/colors";

// The trash button behind the row. Hidden until a swipe starts: at rest it would peek out past the
// row's rounded corners.
function DeleteButton({ progress, swipeable, onDelete }: { progress: SharedValue<number>; swipeable: SwipeableMethods; onDelete: () => void }) {
  const style = useAnimatedStyle(() => ({ opacity: progress.value > 0 ? 1 : 0 }));
  return (
    <Animated.View style={style}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Delete"
        onPress={() => {
          swipeable.close();
          onDelete();
        }}
        className="ml-2 h-full w-16 items-center justify-center rounded-card bg-danger active:opacity-80"
      >
        <SymbolView name={{ ios: "trash.fill", android: "delete" }} size={18} tintColor={colors["on-button"]} />
      </Pressable>
    </Animated.View>
  );
}

// Swipe a row left and it snaps open on a red trash button (the same setup as Welth's transactions).
// Tapping it calls onDelete, which should confirm first.
export function SwipeToDelete({ children, onDelete }: { children: ReactNode; onDelete: () => void }) {
  return (
    <ReanimatedSwipeable
      overshootRight={false}
      renderRightActions={(progress, _translation, swipeable) => (
        <DeleteButton progress={progress} swipeable={swipeable} onDelete={onDelete} />
      )}
    >
      {children}
    </ReanimatedSwipeable>
  );
}

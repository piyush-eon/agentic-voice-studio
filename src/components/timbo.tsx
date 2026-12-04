import { Image } from "expo-image";

type TimboState = "idle" | "thinking" | "done" | "error";

// Animated WebPs: idle and thinking loop, done and error play once and stop
const sources = {
  idle: require("@/assets/brand/mascot/orb-idle.webp"),
  thinking: require("@/assets/brand/mascot/orb-thinking.webp"),
  done: require("@/assets/brand/mascot/orb-done.webp"),
  error: require("@/assets/brand/mascot/orb-error.webp"),
};

// Timbo on his mic stand, for empty states and celebrations
const standSources = {
  idle: require("@/assets/brand/mascot/timbo-idle.webp"),
  thinking: require("@/assets/brand/mascot/timbo-thinking.webp"),
  done: require("@/assets/brand/mascot/timbo-done.webp"),
  error: require("@/assets/brand/mascot/timbo-error.webp"),
};

// Timbo, the orb mascot
export function Timbo({ state = "idle", size = 46, stand = false }: { state?: TimboState; size?: number; stand?: boolean }) {
  return (
    <Image
      source={(stand ? standSources : sources)[state]}
      style={{ width: size, height: size }}
      contentFit="contain"
      accessibilityLabel={`Timbo, ${state}`}
    />
  );
}

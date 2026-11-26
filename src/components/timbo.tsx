import { Image } from "expo-image";

type TimboState = "idle" | "thinking" | "done" | "error";

const sources = {
  idle: require("@/assets/brand/mascot/orb-idle.png"),
  thinking: require("@/assets/brand/mascot/orb-thinking.png"),
  done: require("@/assets/brand/mascot/orb-done.png"),
  error: require("@/assets/brand/mascot/orb-error.png"),
};

// Timbo on his mic stand, for empty states and celebrations
const standSources = {
  idle: require("@/assets/brand/mascot/timbo-idle.png"),
  thinking: require("@/assets/brand/mascot/timbo-thinking.png"),
  done: require("@/assets/brand/mascot/timbo-done.png"),
  error: require("@/assets/brand/mascot/timbo-error.png"),
};

// Timbo, the orb mascot. A still image for now; the animated version comes later.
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

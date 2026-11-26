import { View } from "react-native";

import colors from "@/constants/colors";

type WaveformProps = {
  bars?: number;
  height?: number;
  color?: string;
  seed?: number;
  barWidth?: number;
  gap?: number;
  // Spread the bars across the full width of the container
  stretch?: boolean;
};

// Decorative waveform. Bar heights come from a seeded sequence so it looks the same on every render.
export function Waveform({
  bars = 30,
  height = 32,
  color,
  seed = 3,
  barWidth = 3,
  gap = 2,
  stretch = false,
}: WaveformProps) {
  const barColor = color ?? colors.accent;
  const heights: number[] = [];
  let value = seed;
  for (let i = 0; i < bars; i++) {
    value = (value * 9301 + 49297) % 233280;
    const random = value / 233280;
    const envelope = Math.sin((Math.PI * (i + 0.5)) / bars);
    heights.push(Math.max(4, Math.round(height * (0.25 + 0.75 * random) * (0.45 + 0.55 * envelope))));
  }

  return (
    <View
      style={{ flexDirection: "row", alignItems: "center", height, gap, justifyContent: stretch ? "space-between" : "flex-start" }}
      accessible={false}
    >
      {heights.map((barHeight, i) => (
        <View
          key={i}
          style={{ width: barWidth, height: barHeight, borderRadius: barWidth / 2, backgroundColor: barColor }}
        />
      ))}
    </View>
  );
}

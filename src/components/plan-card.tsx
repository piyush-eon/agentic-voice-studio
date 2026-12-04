import { ActivityIndicator, Pressable, Text, View } from "react-native";
import Svg, { Circle } from "react-native-svg";

import { Timbo } from "@/components/timbo";

// The plan tile's own blues, from the design: a gradient card, a deeper ring centre and blue button text
const GRADIENT = "linear-gradient(135deg, #3d6ef5, #2a4fc4)";
const RING_CENTRE = "#3462e8";
const BUTTON_TEXT = "#2350c8";

// This month's voice-overs left, as a white ring around the number
function UsageRing({ left, limit, size = 72, stroke = 8 }: { left: number; limit: number; size?: number; stroke?: number }) {
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const filled = limit ? left / limit : 0;

  return (
    <View className="items-center justify-center" style={{ width: size, height: size }}>
      {/* Rotated so the ring fills clockwise from 12 o'clock */}
      <Svg width={size} height={size} style={{ position: "absolute", transform: [{ rotate: "-90deg" }] }}>
        <Circle cx={size / 2} cy={size / 2} r={radius} fill={RING_CENTRE} stroke="rgba(255, 255, 255, 0.25)" strokeWidth={stroke} />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#ffffff"
          strokeWidth={stroke}
          strokeDasharray={`${circumference * filled} ${circumference}`}
        />
      </Svg>
      <Text className="text-lg font-extrabold text-white">{left}</Text>
    </View>
  );
}

type PlanCardProps = {
  pro: boolean;
  usage?: { left: number; limit: number };
  // Pro only: lines like "Renews 24 Dec · $9.99/mo" and this month's AI cost
  details?: string[];
  busy?: boolean;
  onAction: () => void;
};

export function PlanCard({ pro, usage, details = [], busy, onAction }: PlanCardProps) {
  return (
    <View className="flex-row items-center gap-3 rounded-tile px-4 py-3.5" style={{ backgroundImage: GRADIENT }}>
      <View className="flex-1 gap-1">
        <Text className="text-[13px] text-white/90">Your plan</Text>
        <Text className="text-[22px] font-extrabold text-white">{pro ? "Pro" : "Free"}</Text>
        {pro ? (
          details.map((line) => (
            <Text key={line} className="text-[13px] text-white/90">
              {line}
            </Text>
          ))
        ) : (
          <Text className="text-[13px] text-white/90">
            {usage ? `${usage.left} of ${usage.limit} voice-overs left this month` : "Checking this month's usage…"}
          </Text>
        )}
        <Pressable
          accessibilityRole="button"
          onPress={onAction}
          disabled={busy}
          className="mt-1.5 self-start rounded-[10px] bg-white px-3 py-2 active:opacity-80"
        >
          {busy ? (
            <ActivityIndicator color={BUTTON_TEXT} />
          ) : (
            <Text className="text-sm font-extrabold" style={{ color: BUTTON_TEXT }}>
              {pro ? "Manage subscription" : "Upgrade to Pro"}
            </Text>
          )}
        </Pressable>
      </View>

      {pro ? (
        <View className="h-[78px] w-[78px] items-center justify-center rounded-full bg-white">
          <Timbo state="done" size={52} />
        </View>
      ) : (
        usage && <UsageRing left={usage.left} limit={usage.limit} />
      )}
    </View>
  );
}

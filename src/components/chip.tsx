import { Pressable, Text } from "react-native";

type ChipProps = {
  label: string;
  selected: boolean;
  onPress: () => void;
};

export function Chip({ label, selected, onPress }: ChipProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      className={`h-[38px] justify-center rounded-chip border px-3.5 ${
        selected ? "border-accent bg-accent-soft" : "border-line bg-card"
      }`}
    >
      <Text className={`text-sm font-semibold ${selected ? "text-accent" : "text-ink"}`}>{label}</Text>
    </Pressable>
  );
}

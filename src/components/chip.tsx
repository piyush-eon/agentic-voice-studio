import { Pressable, Text } from "react-native";

type ChipProps = {
  label: string;
  selected: boolean;
  onPress: () => void;
  // A shorter chip for a filter row above other choices, like the voice picker's accents
  small?: boolean;
};

export function Chip({ label, selected, onPress, small }: ChipProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      className={`justify-center rounded-chip border ${small ? "h-[30px] px-2.5" : "h-[38px] px-3.5"} ${
        selected ? "border-accent bg-accent-soft" : "border-line bg-card"
      }`}
    >
      <Text className={`${small ? "text-[13px]" : "text-sm"} font-semibold ${selected ? "text-accent" : "text-ink"}`}>{label}</Text>
    </Pressable>
  );
}

import { SymbolView, type AndroidSymbol, type SFSymbol } from "expo-symbols";
import type { ReactNode } from "react";
import { Pressable, Text, View } from "react-native";

import colors from "@/constants/colors";

type Icon = { ios: SFSymbol; android: AndroidSymbol };

type SettingsRowProps = {
  icon?: Icon;
  title: string;
  value?: string;
  caption?: string;
  onPress?: () => void;
  right?: ReactNode;
  last?: boolean;
};

export function SettingsGroup({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <View className="gap-2">
      {title && <Text className="px-1 text-[13px] font-semibold uppercase text-muted">{title}</Text>}
      <View className="overflow-hidden rounded-card border border-line bg-card">{children}</View>
    </View>
  );
}

export function SettingsRow({ icon, title, value, caption, onPress, right, last }: SettingsRowProps) {
  return (
    <Pressable
      accessibilityRole={onPress ? "button" : undefined}
      disabled={!onPress}
      onPress={onPress}
      className={`min-h-[52px] flex-row items-center gap-3 px-3.5 py-2.5 active:bg-card-muted ${last ? "" : "border-b border-line"}`}
    >
      {icon && (
        <View className="h-8 w-8 items-center justify-center rounded-[9px] bg-button">
          <SymbolView
            name={{ ios: icon.ios, android: icon.android }}
            size={17}
            tintColor={colors["on-button"]}
          />
        </View>
      )}
      <View className="flex-1 gap-0.5">
        <Text className="text-base text-ink">{title}</Text>
        {caption && <Text className="text-[13px] text-muted">{caption}</Text>}
      </View>
      {right ?? (
        <Text className="text-[15px] text-muted">
          {value}
          {onPress ? "  ›" : ""}
        </Text>
      )}
    </Pressable>
  );
}

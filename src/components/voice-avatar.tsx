import { Image } from "expo-image";
import type { ReactNode } from "react";
import { Text, View } from "react-native";

import { useVoicePhoto, type VoiceInfo } from "@/hooks/use-voice-info";

// A voice's round avatar on its colour: its photo, or else the first letter. `children` goes on top
// (a spinner, a speaker icon).
export function VoiceAvatar({ voice, size = 40, children }: { voice: VoiceInfo; size?: number; children?: ReactNode }) {
  const photo = useVoicePhoto(voice);

  return (
    <View className="items-center justify-center overflow-hidden rounded-full" style={{ width: size, height: size, backgroundColor: voice.color }}>
      {photo && <Image source={photo} style={{ position: "absolute", width: size, height: size }} contentFit="cover" />}
      {children ? (
        // Darkens the photo so the icon stays readable
        <View className="h-full w-full items-center justify-center" style={photo ? { backgroundColor: "rgba(0, 0, 0, 0.35)" } : undefined}>
          {children}
        </View>
      ) : (
        !photo && (
          <Text className="font-extrabold text-white" style={{ fontSize: Math.round(size * 0.38) }}>
            {voice.name[0]}
          </Text>
        )
      )}
    </View>
  );
}

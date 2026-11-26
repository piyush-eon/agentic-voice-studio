import { Image } from "expo-image";
import type { ReactNode } from "react";
import { Text, View } from "react-native";

import { useAudioUrlQuery } from "@/hooks/queries/use-generations-query";

// A voice's round avatar on its colour: a library voice's bundled illustration, a clone's photo if it has
// one (a signed link to the private bucket), or else the first letter. `children` goes on top (a spinner,
// a speaker icon).
export function VoiceAvatar({
  name,
  color,
  image,
  photoPath,
  size = 40,
  children,
}: {
  name: string;
  color: string;
  image?: number | null;
  photoPath?: string | null;
  size?: number;
  children?: ReactNode;
}) {
  const url = useAudioUrlQuery(image ? null : photoPath).data;
  const photo = image ?? (url ? { uri: url } : null);

  return (
    <View className="items-center justify-center overflow-hidden rounded-full" style={{ width: size, height: size, backgroundColor: color }}>
      {photo && <Image source={photo} style={{ position: "absolute", width: size, height: size }} contentFit="cover" />}
      {children ? (
        // Darkens the photo so the icon stays readable
        <View className="h-full w-full items-center justify-center" style={photo ? { backgroundColor: "rgba(0, 0, 0, 0.35)" } : undefined}>
          {children}
        </View>
      ) : (
        !photo && (
          <Text className="font-extrabold text-white" style={{ fontSize: Math.round(size * 0.38) }}>
            {name[0]}
          </Text>
        )
      )}
    </View>
  );
}

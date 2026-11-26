import { Image } from "expo-image";

// The "timbr" wordmark. The PNG is one solid colour, so tintColor recolours it for light and dark.
export function Wordmark({ height = 40, color }: { height?: number; color: string }) {
  return (
    <Image
      source={require("@/assets/brand/wordmark/wordmark.png")}
      style={{ height, aspectRatio: 617 / 240 }}
      contentFit="contain"
      tintColor={color}
      accessibilityLabel="timbr"
    />
  );
}

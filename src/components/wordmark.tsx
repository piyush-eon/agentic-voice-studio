import { Image } from "expo-image";

// The "timbr" wordmark. The PNG is one solid colour, so tintColor recolours it for light and dark.
export function Wordmark({ height = 40, color }: { height?: number; color: string }) {
  return (
    <Image
      source={require("@/assets/brand/wordmark/wordmark.png")}
      // Trimmed to the letters, so `height` is the height of the letters themselves
      style={{ height, aspectRatio: 565 / 184 }}
      contentFit="contain"
      tintColor={color}
      accessibilityLabel="timbr"
    />
  );
}

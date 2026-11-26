import { Image } from "expo-image";
import { Text, View } from "react-native";

type AvatarProps = {
  name: string;
  imageUrl?: string | null;
  size?: number;
};

// Profile photo, or the first letter of the name when there's no photo
export function Avatar({ name, imageUrl, size = 44 }: AvatarProps) {
  return (
    <View
      className="items-center justify-center overflow-hidden rounded-full bg-accent"
      style={{ width: size, height: size }}
    >
      {imageUrl ? (
        <Image source={{ uri: imageUrl }} style={{ width: size, height: size }} contentFit="cover" transition={150} />
      ) : (
        <Text className="font-extrabold text-on-button" style={{ fontSize: size * 0.4 }}>
          {name.charAt(0).toUpperCase()}
        </Text>
      )}
    </View>
  );
}

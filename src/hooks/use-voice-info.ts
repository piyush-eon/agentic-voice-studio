import colors from "@/constants/colors";
import { useVoicesQuery } from "@/hooks/queries/use-voices-query";
import { findLibraryVoice } from "@/lib/voices";

// The name, colour and picture for any voice id: a library voice's illustration, or a clone's optional photo
export function useVoiceInfo() {
  const clones = useVoicesQuery().data;
  return (voiceId: string | null | undefined) => {
    const library = findLibraryVoice(voiceId);
    if (library) return { name: library.name, color: library.color, style: library.style, image: library.photo, photoPath: null };
    const clone = clones?.find((voice) => voice.id === voiceId);
    return {
      name: clone?.name ?? "Your voice",
      color: clone?.color ?? colors.button,
      style: "Cloned voice",
      image: null,
      photoPath: clone?.photo_path ?? null,
    };
  };
}

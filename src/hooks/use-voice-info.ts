import colors from "@/constants/colors";
import { useAudioUrlQuery } from "@/hooks/queries/use-generations-query";
import { useVoicesQuery } from "@/hooks/queries/use-voices-query";
import { findLibraryVoice } from "@/lib/voices";

export type VoiceInfo = { name: string; color: string; style: string; image: number | null; photoPath: string | null };

// The name, colour and picture for any voice id: a library voice's photo, or a clone's optional photo
export function useVoiceInfo() {
  const clones = useVoicesQuery().data;
  return (voiceId: string | null | undefined): VoiceInfo => {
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

// The picture to show for a voice: a library voice's bundled photo, or a clone's photo through a signed
// link to the private bucket; null for a clone without one
export function useVoicePhoto(voice: VoiceInfo) {
  const url = useAudioUrlQuery(voice.image ? null : voice.photoPath).data;
  return voice.image ?? (url ? { uri: url } : null);
}

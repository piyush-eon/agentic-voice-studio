import { File, Paths } from "expo-file-system";
import * as Sharing from "expo-sharing";

import { useSupabase } from "@/hooks/use-supabase";
import { cachedAudio, downloadAudio } from "@/lib/audio-cache";
import { getAudioUrl, type Generation } from "@/lib/services/generations";

// "Next.js: prefetching?" → "Next.js prefetching"
function fileName(title: string) {
  return title.replace(/[\\/:*?"<>|]+/g, "").replace(/\s+/g, " ").trim().slice(0, 60) || "Timbr voice-over";
}

// A clip's MP3 on the phone, for playing, sharing or saving to Files
export function useClipFile() {
  const supabase = useSupabase();

  // Clips recorded on this phone are already cached; anything else is downloaded once from Storage
  const fileFor = async (generation: Generation) => {
    const name = `generation-${generation.id}`;
    const cached = cachedAudio(name);
    if (cached) return cached;
    if (!generation.audio_path) throw new Error("This clip has no audio file.");
    return downloadAudio(name, await getAudioUrl(supabase, generation.audio_path));
  };

  // Opens the share sheet (AirDrop, messages, Save to Files…) with the MP3 named after the voice-over
  const share = async (generation: Generation, title: string) => {
    if (!(await Sharing.isAvailableAsync())) throw new Error("Sharing isn't available on this device.");
    const named = new File(Paths.cache, `${fileName(title)}.mp3`);
    await new File(await fileFor(generation)).copy(named, { overwrite: true });
    await Sharing.shareAsync(named.uri, { mimeType: "audio/mpeg", UTI: "public.mp3", dialogTitle: title });
  };

  return { fileFor, share };
}

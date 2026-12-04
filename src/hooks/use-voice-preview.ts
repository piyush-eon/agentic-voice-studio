import { useVoicesQuery } from "@/hooks/queries/use-voices-query";
import { useClipPlayer } from "@/hooks/use-clip-player";
import { useSupabase } from "@/hooks/use-supabase";
import { cachedAudio, saveAudio } from "@/lib/audio-cache";
import { loadClonePreview } from "@/lib/clone-reference";
import { createSpeech } from "@/lib/services/openrouter";
import { PREVIEW_LINE } from "@/lib/voices";

// Plays a short sample of a voice. The first tap generates it with OpenRouter (free model) and caches
// the MP3 on the phone; later taps play the cached file. Previews don't count toward the monthly limit.
// A cloned voice plays the line recorded in it when it was made, so it costs no request at all.
export function useVoicePreview() {
  const supabase = useSupabase();
  const clones = useVoicesQuery().data;
  const clips = useClipPlayer();

  const load = async (voiceId: string) => {
    const clone = clones?.find((voice) => voice.id === voiceId);
    if (clone) return loadClonePreview(supabase, clone);
    const cached = cachedAudio(`preview-${voiceId}`);
    if (cached) return cached;
    const { audio } = await createSpeech({ input: PREVIEW_LINE, voice: voiceId });
    return saveAudio(`preview-${voiceId}`, audio);
  };

  return { ...clips, toggle: (voiceId: string) => clips.toggle(voiceId, () => load(voiceId)) };
}

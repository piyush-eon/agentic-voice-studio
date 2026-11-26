import { useMutation } from "@tanstack/react-query";
import { useAudioPlayer, useAudioPlayerStatus } from "expo-audio";
import { useState } from "react";

import { useVoicesQuery } from "@/hooks/queries/use-voices-query";
import { useSupabase } from "@/hooks/use-supabase";
import { cachedAudio, saveAudio } from "@/lib/audio-cache";
import { loadClonePreview } from "@/lib/clone-reference";
import { createSpeech } from "@/lib/services/openrouter";
import { PREVIEW_LINE } from "@/lib/voices";

// Plays a short sample of a voice. The first tap generates it with OpenRouter (free model) and caches
// the MP3 on the phone; later taps play the cached file. Previews don't count toward the daily limit.
// A cloned voice plays the line recorded in it when it was made, so it costs no request at all.
export function useVoicePreview() {
  const supabase = useSupabase();
  const clones = useVoicesQuery().data;
  const player = useAudioPlayer(null);
  const status = useAudioPlayerStatus(player);
  const [currentId, setCurrentId] = useState<string | null>(null);

  const generate = useMutation({
    mutationFn: async (voiceId: string) => {
      const clone = clones?.find((voice) => voice.id === voiceId);
      if (clone) return loadClonePreview(supabase, clone);
      const cached = cachedAudio(`preview-${voiceId}`);
      if (cached) return cached;
      const { audio } = await createSpeech({ input: PREVIEW_LINE, voice: voiceId });
      return saveAudio(`preview-${voiceId}`, audio);
    },
  });

  const toggle = async (voiceId: string) => {
    // Tapping the voice that's playing pauses it
    if (currentId === voiceId && status.playing) {
      player.pause();
      return;
    }
    const uri = await generate.mutateAsync(voiceId);
    if (currentId !== voiceId) player.replace({ uri });
    else if (status.didJustFinish || status.currentTime >= status.duration) await player.seekTo(0);
    setCurrentId(voiceId);
    player.play();
  };

  return {
    toggle,
    playingId: status.playing ? currentId : null,
    loadingId: generate.isPending ? generate.variables : null,
    error: generate.error,
  };
}

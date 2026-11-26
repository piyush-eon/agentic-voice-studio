import { useUser } from "@clerk/expo";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { useVoicesQuery } from "@/hooks/queries/use-voices-query";
import { useSupabase } from "@/hooks/use-supabase";
import { saveAudio } from "@/lib/audio-cache";
import { queryKeys } from "@/lib/query/keys";
import { updateGeneration, uploadAudio, type Generation } from "@/lib/services/generations";
import { createSpeech } from "@/lib/services/openrouter";
import { logUsage } from "@/lib/services/usage";
import { findLibraryVoice } from "@/lib/voices";
import { useStudioStore } from "@/store/studio-store";

// Fish returns 128 kbps MP3, so the file size gives the length without decoding it
const MP3_BYTES_PER_SECOND = 128_000 / 8;

// Records an approved script: Fish TTS (free model), cache the MP3 on the phone, upload it to Storage,
// then mark the row DONE and log one TTS use. A failure marks the row FAILED and isn't counted.
// Runs on the phone, so the app has to stay open until it finishes.
export function useGenerateAudio() {
  const { user } = useUser();
  const supabase = useSupabase();
  const queryClient = useQueryClient();
  const clones = useVoicesQuery().data;
  const speed = useStudioStore((state) => state.speed);

  return useMutation({
    mutationFn: async (generation: Generation) => {
      await updateGeneration(supabase, generation.id, { status: "RUNNING", error: null });

      // A library voice id goes straight to Fish; a clone sends its Fish voice id
      const clone = clones?.find((voice) => voice.id === generation.voice);
      const voice = findLibraryVoice(generation.voice)?.id ?? clone?.fish_voice_id;
      if (!voice) throw new Error("That voice isn't ready yet. Pick a library voice.");

      // The script's [tags] carry the emotion, so no clip-wide instructions are sent
      const speech = await createSpeech({ input: generation.script, voice, speed });
      await saveAudio(`generation-${generation.id}`, speech.audio);
      const path = await uploadAudio(supabase, user!.id, generation.id, speech.audio);

      await updateGeneration(supabase, generation.id, {
        status: "DONE",
        model: speech.model,
        generation_id: speech.generationId,
        // The free model costs nothing
        cost_usd: 0,
        seconds: Math.round(speech.audio.byteLength / MP3_BYTES_PER_SECOND),
        audio_path: path,
      });
      await logUsage(supabase, user!.id, { kind: "TTS", model: speech.model, cost_usd: 0 });
    },
    onError: (error, generation) =>
      updateGeneration(supabase, generation.id, {
        status: "FAILED",
        error: error instanceof Error ? error.message : String(error),
      }).catch(() => {}),
    onSettled: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: ["generations", user?.id] }),
        queryClient.invalidateQueries({ queryKey: ["usage", user?.id] }),
        queryClient.invalidateQueries({ queryKey: queryKeys.projects(user?.id) }),
      ]),
  });
}

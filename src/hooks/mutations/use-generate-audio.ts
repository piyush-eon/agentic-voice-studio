import { useUser } from "@clerk/expo";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { useSupabase } from "@/hooks/use-supabase";
import { saveAudio } from "@/lib/audio-cache";
import { loadReference } from "@/lib/clone-reference";
import { queryKeys } from "@/lib/query/keys";
import { updateGeneration, uploadAudio, type GenerationWithProject } from "@/lib/services/generations";
import { usePlan } from "@/hooks/use-plan";
import { createSpeech, getGenerationCost, isPaidSpeech, speechModelFor, type VoiceReference } from "@/lib/services/openrouter";
import { askForNotifications, notify } from "@/lib/notifications";
import { logUsage } from "@/lib/services/usage";
import { getVoices } from "@/lib/services/voices";
import { findLibraryVoice } from "@/lib/voices";
import { useStudioStore } from "@/store/studio-store";

// Fish returns 128 kbps MP3, so the file size gives the length without decoding it
const MP3_BYTES_PER_SECOND = 128_000 / 8;

// Fish's MP3s are bare frames with no header, so clips join by putting their bytes one after another
function joinMp3(parts: ArrayBuffer[]) {
  const joined = new Uint8Array(parts.reduce((total, part) => total + part.byteLength, 0));
  let offset = 0;
  for (const part of parts) {
    joined.set(new Uint8Array(part), offset);
    offset += part.byteLength;
  }
  return joined.buffer;
}

// Fish picks its own pauses and its [break] tags barely lengthen them (0.4s with or without, measured
// 4 Dec), so a one-voice script is recorded a sentence at a time with real silence between sentences
const SENTENCE_PAUSE_SECONDS = 0.7;

// Silent MP3 frames in Fish's format (MPEG-1 Layer III, 128 kbps, 44.1 kHz, mono): a frame header
// followed by zeros decodes as 1152 samples of silence
function silence(seconds: number) {
  const frameBytes = 417;
  const frames = Math.round((seconds * 44_100) / 1152);
  const bytes = new Uint8Array(frameBytes * frames);
  for (let frame = 0; frame < frames; frame++) bytes.set([0xff, 0xfb, 0x90, 0xc4], frame * frameBytes);
  return bytes.buffer;
}

// "Hi there. [excited] Ready?" → ["Hi there.", "[excited] Ready?"]. Ends at . ! ? or the Hindi ।
export function splitSentences(script: string) {
  return (script.match(/[^.!?।]+(?:[.!?।]+["'”’)]*|$)/g) ?? []).map((sentence) => sentence.trim()).filter(Boolean);
}

// Records an approved script: Fish TTS (the free route, or the paid one on Pro once PAID_SPEECH is on),
// cache the MP3 on the phone, upload it to Storage, then mark the row DONE with its cost and log one TTS
// use. A failure marks the row FAILED and isn't counted.
// Runs on the phone, so the app has to stay open until it finishes.
export function useGenerateAudio() {
  const { user } = useUser();
  const supabase = useSupabase();
  const queryClient = useQueryClient();
  const speed = useStudioStore((state) => state.speed);
  const { pro } = usePlan();
  const model = speechModelFor(pro);

  return useMutation({
    onMutate: () => void askForNotifications().catch(() => {}),
    mutationFn: async (generation: GenerationWithProject) => {
      await updateGeneration(supabase, generation.id, { status: "RUNNING", error: null });

      const clones = await queryClient.ensureQueryData({
        queryKey: queryKeys.voices(user!.id),
        queryFn: () => getVoices(supabase, user!.id),
      });
      // A clone's sample is loaded once, even when it speaks many dialogue lines
      const references = new Map<string, Promise<VoiceReference>>();
      const referenceFor = (voiceId: string) => {
        const clone = clones.find((voice) => voice.id === voiceId);
        if (!clone) return null;
        if (!references.has(voiceId)) references.set(voiceId, loadReference(supabase, clone));
        return references.get(voiceId)!;
      };

      // One request in one voice: a library voice by its id, a clone by its recorded sample
      const speak = async (voiceId: string, text: string) => {
        const library = findLibraryVoice(voiceId);
        if (library) return createSpeech({ input: text, voice: library.id, speed, model });
        const reference = referenceFor(voiceId);
        if (!reference) throw new Error("That voice was deleted. Pick another one and record again.");
        return createSpeech({ input: text, reference: await reference, speed, model });
      };

      // The MP3 and the OpenRouter id of every request it took (one, or one per dialogue line)
      const record = async (): Promise<{ audio: ArrayBuffer; generationIds: (string | null)[] }> => {
        const turns = generation.turns;
        const one = async (request: ReturnType<typeof createSpeech>) => {
          const speech = await request;
          return { audio: speech.audio, generationIds: [speech.generationId] };
        };
        // The script's [tags] carry the emotion, so no clip-wide instructions are sent.
        // One request per sentence, joined with a pause between each.
        if (!turns?.length) {
          const sentences = splitSentences(generation.script);
          if (sentences.length <= 1) return one(speak(generation.voice, generation.script));
          const parts = await Promise.all(sentences.map((sentence) => speak(generation.voice, sentence)));
          const pause = silence(SENTENCE_PAUSE_SECONDS);
          return {
            audio: joinMp3(parts.flatMap((part, index) => (index ? [pause, part.audio] : [part.audio]))),
            generationIds: parts.map((part) => part.generationId),
          };
        }

        // Library voices only: the whole dialogue in one multi-speaker request
        if (turns.every((turn) => findLibraryVoice(turn.voice))) {
          return one(
            createSpeech({ input: turns.map((turn) => ({ text: turn.text, voice: findLibraryVoice(turn.voice)!.id })), speed, model }),
          );
        }
        // Fish won't take a cloned voice in a multi-speaker request ("Reference audio cannot be combined
        // with multi-speaker input"), so each line is recorded on its own, in order, and the clips joined
        const parts = [];
        for (const turn of turns) parts.push(await speak(turn.voice, turn.text));
        return { audio: joinMp3(parts.map((part) => part.audio)), generationIds: parts.map((part) => part.generationId) };
      };

      const speech = await record();
      await saveAudio(`generation-${generation.id}`, speech.audio);
      const path = await uploadAudio(supabase, user!.id, generation.id, speech.audio);

      // The free route costs nothing; a paid recording adds up what each request cost
      const costs = isPaidSpeech(model)
        ? await Promise.all(speech.generationIds.map((id) => (id ? getGenerationCost(id) : null)))
        : [];
      const cost = costs.reduce<number>((total, part) => total + (part ?? 0), 0);

      await updateGeneration(supabase, generation.id, {
        status: "DONE",
        model,
        generation_id: speech.generationIds[0],
        cost_usd: cost,
        seconds: Math.round(speech.audio.byteLength / MP3_BYTES_PER_SECOND),
        audio_path: path,
      });
      await logUsage(supabase, user!.id, { kind: "TTS", model, cost_usd: cost });
    },
    // Only if you've left the Recording screen
    onSuccess: (_result, generation) =>
      notify({
        key: `generation:${generation.id}`,
        title: "Your voice-over is ready",
        body: `${generation.projects?.title ?? "Your voice-over"} is recorded. Tap to listen.`,
        target: { generationId: generation.id },
      }).catch(() => {}),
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

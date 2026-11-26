import type { SupabaseClient } from "@supabase/supabase-js";
import { File } from "expo-file-system";

import { cachedAudio, downloadAudio } from "@/lib/audio-cache";
import { getAudioUrl } from "@/lib/services/generations";
import type { VoiceReference } from "@/lib/services/openrouter";
import { previewPath, sampleExtension, type Voice } from "@/lib/services/voices";

// A clone's recorded sample as base64, ready to send with a speech request. Downloaded from Storage
// once per phone (into the cache), then read from there.
export async function loadReference(supabase: SupabaseClient, voice: Voice): Promise<VoiceReference> {
  if (!voice.clip_path) throw new Error("This cloned voice has no sample. Record it again.");
  const extension = sampleExtension(voice);
  const name = `sample-${voice.id}`;
  const uri = cachedAudio(name, extension) ?? (await downloadAudio(name, await getAudioUrl(supabase, voice.clip_path), extension));
  return { data: await new File(uri).base64(), format: extension };
}

// The line recorded in the cloned voice when it was made, for the voice pickers' play buttons
export async function loadClonePreview(supabase: SupabaseClient, voice: Voice) {
  const path = previewPath(voice);
  if (!path) throw new Error("This cloned voice has no preview.");
  const name = `preview-${voice.id}`;
  return cachedAudio(name) ?? downloadAudio(name, await getAudioUrl(supabase, path));
}

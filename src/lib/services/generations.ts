import type { SupabaseClient } from "@supabase/supabase-js";

import type { Speaker } from "@/lib/dialogue";

// A dialogue line as recorded: who said it and in which voice (a library voice key or a voices.id)
export type RecordedTurn = { speaker: Speaker; voice: string; text: string };

export type Generation = {
  id: string;
  user_id: string;
  project_id: string;
  // The Host's voice for a dialogue
  voice: string;
  script: string;
  // Dialogue only: each line with its voice
  turns: RecordedTurn[] | null;
  status: "PENDING" | "RUNNING" | "DONE" | "FAILED";
  model: string | null;
  generation_id: string | null;
  cost_usd: number | null;
  seconds: number | null;
  audio_path: string | null;
  error: string | null;
  created_at: string;
};

export type GenerationWithProject = Generation & { projects: { title: string; format?: string } | null };

// The newest finished voice-over, with its project's title for Home's "Last render" tile
export async function getLatestGeneration(supabase: SupabaseClient, userId: string) {
  const { data, error } = await supabase
    .from("generations")
    .select("*, projects(title, format)")
    .eq("user_id", userId)
    .eq("status", "DONE")
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) throw error;
  return data as GenerationWithProject | null;
}

// Settings stats: finished voice-overs this month and their total length
export async function getMonthStats(supabase: SupabaseClient, userId: string) {
  const monthStart = new Date();
  monthStart.setDate(1);
  monthStart.setHours(0, 0, 0, 0);

  const { data, error } = await supabase
    .from("generations")
    .select("seconds")
    .eq("user_id", userId)
    .eq("status", "DONE")
    .gte("created_at", monthStart.toISOString());

  if (error) throw error;
  return { voiceOvers: data.length, seconds: data.reduce((total, row) => total + (row.seconds ?? 0), 0) };
}

export async function getGeneration(supabase: SupabaseClient, generationId: string) {
  const { data, error } = await supabase
    .from("generations")
    .select("*, projects(title, format)")
    .eq("id", generationId)
    .single();

  if (error) throw error;
  return data as GenerationWithProject;
}

// A RUNNING row, created before calling Fish so the Generating screen has something to show
export async function startGeneration(
  supabase: SupabaseClient,
  userId: string,
  { projectId, voice, script, turns }: { projectId: string; voice: string; script: string; turns?: RecordedTurn[] },
) {
  const { data, error } = await supabase
    .from("generations")
    .insert({ user_id: userId, project_id: projectId, voice, script, turns: turns ?? null, status: "RUNNING" })
    .select()
    .single();

  if (error) throw error;
  return data as Generation;
}

export async function updateGeneration(
  supabase: SupabaseClient,
  generationId: string,
  changes: Partial<Pick<Generation, "status" | "model" | "generation_id" | "cost_usd" | "seconds" | "audio_path" | "error">>,
) {
  const { error } = await supabase.from("generations").update(changes).eq("id", generationId);
  if (error) throw error;
}

// MP3s live in the private "audio" bucket, in a folder per user: <user_id>/<generation_id>.mp3
export async function uploadAudio(supabase: SupabaseClient, userId: string, generationId: string, audio: ArrayBuffer) {
  const path = `${userId}/${generationId}.mp3`;
  const { error } = await supabase.storage.from("audio").upload(path, audio, { contentType: "audio/mpeg", upsert: true });
  if (error) throw error;
  return path;
}

// A private file needs a signed link to play; this one works for an hour
export async function getAudioUrl(supabase: SupabaseClient, path: string) {
  const { data, error } = await supabase.storage.from("audio").createSignedUrl(path, 60 * 60);
  if (error) throw error;
  return data.signedUrl;
}

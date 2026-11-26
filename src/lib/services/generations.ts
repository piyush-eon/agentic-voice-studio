import type { SupabaseClient } from "@supabase/supabase-js";

export type Generation = {
  id: string;
  user_id: string;
  project_id: string;
  voice: string;
  script: string;
  status: "PENDING" | "RUNNING" | "DONE" | "FAILED";
  model: string | null;
  generation_id: string | null;
  cost_usd: number | null;
  seconds: number | null;
  audio_path: string | null;
  error: string | null;
  created_at: string;
};

export type GenerationWithProject = Generation & { projects: { title: string } | null };

// The newest finished voice-over, with its project's title for Home's "Last render" tile
export async function getLatestGeneration(supabase: SupabaseClient, userId: string) {
  const { data, error } = await supabase
    .from("generations")
    .select("*, projects(title)")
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

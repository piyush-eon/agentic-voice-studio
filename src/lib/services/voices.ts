import type { SupabaseClient } from "@supabase/supabase-js";

// Only the user's cloned voices; library voices live in the app code
export type Voice = {
  id: string;
  user_id: string;
  name: string;
  color: string | null;
  fish_voice_id: string | null;
  clip_path: string | null;
  created_at: string;
};

export async function getVoices(supabase: SupabaseClient, userId: string) {
  const { data, error } = await supabase
    .from("voices")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: true });

  if (error) throw error;
  return data as Voice[];
}

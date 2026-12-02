import type { SupabaseClient } from "@supabase/supabase-js";

// Voice-overs recorded since the 1st of this month, for the plan's monthly limit.
// Only successful calls are logged, so failed ones never count.
export async function countGenerationsThisMonth(supabase: SupabaseClient, userId: string) {
  const monthStart = new Date();
  monthStart.setDate(1);
  monthStart.setHours(0, 0, 0, 0);

  const { count, error } = await supabase
    .from("usage_events")
    .select("*", { count: "exact", head: true })
    .eq("user_id", userId)
    .eq("kind", "TTS")
    .gte("created_at", monthStart.toISOString());

  if (error) throw error;
  return count ?? 0;
}

// Total AI cost since the 1st of this month
export async function getCostThisMonth(supabase: SupabaseClient, userId: string) {
  const monthStart = new Date();
  monthStart.setDate(1);
  monthStart.setHours(0, 0, 0, 0);

  const { data, error } = await supabase
    .from("usage_events")
    .select("cost_usd")
    .eq("user_id", userId)
    .gte("created_at", monthStart.toISOString());

  if (error) throw error;
  return data.reduce((total, row) => total + Number(row.cost_usd), 0);
}

// One row per successful OpenRouter call. Failed calls are never logged, so they never count.
export async function logUsage(
  supabase: SupabaseClient,
  userId: string,
  event: { kind: "CHAT" | "TTS" | "CLONE"; model: string; cost_usd: number },
) {
  const { error } = await supabase.from("usage_events").insert({ user_id: userId, ...event });
  if (error) throw error;
}

import type { SupabaseClient } from "@supabase/supabase-js";

export type Message = {
  id: string;
  user_id: string;
  project_id: string;
  role: "user" | "assistant";
  content: string;
  created_at: string;
};

// A project's Studio chat, oldest first
export async function getMessages(supabase: SupabaseClient, projectId: string) {
  const { data, error } = await supabase
    .from("messages")
    .select("*")
    .eq("project_id", projectId)
    .order("created_at", { ascending: true });

  if (error) throw error;
  return data as Message[];
}

// One exchange: the user's request and Timbo's reply, saved together after a turn succeeds
export async function addExchange(
  supabase: SupabaseClient,
  userId: string,
  projectId: string,
  { request, reply }: { request: string; reply: string },
) {
  // The reply gets a slightly later timestamp so the pair always sorts in order
  const now = Date.now();
  const { data, error } = await supabase.from("messages").insert([
    { user_id: userId, project_id: projectId, role: "user", content: request, created_at: new Date(now).toISOString() },
    { user_id: userId, project_id: projectId, role: "assistant", content: reply, created_at: new Date(now + 1).toISOString() },
  ]).select();
  if (error) throw error;
  return data as Message[];
}

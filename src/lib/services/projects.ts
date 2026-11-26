import type { SupabaseClient } from "@supabase/supabase-js";

export type ProjectFormat = "VOICEOVER" | "DIALOGUE";

export type DialogueTurn = { speaker: string; voice: string; text: string };

export type Project = {
  id: string;
  user_id: string;
  title: string;
  brief: string;
  format: ProjectFormat;
  target_seconds: number;
  status: "DRAFT" | "APPROVED";
  script: string;
  turns: DialogueTurn[] | null;
  word_count: number;
  revision: number;
  approved_at: string | null;
  created_at: string;
  updated_at: string;
};

export type NewProject = Pick<Project, "title" | "brief" | "format" | "target_seconds">;

// Services throw on error, so TanStack Query's isError, onError and retry all work

export async function getProjects(supabase: SupabaseClient, userId: string) {
  const { data, error } = await supabase
    .from("projects")
    .select("*")
    .eq("user_id", userId)
    .order("updated_at", { ascending: false });

  if (error) throw error;
  return data as Project[];
}

export async function getProject(supabase: SupabaseClient, projectId: string) {
  const { data, error } = await supabase.from("projects").select("*").eq("id", projectId).single();

  if (error) throw error;
  return data as Project;
}

export async function createProject(supabase: SupabaseClient, userId: string, project: NewProject) {
  const { data, error } = await supabase
    .from("projects")
    .insert({ user_id: userId, ...project })
    .select()
    .single();

  if (error) throw error;
  return data as Project;
}

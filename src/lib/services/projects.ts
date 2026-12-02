import type { SupabaseClient } from "@supabase/supabase-js";

import type { DialogueTurn } from "@/lib/dialogue";
import type { ProjectFormat } from "@/lib/formats";
import type { Generation } from "@/lib/services/generations";

export type Project = {
  id: string;
  user_id: string;
  title: string;
  brief: string;
  // A format from lib/formats.ts; VOICEOVER on projects made before formats existed
  format: ProjectFormat | "VOICEOVER";
  target_seconds: number;
  // 1, or 2 for a Host and Guest dialogue
  speakers: 1 | 2;
  status: "DRAFT" | "APPROVED";
  script: string;
  // Dialogue only: the script split into Host and Guest turns
  turns: DialogueTurn[] | null;
  word_count: number;
  revision: number;
  approved_at: string | null;
  created_at: string;
  updated_at: string;
};

export type NewProject = Pick<Project, "title" | "brief" | "format" | "target_seconds"> & Partial<Pick<Project, "speakers">>;

// First line of an idea, cut to fit a card. The agent can rename it later.
export function titleFromBrief(brief: string) {
  const line = brief.split("\n")[0].trim();
  return line.length > 48 ? `${line.slice(0, 47).trimEnd()}…` : line;
}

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

export type ScriptDraft = Pick<Project, "script" | "speakers" | "turns" | "word_count" | "revision"> & { title?: string };

// The agent's save_script tool lands here: the draft replaces the script and becomes the next revision.
// It can also switch the project between one and two voices (when you ask for a dialogue in the chat).
// Any change after approval sends the project back to DRAFT, so it has to be approved again.
export async function saveScript(supabase: SupabaseClient, projectId: string, draft: ScriptDraft) {
  const { data, error } = await supabase
    .from("projects")
    .update({
      // An empty title keeps the current one (undefined fields aren't sent)
      ...draft,
      title: draft.title?.trim() || undefined,
      status: "DRAFT",
      approved_at: null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", projectId)
    .select()
    .single();

  if (error) throw error;
  return data as Project;
}

// Tapping Record approves the current script; only an approved script is ever recorded
export async function approveProject(supabase: SupabaseClient, projectId: string) {
  const now = new Date().toISOString();
  const { error } = await supabase
    .from("projects")
    .update({ status: "APPROVED", approved_at: now, updated_at: now })
    .eq("id", projectId);

  if (error) throw error;
}

// A project with its newest finished recording, if it has one
export type LibraryProject = Project & { clip: Generation | null };

// The Library: every project, newest first, each with its latest recorded voice-over
export async function getLibrary(supabase: SupabaseClient, userId: string) {
  const { data, error } = await supabase
    .from("projects")
    .select("*, generations(*)")
    .eq("user_id", userId)
    .order("updated_at", { ascending: false });

  if (error) throw error;
  return (data as (Project & { generations: Generation[] })[]).map(({ generations, ...project }) => ({
    ...project,
    clip:
      generations
        .filter((generation) => generation.status === "DONE")
        .sort((a, b) => b.created_at.localeCompare(a.created_at))[0] ?? null,
  })) as LibraryProject[];
}

// Deletes a project with its chat and recordings (the rows cascade), after removing its MP3s from
// Storage. Its usage_events rows stay, so deleting doesn't give back this month's voice-overs.
export async function deleteProject(supabase: SupabaseClient, projectId: string) {
  const { data: generations, error: listError } = await supabase
    .from("generations")
    .select("audio_path")
    .eq("project_id", projectId);
  if (listError) throw listError;

  const paths = generations.map((row) => row.audio_path).filter((path): path is string => !!path);
  if (paths.length) {
    const { error } = await supabase.storage.from("audio").remove(paths);
    if (error) throw error;
  }

  const { error } = await supabase.from("projects").delete().eq("id", projectId);
  if (error) throw error;
}

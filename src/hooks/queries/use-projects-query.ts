import { useUser } from "@clerk/expo";
import { useQuery } from "@tanstack/react-query";

import { useSupabase } from "@/hooks/use-supabase";
import { queryKeys } from "@/lib/query/keys";
import { getMessages } from "@/lib/services/messages";
import { getLibrary, getProject, getProjects } from "@/lib/services/projects";

export function useProjectsQuery() {
  const { user } = useUser();
  const supabase = useSupabase();

  return useQuery({
    queryKey: queryKeys.projects(user?.id),
    queryFn: () => getProjects(supabase, user!.id),
    enabled: !!user,
  });
}

export function useProjectQuery(projectId?: string) {
  const { user } = useUser();
  const supabase = useSupabase();

  return useQuery({
    queryKey: queryKeys.project(user?.id, projectId),
    queryFn: () => getProject(supabase, projectId!),
    enabled: !!user && !!projectId,
  });
}

// The project's saved Studio chat
export function useMessagesQuery(projectId?: string) {
  const { user } = useUser();
  const supabase = useSupabase();

  return useQuery({
    queryKey: queryKeys.messages(user?.id, projectId),
    queryFn: () => getMessages(supabase, projectId!),
    enabled: !!user && !!projectId,
  });
}

// Every project with its latest recorded voice-over, for the Library
export function useLibraryQuery() {
  const { user } = useUser();
  const supabase = useSupabase();

  return useQuery({
    queryKey: queryKeys.library(user?.id),
    queryFn: () => getLibrary(supabase, user!.id),
    enabled: !!user,
  });
}

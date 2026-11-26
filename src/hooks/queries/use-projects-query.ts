import { useUser } from "@clerk/expo";
import { useQuery } from "@tanstack/react-query";

import { useSupabase } from "@/hooks/use-supabase";
import { queryKeys } from "@/lib/query/keys";
import { getProject, getProjects } from "@/lib/services/projects";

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

import { useUser } from "@clerk/expo";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { useSupabase } from "@/hooks/use-supabase";
import { queryKeys } from "@/lib/query/keys";
import { createProject, type NewProject } from "@/lib/services/projects";

export function useCreateProject() {
  const { user } = useUser();
  const supabase = useSupabase();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (project: NewProject) => createProject(supabase, user!.id, project),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.projects(user?.id) }),
  });
}

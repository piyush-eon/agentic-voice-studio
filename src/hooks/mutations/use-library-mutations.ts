import { useUser } from "@clerk/expo";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Alert } from "react-native";

import { useSupabase } from "@/hooks/use-supabase";
import { deleteCachedAudio } from "@/lib/audio-cache";
import { messageFor } from "@/lib/errors";
import type { Generation } from "@/lib/services/generations";
import { deleteProject, type Project } from "@/lib/services/projects";
import { useStudioStore } from "@/store/studio-store";

type DeletableProject = Project & { clip?: Generation | null };

export function useDeleteProject() {
  const { user } = useUser();
  const supabase = useSupabase();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (project: DeletableProject) => {
      await deleteProject(supabase, project.id);
      if (project.clip) deleteCachedAudio(`generation-${project.clip.id}`);
      // Don't leave the Studio pointing at a project that no longer exists
      const studio = useStudioStore.getState();
      if (studio.projectId === project.id) studio.setProjectId(null);
    },
    // Refreshes the Library, Home's drafts and last render, and the month's stats
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: ["projects", user?.id] }),
        queryClient.invalidateQueries({ queryKey: ["generations", user?.id] }),
      ]),
  });
}

// Asks first, then deletes the project with its chat and recordings. Used by swipe to delete and menus.
export function useConfirmDeleteProject() {
  const remove = useDeleteProject();

  return (project: DeletableProject) =>
    Alert.alert(
      "Delete this project?",
      "Its chat, script and recordings go too. It doesn't give back a voice-over for today.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => remove.mutate(project, { onError: (error) => Alert.alert("Couldn't delete it", messageFor(error)) }),
        },
      ],
    );
}

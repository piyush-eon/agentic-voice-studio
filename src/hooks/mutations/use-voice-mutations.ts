import { useUser } from "@clerk/expo";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { File } from "expo-file-system";
import { router } from "expo-router";
import { Alert } from "react-native";

import { useVoicesQuery } from "@/hooks/queries/use-voices-query";
import { usePlan } from "@/hooks/use-plan";
import { useSupabase } from "@/hooks/use-supabase";
import { useUpgrade } from "@/hooks/use-upgrade";
import { deleteCachedAudio, saveAudio } from "@/lib/audio-cache";
import { messageFor } from "@/lib/errors";
import { queryKeys } from "@/lib/query/keys";
import { createVoice, deleteVoice, renameVoice, sampleExtension, type Voice } from "@/lib/services/voices";
import { useStudioStore } from "@/store/studio-store";

// `photo` is the picked image's file; the picker hands back a JPEG (it re-encodes when cropping)
type NewVoice = { name: string; sample: ArrayBuffer; extension: string; preview: ArrayBuffer; photo?: string | null };

// Saves a clone to Supabase and keeps its sample and preview in the cache, so this phone never
// downloads them. The new voice becomes the selected one.
export function useCreateVoice() {
  const { user } = useUser();
  const supabase = useSupabase();
  const queryClient = useQueryClient();
  const count = useVoicesQuery().data?.length ?? 0;

  return useMutation({
    mutationFn: async ({ photo, ...voice }: NewVoice) => {
      // Read inside the mutation, so a photo that can't be read shows the save error instead of doing nothing
      const photoBytes = photo ? await new File(photo).arrayBuffer() : undefined;
      const saved = await createVoice(supabase, user!.id, { ...voice, photo: photoBytes, count });
      await Promise.all([
        saveAudio(`sample-${saved.id}`, voice.sample, voice.extension),
        saveAudio(`preview-${saved.id}`, voice.preview),
      ]);
      return saved;
    },
    onSuccess: (saved) => {
      useStudioStore.getState().setVoice(saved.id);
      return queryClient.invalidateQueries({ queryKey: queryKeys.voices(user?.id) });
    },
  });
}

// Confirms, then deletes a clone. If it was the selected voice, the selected library voice takes over.
export function useConfirmDeleteVoice() {
  const { user } = useUser();
  const supabase = useSupabase();
  const queryClient = useQueryClient();

  const remove = useMutation({
    mutationFn: async (voice: Voice) => {
      await deleteVoice(supabase, voice);
      deleteCachedAudio(`sample-${voice.id}`, sampleExtension(voice));
      deleteCachedAudio(`preview-${voice.id}`);
      const studio = useStudioStore.getState();
      if (studio.voice === voice.id) studio.setVoice(studio.library);
      if (studio.clone === voice.id) useStudioStore.setState({ clone: null });
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.voices(user?.id) }),
    onError: (error) => Alert.alert("Couldn't delete this voice", messageFor(error)),
  });

  return (voice: Voice) =>
    Alert.alert(`Delete ${voice.name}?`, "Your recorded sample is deleted too. Voice-overs already made in it keep playing.", [
      { text: "Cancel", style: "cancel" },
      { text: "Delete", style: "destructive", onPress: () => remove.mutate(voice) },
    ]);
}

export function useRenameVoice() {
  const { user } = useUser();
  const supabase = useSupabase();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ voice, name }: { voice: Voice; name: string }) => renameVoice(supabase, voice.id, name),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.voices(user?.id) }),
    onError: (error) => Alert.alert("Couldn't rename this voice", messageFor(error)),
  });
}

// Opens the Clone screen, or explains the limit: Free includes one cloned voice, Pro is unlimited
export function useStartClone() {
  const { pro, limits } = usePlan();
  const upgrade = useUpgrade();
  const count = useVoicesQuery().data?.length ?? 0;

  return () => {
    if (count < limits.clonedVoices) {
      router.push("/clone");
      return;
    }
    Alert.alert(
      "You've cloned your voice",
      pro ? "Delete a cloned voice to make room for a new one." : "Free includes one cloned voice. Delete yours to record it again, or get unlimited clones with Pro.",
      pro
        ? [{ text: "OK" }]
        : [
            { text: "Not now", style: "cancel" },
            { text: "See Pro", onPress: () => upgrade.mutate() },
          ],
    );
  };
}

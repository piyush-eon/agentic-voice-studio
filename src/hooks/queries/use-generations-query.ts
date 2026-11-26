import { useUser } from "@clerk/expo";
import { useQuery } from "@tanstack/react-query";

import { useSupabase } from "@/hooks/use-supabase";
import { queryKeys } from "@/lib/query/keys";
import { getAudioUrl, getGeneration, getLatestGeneration, getMonthStats } from "@/lib/services/generations";

export function useLatestGenerationQuery() {
  const { user } = useUser();
  const supabase = useSupabase();

  return useQuery({
    queryKey: queryKeys.latestGeneration(user?.id),
    queryFn: () => getLatestGeneration(supabase, user!.id),
    enabled: !!user,
  });
}

export function useMonthStatsQuery() {
  const { user } = useUser();
  const supabase = useSupabase();

  return useQuery({
    queryKey: queryKeys.monthStats(user?.id),
    queryFn: () => getMonthStats(supabase, user!.id),
    enabled: !!user,
  });
}

// One recording. While it's RUNNING, check every 2 seconds so the screen updates when it finishes.
export function useGenerationQuery(generationId?: string) {
  const { user } = useUser();
  const supabase = useSupabase();

  return useQuery({
    queryKey: queryKeys.generation(user?.id, generationId),
    queryFn: () => getGeneration(supabase, generationId!),
    enabled: !!user && !!generationId,
    refetchInterval: (query) => (query.state.data?.status === "RUNNING" ? 2000 : false),
  });
}

// A signed link to play a stored MP3; refreshed before its hour runs out
export function useAudioUrlQuery(path?: string | null) {
  const { user } = useUser();
  const supabase = useSupabase();

  return useQuery({
    queryKey: queryKeys.audioUrl(user?.id, path),
    queryFn: () => getAudioUrl(supabase, path!),
    enabled: !!user && !!path,
    staleTime: 50 * 60 * 1000,
  });
}


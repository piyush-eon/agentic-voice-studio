import { useUser } from "@clerk/expo";
import { useQuery } from "@tanstack/react-query";

import { useSupabase } from "@/hooks/use-supabase";
import { queryKeys } from "@/lib/query/keys";
import { getLatestGeneration, getMonthStats } from "@/lib/services/generations";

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

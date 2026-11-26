import { useUser } from "@clerk/expo";
import { useQuery } from "@tanstack/react-query";

import { usePlan } from "@/hooks/use-plan";
import { useSupabase } from "@/hooks/use-supabase";
import { queryKeys } from "@/lib/query/keys";
import { countGenerationsToday, getCostThisMonth } from "@/lib/services/usage";

// Today's voice-overs against the plan's daily limit
export function useUsageQuery() {
  const { user } = useUser();
  const supabase = useSupabase();
  const limit = usePlan().limits.dailyVoiceOvers;

  return useQuery({
    queryKey: queryKeys.usageToday(user?.id),
    queryFn: () => countGenerationsToday(supabase, user!.id),
    enabled: !!user,
    select: (used) => ({ used, limit, left: Math.max(limit - used, 0) }),
  });
}

// What this month's AI calls cost, shown on the Pro plan card
export function useCostThisMonthQuery({ enabled = true } = {}) {
  const { user } = useUser();
  const supabase = useSupabase();

  return useQuery({
    queryKey: queryKeys.usageMonth(user?.id),
    queryFn: () => getCostThisMonth(supabase, user!.id),
    enabled: !!user && enabled,
  });
}

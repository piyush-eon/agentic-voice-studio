import { useUser } from "@clerk/expo";
import { useQuery } from "@tanstack/react-query";

import { usePlan } from "@/hooks/use-plan";
import { useSupabase } from "@/hooks/use-supabase";
import { queryKeys } from "@/lib/query/keys";
import { countGenerationsThisMonth, getCostThisMonth } from "@/lib/services/usage";

// This month's voice-overs against the plan's monthly limit
export function useUsageQuery() {
  const { user } = useUser();
  const supabase = useSupabase();
  const limit = usePlan().limits.monthlyVoiceOvers;

  return useQuery({
    queryKey: queryKeys.usageVoiceOvers(user?.id),
    queryFn: () => countGenerationsThisMonth(supabase, user!.id),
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

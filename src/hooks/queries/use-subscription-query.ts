import { useClerk, useUser } from "@clerk/expo";
import { useQuery } from "@tanstack/react-query";

import { queryKeys } from "@/lib/query/keys";

// The user's Clerk Billing subscription, for the renewal date on the Pro plan card.
// Read straight from the Clerk instance: Clerk's experimental useSubscription hook can't find
// the ClerkProvider in Expo, because it loads a second copy of Clerk's React code.
export function useSubscriptionQuery({ enabled = true } = {}) {
  const clerk = useClerk();
  const { user } = useUser();

  return useQuery({
    queryKey: queryKeys.subscription(user?.id),
    queryFn: () => clerk.billing.getSubscription({}),
    enabled: !!user && enabled,
  });
}

import { useAuth } from "@clerk/expo";

import { PLAN_LIMITS } from "@/lib/plans";

// The user's Clerk Billing plan and what it allows. Reads the session token, so it's instant.
export function usePlan() {
  const { has } = useAuth();
  const pro = has?.({ plan: "pro" }) ?? false;
  return { pro, limits: pro ? PLAN_LIMITS.pro : PLAN_LIMITS.free };
}

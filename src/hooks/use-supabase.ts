import { useAuth } from "@clerk/expo";
import { useMemo } from "react";

import { createClerkSupabaseClient } from "@/lib/supabase";

// One Supabase client per signed-in app; getToken always returns a fresh Clerk token
export function useSupabase() {
  const { getToken } = useAuth();
  return useMemo(() => createClerkSupabaseClient(() => getToken()), [getToken]);
}

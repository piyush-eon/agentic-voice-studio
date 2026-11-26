import { useUser } from "@clerk/expo";
import { useEffect } from "react";

import { useSupabase } from "@/hooks/use-supabase";

// Keeps the signed-in Clerk user in the users table: adds the row on first sign-in
// and updates it when the name, email or photo changes
export function useUserSync() {
  const { user } = useUser();
  const supabase = useSupabase();

  const clerkId = user?.id;
  const email = user?.primaryEmailAddress?.emailAddress;
  const name = user?.fullName ?? null;
  const imageUrl = user?.hasImage ? user.imageUrl : null;

  useEffect(() => {
    if (!clerkId || !email) return;

    supabase
      .from("users")
      .upsert({ clerk_id: clerkId, email, name, image_url: imageUrl }, { onConflict: "clerk_id" })
      .then(({ error }) => {
        if (error) console.error("Couldn't sync user:", error.message);
      });
  }, [supabase, clerkId, email, name, imageUrl]);
}

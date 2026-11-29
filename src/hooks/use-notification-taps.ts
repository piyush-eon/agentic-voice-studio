import * as Notifications from "expo-notifications";
import { router } from "expo-router";
import { useEffect } from "react";

import { useStudioStore } from "@/store/studio-store";

// Tapping a notification opens what it's about: a script opens its chat in Studio, a voice-over its
// player. Also handles the tap that launched the app. Lives in the tabs layout, so it only runs signed in.
export function useNotificationTaps() {
  useEffect(() => {
    function open(notification: Notifications.Notification) {
      const data = notification.request.content.data;
      if (typeof data?.generationId === "string") {
        router.push({ pathname: "/generation/[id]", params: { id: data.generationId } });
      } else if (typeof data?.projectId === "string") {
        useStudioStore.getState().setProjectId(data.projectId);
        router.navigate("/studio");
      }
      Notifications.clearLastNotificationResponse();
    }

    const launched = Notifications.getLastNotificationResponse();
    if (launched?.notification) open(launched.notification);

    const subscription = Notifications.addNotificationResponseReceivedListener((response) => open(response.notification));
    return () => subscription.remove();
  }, []);
}

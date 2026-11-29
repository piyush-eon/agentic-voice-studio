import { NativeTabs } from "expo-router/native-tabs";

import { useNotificationTaps } from "@/hooks/use-notification-taps";
import { useUserSync } from "@/hooks/use-user-sync";

export default function TabsLayout() {
  // The tabs only render when signed in, so this is where the user row gets saved
  useUserSync();
  useNotificationTaps();

  return (
    <NativeTabs>
      <NativeTabs.Trigger name="index">
        <NativeTabs.Trigger.Label>Home</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: "house", selected: "house.fill" }} md="home" />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="studio">
        <NativeTabs.Trigger.Label>Studio</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: "mic", selected: "mic.fill" }} md="mic" />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="voices">
        <NativeTabs.Trigger.Label>Voices</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          sf={{ default: "person.wave.2", selected: "person.wave.2.fill" }}
          md="record_voice_over"
        />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="library">
        <NativeTabs.Trigger.Label>Library</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          sf={{ default: "books.vertical", selected: "books.vertical.fill" }}
          md="library_music"
        />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}

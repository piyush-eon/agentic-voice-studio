import { useUser } from "@clerk/expo";
import { useQueryClient } from "@tanstack/react-query";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, Alert, Pressable, Text, View } from "react-native";

import { Chip } from "@/components/chip";
import { VoicePicker } from "@/components/voice-picker";
import { useProjectQuery } from "@/hooks/queries/use-projects-query";
import { useUsageQuery } from "@/hooks/queries/use-usage-query";
import { usePlan } from "@/hooks/use-plan";
import { useSupabase } from "@/hooks/use-supabase";
import { useUpgrade } from "@/hooks/use-upgrade";
import { messageFor } from "@/lib/errors";
import { queryKeys } from "@/lib/query/keys";
import { estimateSeconds } from "@/lib/script-guards";
import { startGeneration } from "@/lib/services/generations";
import { approveProject } from "@/lib/services/projects";
import { DEFAULT_VOICE } from "@/lib/voices";
import { SPEEDS, useStudioStore } from "@/store/studio-store";

const label = "text-[13px] text-muted";

// "Approve and record": voice and speed, with today's limit shown before it's spent. The emotion is
// already in the script's [tags], planned with the agent.
// Recording approves the script, so only an approved script ever reaches the voice model.
export default function Record() {
  const { projectId } = useLocalSearchParams<{ projectId: string }>();
  const { user } = useUser();
  const supabase = useSupabase();
  const queryClient = useQueryClient();
  const { pro } = usePlan();
  const upgrade = useUpgrade();
  const { data: project } = useProjectQuery(projectId);
  const usage = useUsageQuery();
  const { voice, speed, setSpeed } = useStudioStore();
  const [busy, setBusy] = useState(false);

  const record = async () => {
    if (!project || !user) return;
    if (usage.data && usage.data.left <= 0) {
      Alert.alert(
        "That's today's limit",
        pro ? "You've used all of today's voice-overs. More tomorrow." : "Free includes 10 voice-overs a day. Pro has 50.",
        pro
          ? [{ text: "OK" }]
          : [
              { text: "Not now", style: "cancel" },
              { text: "See Pro", onPress: () => upgrade().catch(() => {}) },
            ],
      );
      return;
    }

    setBusy(true);
    try {
      await approveProject(supabase, project.id);
      const generation = await startGeneration(supabase, user.id, {
        projectId: project.id,
        voice: voice ?? DEFAULT_VOICE.id,
        // Each recording keeps its own copy, so later edits don't change what this clip says
        script: project.script,
      });
      queryClient.invalidateQueries({ queryKey: queryKeys.projects(user.id) });
      // The Generating screen takes this sheet's place and starts the recording
      router.replace({ pathname: "/generation/[id]", params: { id: generation.id, start: "1" } });
    } catch (error) {
      Alert.alert("Couldn't start recording", messageFor(error));
      setBusy(false);
    }
  };

  if (!project) {
    return (
      <View className="items-center bg-card py-16">
        <ActivityIndicator />
      </View>
    );
  }

  return (
    <View className="gap-4 bg-card px-5 pb-10 pt-7">
      <View className="flex-row items-baseline justify-between">
        <Text className="text-[22px] font-extrabold text-ink">Record this script</Text>
        <Text className={label}>
          v{project.revision} · {project.word_count} words
        </Text>
      </View>

      <View className="gap-2">
        <Text className={label}>Voice</Text>
        <VoicePicker />
      </View>

      <View className="gap-2">
        <Text className={label}>Speed</Text>
        <View className="flex-row flex-wrap gap-2">
          {SPEEDS.map((item) => (
            <Chip key={item} label={`${item}×`} selected={speed === item} onPress={() => setSpeed(item)} />
          ))}
        </View>
      </View>

      <View className="flex-row justify-between">
        <Text className={label}>About {Math.round(estimateSeconds(project.word_count) / speed)}s long</Text>
        <Text className={label}>{usage.data ? `Uses 1 of ${usage.data.left} left today` : " "}</Text>
      </View>

      <Pressable
        accessibilityRole="button"
        onPress={record}
        disabled={busy}
        className="h-[54px] flex-row items-center justify-center gap-2.5 rounded-2xl bg-danger active:opacity-80"
      >
        {busy ? (
          <ActivityIndicator color="#ffffff" />
        ) : (
          <>
            <View className="h-3 w-3 rounded-full bg-white" />
            <Text className="text-base font-extrabold text-white">Record voice-over</Text>
          </>
        )}
      </Pressable>
    </View>
  );
}

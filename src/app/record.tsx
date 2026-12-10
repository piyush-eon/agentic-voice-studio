import { useUser } from "@clerk/expo";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { router, useLocalSearchParams } from "expo-router";
import { ActivityIndicator, Alert, Pressable, Text, View } from "react-native";

import { Chip } from "@/components/chip";
import { VoicePicker } from "@/components/voice-picker";
import { useProjectQuery } from "@/hooks/queries/use-projects-query";
import { useUsageQuery } from "@/hooks/queries/use-usage-query";
import { usePlan } from "@/hooks/use-plan";
import { useSupabase } from "@/hooks/use-supabase";
import { useUpgrade } from "@/hooks/use-upgrade";
import { isDialogue, parseDialogue } from "@/lib/dialogue";
import { messageFor } from "@/lib/errors";
import { PLAN_LIMITS } from "@/lib/plans";
import { queryKeys } from "@/lib/query/keys";
import { estimateSeconds } from "@/lib/script-guards";
import { startGeneration } from "@/lib/services/generations";
import { approveProject } from "@/lib/services/projects";
import { findLibraryVoice } from "@/lib/voices";
import { SPEEDS, useStudioStore } from "@/store/studio-store";

// "Approve and record": voice and speed, with this month's limit shown before it's spent. The emotion is
// already in the script's [tags], planned with the agent. A dialogue picks a voice for each speaker.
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
  const { voice, guestVoice, speed, setSpeed, setGuestVoice } = useStudioStore();

  const dialogue = !!project && isDialogue(project);
  // A cloned voice in a dialogue is recorded line by line (Fish can't mix it into one request)
  const lineByLine = dialogue && [voice, guestVoice].some((id) => !findLibraryVoice(id));

  const record = () => {
    if (!project || !user) return;
    if (usage.data && usage.data.left <= 0) {
      Alert.alert(
        "That's this month's limit",
        pro
          ? "You've used all of this month's voice-overs. More on the 1st."
          : `Free includes ${PLAN_LIMITS.free.monthlyVoiceOvers} voice-overs a month. Pro has ${PLAN_LIMITS.pro.monthlyVoiceOvers}.`,
        pro
          ? [{ text: "OK" }]
          : [
              { text: "Not now", style: "cancel" },
              { text: "See Pro", onPress: () => upgrade.mutate() },
            ],
      );
      return;
    }

    if (dialogue && voice === guestVoice) {
      Alert.alert("Pick two voices", "The Host and the Guest need different voices so you can tell them apart.");
      return;
    }

    start.mutate();
  };

  // Approves the script, then adds the recording's row; the Generating screen records it
  const start = useMutation({
    mutationFn: async () => {
      const current = project!;
      await approveProject(supabase, current.id);
      const turns = dialogue
        ? (current.turns ?? parseDialogue(current.script)).map((turn) => ({ ...turn, voice: turn.speaker === "Host" ? voice : guestVoice }))
        : undefined;
      // Each recording keeps its own copy of the script, so later edits don't change what this clip says
      return startGeneration(supabase, user!.id, { projectId: current.id, voice, script: current.script, turns });
    },
    onSuccess: (generation) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.projects(user?.id) });
      // The Generating screen takes this sheet's place and starts the recording
      router.replace({ pathname: "/generation/[id]", params: { id: generation.id, start: "1" } });
    },
    onError: (error) => Alert.alert("Couldn't start recording", messageFor(error)),
  });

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
        <Text className="text-[22px] font-extrabold text-ink">{dialogue ? "Record this dialogue" : "Record this script"}</Text>
        <Text className="text-[13px] text-muted">
          v{project.revision} · {project.word_count} words
        </Text>
      </View>

      {dialogue ? (
        <>
          <View className="gap-2">
            <Text className="text-[13px] text-muted">Host</Text>
            <VoicePicker />
          </View>
          <View className="gap-2">
            <Text className="text-[13px] text-muted">Guest</Text>
            <VoicePicker value={guestVoice} onChange={setGuestVoice} />
          </View>
        </>
      ) : (
        <View className="gap-2">
          <Text className="text-[13px] text-muted">Voice</Text>
          <VoicePicker />
        </View>
      )}

      <View className="gap-2">
        <Text className="text-[13px] text-muted">Speed</Text>
        <View className="flex-row flex-wrap gap-2">
          {SPEEDS.map((item) => (
            <Chip key={item} label={`${item}×`} selected={speed === item} onPress={() => setSpeed(item)} />
          ))}
        </View>
      </View>

      <View className="flex-row justify-between">
        <Text className="text-[13px] text-muted">About {Math.round(estimateSeconds(project.word_count) / speed)}s long</Text>
        <Text className="text-[13px] text-muted">{usage.data ? `Uses 1 of ${usage.data.left} left this month` : " "}</Text>
      </View>
      {lineByLine && (
        <Text className="text-[13px] text-muted">A cloned voice records the dialogue one line at a time, so it takes a little longer.</Text>
      )}

      <Pressable
        accessibilityRole="button"
        onPress={record}
        disabled={start.isPending}
        className="h-[54px] flex-row items-center justify-center gap-2.5 rounded-2xl bg-danger active:opacity-80"
      >
        {start.isPending ? (
          <ActivityIndicator color="#ffffff" />
        ) : (
          <>
            <View className="h-3 w-3 rounded-full bg-white" />
            <Text className="text-base font-extrabold text-white">{dialogue ? "Record dialogue" : "Record voice-over"}</Text>
          </>
        )}
      </Pressable>
    </View>
  );
}

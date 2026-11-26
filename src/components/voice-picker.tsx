import { SymbolView } from "expo-symbols";
import { ActivityIndicator, Pressable, Text, View } from "react-native";

import colors from "@/constants/colors";
import { useVoicesQuery } from "@/hooks/queries/use-voices-query";
import { usePlan } from "@/hooks/use-plan";
import { useVoicePreview } from "@/hooks/use-voice-preview";
import { DEFAULT_VOICE, LIBRARY_VOICES } from "@/lib/voices";
import { useStudioStore } from "@/store/studio-store";

// A row of voice avatars: your clone first, then the library voices your plan includes.
// The choice lives in the studio store, so New voice-over, the Voices tab and the Record sheet share it.
// Tapping a voice selects it and plays its sample; closing the sheet unmounts the player, which stops it.
// A wrapping row, not a horizontal ScrollView: native sheets sized to their content lay out a ScrollView
// inside them wrongly (every avatar ended up stacked in the top-left corner of the Record sheet).
export function VoicePicker() {
  const { pro } = usePlan();
  const clone = useVoicesQuery().data?.[0];
  const selected = useStudioStore((state) => state.voice) ?? DEFAULT_VOICE.id;
  const setVoice = useStudioStore((state) => state.setVoice);
  const preview = useVoicePreview();

  // `fishId` is what Fish needs to speak the sample; a clone without one can't preview yet
  const voices = [
    ...(clone ? [{ id: clone.id, name: "You", color: clone.color ?? colors.accent, fishId: clone.fish_voice_id }] : []),
    ...LIBRARY_VOICES.filter((voice) => pro || voice.free).map((voice) => ({ ...voice, fishId: voice.id })),
  ];

  const choose = (voice: (typeof voices)[number]) => {
    setVoice(voice.id);
    // The sample is optional, so a failed preview just stays quiet
    if (voice.fishId) preview.toggle(voice.fishId).catch(() => {});
  };

  return (
    <View className="flex-row flex-wrap gap-3">
      {voices.map((voice) => {
        const active = selected === voice.id;
        const loading = !!voice.fishId && preview.loadingId === voice.fishId;
        const playing = !!voice.fishId && preview.playingId === voice.fishId;
        return (
          <Pressable
            key={voice.id}
            accessibilityRole="button"
            accessibilityLabel={voice.name}
            accessibilityHint="Selects this voice and plays a sample"
            accessibilityState={{ selected: active }}
            onPress={() => choose(voice)}
            className="w-14 items-center gap-1 active:opacity-80"
          >
            <View className={`h-12 w-12 items-center justify-center rounded-full border-2 ${active ? "border-accent" : "border-transparent"}`}>
              <View className="h-10 w-10 items-center justify-center rounded-full" style={{ backgroundColor: voice.color }}>
                {loading ? (
                  <ActivityIndicator color="#ffffff" />
                ) : playing ? (
                  <SymbolView name={{ ios: "speaker.wave.2.fill", android: "volume_up" }} size={16} tintColor="#ffffff" />
                ) : (
                  <Text className="text-[15px] font-extrabold text-on-button">{voice.name[0]}</Text>
                )}
              </View>
            </View>
            <Text className={`text-xs ${active ? "font-bold text-ink" : "text-muted"}`} numberOfLines={1}>
              {voice.name}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

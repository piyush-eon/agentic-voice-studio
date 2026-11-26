import { SymbolView } from "expo-symbols";
import { ActivityIndicator, Pressable, Text, View } from "react-native";

import { VoiceAvatar } from "@/components/voice-avatar";
import colors from "@/constants/colors";
import { useVoicesQuery } from "@/hooks/queries/use-voices-query";
import { usePlan } from "@/hooks/use-plan";
import { useVoicePreview } from "@/hooks/use-voice-preview";
import { DEFAULT_VOICE, LIBRARY_VOICES } from "@/lib/voices";
import { useStudioStore } from "@/store/studio-store";

// A row of voice avatars: your clones first, then the library voices your plan includes.
// By default the choice lives in the studio store, so New voice-over, the Voices tab and the Record sheet
// share it; a dialogue's Guest passes its own value and onChange instead.
// Tapping a voice selects it and plays its sample; closing the sheet unmounts the player, which stops it.
// A wrapping row, not a horizontal ScrollView: native sheets sized to their content lay out a ScrollView
// inside them wrongly (every avatar ended up stacked in the top-left corner of the Record sheet).
export function VoicePicker({ value, onChange }: { value?: string; onChange?: (voice: string) => void }) {
  const { pro } = usePlan();
  const clones = useVoicesQuery().data ?? [];
  const storeVoice = useStudioStore((state) => state.voice) ?? DEFAULT_VOICE.id;
  const setStoreVoice = useStudioStore((state) => state.setVoice);
  const selected = value ?? storeVoice;
  const setVoice = onChange ?? setStoreVoice;
  const preview = useVoicePreview();

  const voices = [
    ...clones.map((clone) => ({ id: clone.id, name: clone.name, color: clone.color ?? colors.accent, image: null, photoPath: clone.photo_path })),
    ...LIBRARY_VOICES.filter((voice) => pro || voice.free).map((voice) => ({ ...voice, image: voice.photo, photoPath: null })),
  ];

  const choose = (voiceId: string) => {
    setVoice(voiceId);
    // The sample is optional, so a failed preview just stays quiet
    preview.toggle(voiceId).catch(() => {});
  };

  return (
    <View className="flex-row flex-wrap gap-3">
      {voices.map((voice) => {
        const active = selected === voice.id;
        return (
          <Pressable
            key={voice.id}
            accessibilityRole="button"
            accessibilityLabel={voice.name}
            accessibilityHint="Selects this voice and plays a sample"
            accessibilityState={{ selected: active }}
            onPress={() => choose(voice.id)}
            className="w-14 items-center gap-1 active:opacity-80"
          >
            <View className={`h-12 w-12 items-center justify-center rounded-full border-2 ${active ? "border-accent" : "border-transparent"}`}>
              <VoiceAvatar name={voice.name} color={voice.color} image={voice.image} photoPath={voice.photoPath}>
                {preview.loadingId === voice.id ? (
                  <ActivityIndicator color="#ffffff" />
                ) : preview.playingId === voice.id ? (
                  <SymbolView name={{ ios: "speaker.wave.2.fill", android: "volume_up" }} size={16} tintColor="#ffffff" />
                ) : null}
              </VoiceAvatar>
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

import { SymbolView } from "expo-symbols";
import { ActivityIndicator, Alert, Platform, Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Waveform } from "@/components/waveform";
import colors from "@/constants/colors";
import { useVoicesQuery } from "@/hooks/queries/use-voices-query";
import { usePlan } from "@/hooks/use-plan";
import { useUpgrade } from "@/hooks/use-upgrade";
import { useVoicePreview } from "@/hooks/use-voice-preview";
import { messageFor } from "@/lib/errors";
import { DEFAULT_VOICE, LIBRARY_VOICES, type LibraryVoice } from "@/lib/voices";
import { useStudioStore } from "@/store/studio-store";

const label = "text-[13px] text-muted";

// A round play/pause button that shows a spinner while the preview is being generated
function PlayButton({ playing, loading, light, onPress }: { playing: boolean; loading: boolean; light?: boolean; onPress: () => void }) {
  const tint = light ? "#ffffff" : colors["on-button"];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={playing ? "Pause preview" : "Play preview"}
      onPress={onPress}
      disabled={loading}
      hitSlop={6}
      className={`h-10 w-10 items-center justify-center rounded-full active:opacity-80 ${light ? "bg-white/25" : "bg-button"}`}
    >
      {loading ? (
        <ActivityIndicator color={tint} />
      ) : (
        <SymbolView
          name={playing ? { ios: "pause.fill", android: "pause" } : { ios: "play.fill", android: "play_arrow" }}
          size={16}
          tintColor={tint}
        />
      )}
    </Pressable>
  );
}

export default function Voices() {
  const insets = useSafeAreaInsets();
  const { pro } = usePlan();
  const upgrade = useUpgrade();
  const clone = useVoicesQuery().data?.[0];
  const preview = useVoicePreview();
  const selected = useStudioStore((state) => state.voice) ?? DEFAULT_VOICE.id;
  const setVoice = useStudioStore((state) => state.setVoice);

  const featured = LIBRARY_VOICES.filter((voice) => voice.free);
  const locked = (voice: LibraryVoice) => !voice.free && !pro;

  const play = async (voiceId: string) => {
    try {
      await preview.toggle(voiceId);
    } catch (error) {
      Alert.alert("Couldn't play the preview", messageFor(error));
    }
  };

  const choose = (voice: LibraryVoice) => {
    if (!locked(voice)) {
      setVoice(voice.id);
      return;
    }
    // Free plans get the first three; the rest open the plans, signed in
    Alert.alert("A Pro voice", `${voice.name} and every other library voice come with Pro.`, [
      { text: "Not now", style: "cancel" },
      { text: "See Pro", onPress: () => upgrade().catch((error) => Alert.alert("Couldn't open the plans", messageFor(error))) },
    ]);
  };

  return (
    <View className="flex-1 bg-background">
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        contentContainerClassName="gap-4 pb-[110px] pt-4"
        contentContainerStyle={Platform.OS === "android" ? { paddingTop: insets.top + 16 } : undefined}
      >
        <View className="flex-row items-center justify-between px-5">
          <Text className="text-[30px] font-extrabold tracking-[-0.6px] text-ink">Voices</Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => Alert.alert("Coming soon", "Cloning your voice is the next chapter.")}
            className="rounded-tag bg-accent-soft px-2.5 py-1 active:opacity-80"
          >
            <Text className="text-sm font-bold text-accent">+ Clone</Text>
          </Pressable>
        </View>

        <Text className={`${label} px-5`}>Tap play to hear each voice</Text>

        {/* Big swipeable cards: your clone first, then the free voices */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerClassName="gap-2.5 px-4">
          <View className="w-[168px] justify-between gap-2 rounded-tile bg-ink p-3.5" style={{ minHeight: 196 }}>
            <Text className="self-start overflow-hidden rounded-tag bg-white/20 px-2 py-[3px] text-xs font-bold text-white">
              You
            </Text>
            <View className="gap-0.5">
              <Text className="text-lg font-bold text-white">{clone ? clone.name : "Your voice"}</Text>
              <Text className="text-[13px] text-white/80">{clone ? "Cloned" : "Clone it in 20 seconds"}</Text>
            </View>
            <Waveform bars={24} height={30} seed={11} color="rgba(255, 255, 255, 0.5)" />
          </View>

          {featured.map((voice) => (
            <View
              key={voice.id}
              className="w-[168px] justify-between gap-2 rounded-tile p-3.5"
              style={{ minHeight: 196, backgroundColor: voice.color }}
            >
              <View className="flex-row items-start justify-between">
                <Text className="overflow-hidden rounded-tag bg-white/20 px-2 py-[3px] text-xs font-bold text-white">
                  {selected === voice.id ? "Selected" : "Free"}
                </Text>
                <PlayButton
                  light
                  playing={preview.playingId === voice.id}
                  loading={preview.loadingId === voice.id}
                  onPress={() => play(voice.id)}
                />
              </View>
              <Pressable accessibilityRole="button" onPress={() => choose(voice)} className="gap-0.5 active:opacity-80">
                <Text className="text-lg font-bold text-white">{voice.name}</Text>
                <Text className="text-[13px] text-white/80">{voice.style}</Text>
              </Pressable>
              <Waveform bars={24} height={30} seed={voice.name.length * 7} color="rgba(255, 255, 255, 0.6)" />
            </View>
          ))}
        </ScrollView>

        <View className="flex-row items-baseline justify-between px-5 pt-1">
          <Text className="text-lg font-bold text-ink">All voices</Text>
          <Text className={label}>{pro ? "All unlocked" : "3 free · 4 with Pro"}</Text>
        </View>

        <View className="mx-4 overflow-hidden rounded-card border border-line bg-card">
          {LIBRARY_VOICES.map((voice, index) => (
            <Pressable
              key={voice.id}
              accessibilityRole="button"
              accessibilityState={{ selected: selected === voice.id }}
              onPress={() => choose(voice)}
              className={`flex-row items-center gap-3 px-3.5 py-3 active:bg-card-muted ${index ? "border-t border-line" : ""}`}
            >
              <View className="h-10 w-10 items-center justify-center rounded-full" style={{ backgroundColor: voice.color }}>
                <Text className="text-[15px] font-extrabold text-white">{voice.name[0]}</Text>
              </View>
              <View className="flex-1 gap-0.5">
                <View className="flex-row items-center gap-2">
                  <Text className="text-base font-bold text-ink">{voice.name}</Text>
                  {locked(voice) && (
                    <Text className="overflow-hidden rounded-tag bg-accent-soft px-1.5 py-px text-[11px] font-bold text-accent">
                      Pro
                    </Text>
                  )}
                  {selected === voice.id && (
                    <SymbolView name={{ ios: "checkmark.circle.fill", android: "check_circle" }} size={16} tintColor={colors.accent} />
                  )}
                </View>
                <Text className={label}>
                  {voice.style} · {voice.gender}
                </Text>
              </View>
              {/* Previews play even for Pro voices, so you can hear what you'd get */}
              <PlayButton
                playing={preview.playingId === voice.id}
                loading={preview.loadingId === voice.id}
                onPress={() => play(voice.id)}
              />
            </Pressable>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

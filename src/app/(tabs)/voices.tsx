import { Image } from "expo-image";
import { SymbolView } from "expo-symbols";
import { useState } from "react";
import { ActionSheetIOS, ActivityIndicator, Alert, Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Chip } from "@/components/chip";
import { VoiceAvatar } from "@/components/voice-avatar";
import { Waveform } from "@/components/waveform";
import colors from "@/constants/colors";
import { useConfirmDeleteVoice, useRenameVoice, useStartClone } from "@/hooks/mutations/use-voice-mutations";
import { useAudioUrlQuery } from "@/hooks/queries/use-generations-query";
import { useVoicesQuery } from "@/hooks/queries/use-voices-query";
import { usePlan } from "@/hooks/use-plan";
import { useUpgrade } from "@/hooks/use-upgrade";
import { useVoiceInfo } from "@/hooks/use-voice-info";
import { useVoicePreview } from "@/hooks/use-voice-preview";
import { messageFor } from "@/lib/errors";
import type { Voice } from "@/lib/services/voices";
import { ACCENTS, DEFAULT_VOICE, findLibraryVoice, LIBRARY_VOICES, type Accent, type LibraryVoice } from "@/lib/voices";
import { useStudioStore } from "@/store/studio-store";

const label = "text-[13px] text-muted";
const listCard = "mx-4 overflow-hidden rounded-card border border-line bg-card";

// "2026-11-26T…" → "26 Nov"
function shortDate(iso: string) {
  return new Date(iso).toLocaleDateString(undefined, { day: "numeric", month: "short" });
}

// Fills a big voice card with its picture (a library voice's avatar or a clone's photo), fading into the
// card's colour at the bottom so the name stays readable. Nothing for a clone without a photo.
function CardPicture({ image, photoPath, color }: { image?: number | null; photoPath?: string | null; color: string }) {
  const url = useAudioUrlQuery(image ? null : photoPath).data;
  const source = image ?? (url ? { uri: url } : null);
  if (!source) return null;
  return (
    <>
      <Image source={source} style={StyleSheet.absoluteFill} contentFit="cover" />
      <View className="absolute inset-x-0 bottom-0 h-24" style={{ backgroundImage: `linear-gradient(to bottom, ${color}00, ${color})` }} />
    </>
  );
}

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

// Voices: your selected clone and selected library voice on top, then
// your cloned voices as a list that fits any number of them, then the library voices, filtered by accent.
export default function Voices() {
  const insets = useSafeAreaInsets();
  const { pro, limits } = usePlan();
  const upgrade = useUpgrade();
  const clones = useVoicesQuery().data ?? [];
  const startClone = useStartClone();
  const confirmDelete = useConfirmDeleteVoice();
  const rename = useRenameVoice();
  const preview = useVoicePreview();
  const voiceInfo = useVoiceInfo();
  const selected = useStudioStore((state) => state.voice) ?? DEFAULT_VOICE.id;
  const setVoice = useStudioStore((state) => state.setVoice);
  // null shows every accent
  const [accent, setAccent] = useState<Accent | null>(null);
  const libraryVoices = LIBRARY_VOICES.filter((voice) => !accent || voice.accent === accent);
  const freeCount = LIBRARY_VOICES.filter((voice) => voice.free).length;

  // A clone and a library voice stay selected side by side, each shown on top; the one picked last
  // records. Until you clone, the invite card takes the clone's place.
  const lastClone = useStudioStore((state) => state.clone);
  const library = useStudioStore((state) => state.library) ?? DEFAULT_VOICE.id;
  const shownClone = clones.find((voice) => voice.id === lastClone) ?? clones[0];
  const topCards = [shownClone?.id, library].filter((id): id is string => !!id);
  const tagFor = (voiceId: string) => (voiceId === selected ? "Selected" : findLibraryVoice(voiceId) ? "Library" : "Cloned");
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
    Alert.alert("A Pro voice", `${voice.name} and every other library voice, in ${ACCENTS.length} accents, come with Pro.`, [
      { text: "Not now", style: "cancel" },
      { text: "See Pro", onPress: () => upgrade().catch((error) => Alert.alert("Couldn't open the plans", messageFor(error))) },
    ]);
  };

  const askRename = (clone: Voice) =>
    Alert.prompt(
      "Rename voice",
      undefined,
      (name) => name?.trim() && rename.mutate({ voice: clone, name: name.trim().slice(0, 30) }),
      "plain-text",
      clone.name,
    );

  // Android has no text prompt in an alert, so renaming is iOS only for now
  const openMenu = (clone: Voice) => {
    if (Platform.OS === "ios") {
      ActionSheetIOS.showActionSheetWithOptions(
        { title: clone.name, options: ["Rename", "Delete", "Cancel"], destructiveButtonIndex: 1, cancelButtonIndex: 2 },
        (index) => {
          if (index === 0) askRename(clone);
          if (index === 1) confirmDelete(clone);
        },
      );
    } else {
      confirmDelete(clone);
    }
  };

  return (
    <View className="flex-1 bg-background">
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        contentContainerClassName="gap-3 pb-[110px] pt-4"
        contentContainerStyle={Platform.OS === "android" ? { paddingTop: insets.top + 16 } : undefined}
      >
        <View className="flex-row items-center justify-between px-5">
          <Text className="text-[30px] font-extrabold tracking-[-0.6px] text-ink">Voices</Text>
          <Pressable
            accessibilityRole="button"
            onPress={startClone}
            className="rounded-tag bg-accent-soft px-2.5 py-1 active:opacity-80"
          >
            <Text className="text-sm font-bold text-accent">+ Clone</Text>
          </Pressable>
        </View>

        <Text className={`${label} px-5`}>Tap play to hear each voice</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerClassName="gap-2.5 px-4">
          {/* Until you've cloned, your card is the way in */}
          {!shownClone && (
            <Pressable
              accessibilityRole="button"
              onPress={startClone}
              className="w-[168px] justify-between gap-2 rounded-tile bg-ink p-3.5 active:opacity-90"
              style={{ minHeight: 196 }}
            >
              <Text className="self-start overflow-hidden rounded-tag bg-white/20 px-2 py-[3px] text-xs font-bold text-white">You</Text>
              <Waveform bars={24} height={30} seed={11} color="rgba(255, 255, 255, 0.5)" />
              <View className="gap-0.5">
                <Text className="text-lg font-bold text-white">Your voice</Text>
                <Text className="text-[13px] text-white/80">Clone it in 20 seconds</Text>
              </View>
            </Pressable>
          )}

          {topCards.map((voiceId) => {
            const voice = voiceInfo(voiceId);
            return (
              <View key={voiceId} className="w-[168px] overflow-hidden rounded-tile" style={{ minHeight: 196, backgroundColor: voice.color }}>
                <CardPicture image={voice.image} photoPath={voice.photoPath} color={voice.color} />
                <View className="flex-1 justify-between gap-2 p-3.5">
                  <View className="flex-row items-start justify-between">
                    <Text className="overflow-hidden rounded-tag bg-black/25 px-2 py-[3px] text-xs font-bold text-white">
                      {tagFor(voiceId)}
                    </Text>
                    <PlayButton
                      light
                      playing={preview.playingId === voiceId}
                      loading={preview.loadingId === voiceId}
                      onPress={() => play(voiceId)}
                    />
                  </View>
                  {/* A clone without a photo has nothing to fill the card */}
                  {!voice.image && !voice.photoPath && <Waveform bars={24} height={30} seed={11} color="rgba(255, 255, 255, 0.5)" />}
                  <View className="gap-0.5">
                    <Text className="text-lg font-bold text-white" numberOfLines={1}>
                      {voice.name}
                    </Text>
                    <Text className="text-[13px] text-white/80">{voice.style}</Text>
                  </View>
                </View>
              </View>
            );
          })}
        </ScrollView>

        <View className="flex-row items-baseline justify-between px-5 pt-3">
          <Text className="text-lg font-bold text-ink">Your voices</Text>
          <Text className={label}>{pro ? `${clones.length} · Pro, unlimited` : `${clones.length} of ${limits.clonedVoices}`}</Text>
        </View>

        <View className={listCard}>
          {clones.map((clone, index) => (
            <Pressable
              key={clone.id}
              accessibilityRole="button"
              accessibilityState={{ selected: clone.id === shownClone?.id }}
              onPress={() => setVoice(clone.id)}
              className={`flex-row items-center gap-3 px-3.5 py-3 active:bg-card-muted ${index ? "border-t border-line" : ""}`}
            >
              <VoiceAvatar name={clone.name} color={clone.color ?? colors.button} photoPath={clone.photo_path} />
              <View className="flex-1 gap-0.5">
                <View className="flex-row items-center gap-2">
                  <Text className="shrink text-base font-bold text-ink" numberOfLines={1}>
                    {clone.name}
                  </Text>
                  {clone.id === shownClone?.id && (
                    <SymbolView name={{ ios: "checkmark.circle.fill", android: "check_circle" }} size={16} tintColor={colors.accent} />
                  )}
                </View>
                <Text className={label}>Cloned · {shortDate(clone.created_at)}</Text>
              </View>
              <PlayButton
                playing={preview.playingId === clone.id}
                loading={preview.loadingId === clone.id}
                onPress={() => play(clone.id)}
              />
              <Pressable accessibilityRole="button" accessibilityLabel={`More for ${clone.name}`} onPress={() => openMenu(clone)} hitSlop={10}>
                <SymbolView name={{ ios: "ellipsis", android: "more_horiz" }} size={20} tintColor={colors.muted} />
              </Pressable>
            </Pressable>
          ))}

          <Pressable
            accessibilityRole="button"
            onPress={startClone}
            className={`flex-row items-center gap-3 px-3.5 py-3 active:bg-card-muted ${clones.length ? "border-t border-line" : ""}`}
          >
            <View className="h-10 w-10 items-center justify-center rounded-full border-[1.5px] border-dashed border-accent">
              <SymbolView name={{ ios: "plus", android: "add" }} size={18} tintColor={colors.accent} />
            </View>
            <View className="flex-1 gap-0.5">
              <Text className="text-[15px] font-bold text-accent">{clones.length ? "Clone another voice" : "Clone your voice"}</Text>
              {!clones.length && <Text className={label}>About 20 seconds of you reading aloud</Text>}
            </View>
          </Pressable>
        </View>

        <View className="flex-row items-baseline justify-between px-5 pt-3">
          <Text className="text-lg font-bold text-ink">Library voices</Text>
          <Text className={label}>{pro ? "All unlocked" : `${freeCount} free · ${LIBRARY_VOICES.length - freeCount} with Pro`}</Text>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerClassName="gap-1.5 px-4">
          <Chip small label="All" selected={!accent} onPress={() => setAccent(null)} />
          {ACCENTS.map((item) => (
            <Chip key={item} small label={item} selected={accent === item} onPress={() => setAccent(item)} />
          ))}
        </ScrollView>

        <View className={listCard}>
          {libraryVoices.map((voice, index) => (
            <Pressable
              key={voice.id}
              accessibilityRole="button"
              accessibilityState={{ selected: library === voice.id }}
              onPress={() => choose(voice)}
              className={`flex-row items-center gap-3 px-3.5 py-3 active:bg-card-muted ${index ? "border-t border-line" : ""}`}
            >
              {/* Pro voices are dimmed on Free; they still play and still open the plans when tapped */}
              <View className={locked(voice) ? "opacity-50" : undefined}>
                <VoiceAvatar name={voice.name} color={voice.color} image={voice.photo} />
              </View>
              <View className={`flex-1 gap-0.5 ${locked(voice) ? "opacity-50" : ""}`}>
                <View className="flex-row items-center gap-2">
                  <Text className="text-base font-bold text-ink">{voice.name}</Text>
                  {locked(voice) && (
                    <Text className="overflow-hidden rounded-tag bg-accent-soft px-1.5 py-px text-[11px] font-bold text-accent">
                      Pro
                    </Text>
                  )}
                  {library === voice.id && (
                    <SymbolView name={{ ios: "checkmark.circle.fill", android: "check_circle" }} size={16} tintColor={colors.accent} />
                  )}
                </View>
                <Text className={label}>
                  {voice.style} · {voice.accent} {voice.gender.toLowerCase()}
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

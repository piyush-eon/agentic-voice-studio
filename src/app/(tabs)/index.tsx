import { router } from "expo-router";
import { SymbolView } from "expo-symbols";
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { NewVoiceOverButton } from "@/components/new-voice-over-button";
import { Waveform } from "@/components/waveform";
import { colors, radius } from "@/constants/theme";

export default function Home() {
  const insets = useSafeAreaInsets();
  const today = new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "short" });

  return (
    <View style={styles.screen}>
      <ScrollView
        // iOS adds the status bar and tab bar insets to the first scroll view itself
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={[styles.content, Platform.OS === "android" && { paddingTop: insets.top + 16 }]}
      >
        <View style={styles.header}>
          <View style={styles.headerText}>
            <Text style={styles.date}>{today}</Text>
            <Text style={styles.greeting}>Good evening,{"\n"}Piyush</Text>
          </View>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>P</Text>
          </View>
        </View>

        <Pressable
          accessibilityRole="button"
          onPress={() => router.push("/new")}
          style={({ pressed }) => [styles.heroTile, pressed && styles.pressed]}
        >
          <View style={styles.heroIcon}>
            <SymbolView name={{ ios: "mic.fill", android: "mic" }} size={22} tintColor={colors.onButton} />
          </View>
          <Text style={styles.heroTitle}>New voice-over</Text>
          <Text style={styles.heroSubtitle}>Describe it, the agent does the rest</Text>
          <View style={styles.heroWave}>
            <Waveform bars={30} height={52} color="rgba(255, 255, 255, 0.35)" seed={5} />
          </View>
        </Pressable>

        <View style={styles.row}>
          <View style={[styles.tile, styles.half]}>
            <Text style={styles.label}>Today</Text>
            <Text style={styles.bigNumber}>
              7<Text style={styles.bigNumberUnit}> left</Text>
            </Text>
            <Text style={styles.label}>of 10 today</Text>
            <View style={styles.progressTrack}>
              <View style={[styles.progressFill, { width: "70%" }]} />
            </View>
          </View>

          <View style={[styles.tile, styles.half]}>
            <Text style={styles.label}>Your voice</Text>
            <Text style={styles.tileTitle}>Piyush (cloned)</Text>
            <Waveform bars={20} height={26} seed={9} barWidth={3} />
            <Text style={styles.label}>Used 12 times</Text>
          </View>
        </View>

        <Pressable
          accessibilityRole="button"
          onPress={() => router.navigate("/library")}
          style={({ pressed }) => [styles.tile, styles.listRow, pressed && styles.pressed]}
        >
          <View style={styles.playButton}>
            <SymbolView name={{ ios: "play.fill", android: "play_arrow" }} size={16} tintColor={colors.onButton} />
          </View>
          <View style={styles.listText}>
            <Text style={styles.tileTitle}>AI coding agents explained</Text>
            <Text style={styles.label}>Last render · 0:58 · $0.0000</Text>
          </View>
          <Text style={[styles.tag, styles.tagOk]}>Ready</Text>
        </Pressable>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Drafts</Text>
          <Text style={styles.label}>1</Text>
        </View>

        <Pressable
          accessibilityRole="button"
          onPress={() => router.navigate("/studio")}
          style={({ pressed }) => [styles.tile, styles.listRow, pressed && styles.pressed]}
        >
          <View style={styles.listText}>
            <Text style={styles.tileTitle}>Next.js prefetching</Text>
            <Text style={styles.label}>15s · v2 · waiting for approval</Text>
          </View>
          <Text style={[styles.tag, styles.tagWarn]}>Draft</Text>
        </Pressable>
      </ScrollView>

      <NewVoiceOverButton />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    paddingHorizontal: 16,
    paddingTop: 16,
    // Room for the floating "+" so the last card isn't hidden behind it
    paddingBottom: 110,
    gap: 10,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    paddingHorizontal: 4,
    marginBottom: 8,
  },
  headerText: {
    gap: 4,
  },
  date: {
    fontSize: 14,
    color: colors.muted,
  },
  greeting: {
    fontSize: 30,
    fontWeight: "800",
    letterSpacing: -0.6,
    lineHeight: 34,
    color: colors.text,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.accent,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    fontSize: 17,
    fontWeight: "800",
    color: colors.onButton,
  },
  heroTile: {
    minHeight: 140,
    padding: 16,
    borderRadius: radius.tile,
    backgroundColor: colors.button,
    overflow: "hidden",
    gap: 4,
  },
  heroIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 6,
  },
  heroTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: colors.onButton,
  },
  heroSubtitle: {
    fontSize: 14,
    color: "rgba(255, 255, 255, 0.9)",
  },
  heroWave: {
    position: "absolute",
    right: 14,
    bottom: 14,
  },
  row: {
    flexDirection: "row",
    gap: 10,
  },
  tile: {
    padding: 14,
    borderRadius: radius.tile,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.line,
    gap: 6,
  },
  half: {
    flex: 1,
  },
  label: {
    fontSize: 13,
    color: colors.muted,
  },
  tileTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: colors.text,
  },
  bigNumber: {
    fontSize: 32,
    fontWeight: "800",
    letterSpacing: -0.6,
    color: colors.text,
  },
  bigNumberUnit: {
    fontSize: 15,
    fontWeight: "600",
    color: colors.muted,
  },
  progressTrack: {
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.line,
    overflow: "hidden",
    marginTop: 2,
  },
  progressFill: {
    height: "100%",
    backgroundColor: colors.accent,
  },
  listRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  playButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.button,
    alignItems: "center",
    justifyContent: "center",
  },
  listText: {
    flex: 1,
    gap: 2,
  },
  tag: {
    fontSize: 12,
    fontWeight: "700",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.tag,
    overflow: "hidden",
  },
  tagOk: {
    color: colors.ok,
    backgroundColor: colors.okSoft,
  },
  tagWarn: {
    color: colors.warn,
    backgroundColor: colors.warnSoft,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "baseline",
    paddingHorizontal: 4,
    marginTop: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: colors.text,
  },
  pressed: {
    opacity: 0.85,
  },
});

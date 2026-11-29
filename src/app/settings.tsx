import { useClerk, useUser } from "@clerk/expo";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import Constants from "expo-constants";
import * as ImagePicker from "expo-image-picker";
import { router } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useState } from "react";
import {
  ActionSheetIOS,
  ActivityIndicator,
  Alert,
  Linking,
  Platform,
  Pressable,
  ScrollView,
  Switch,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Avatar } from "@/components/avatar";
import { PlanCard } from "@/components/plan-card";
import { SettingsGroup, SettingsRow } from "@/components/settings-row";
import colors from "@/constants/colors";
import { useMonthStatsQuery } from "@/hooks/queries/use-generations-query";
import { useSubscriptionQuery } from "@/hooks/queries/use-subscription-query";
import { useCostThisMonthQuery, useUsageQuery } from "@/hooks/queries/use-usage-query";
import { useVoicesQuery } from "@/hooks/queries/use-voices-query";
import { useBiometrics } from "@/hooks/use-biometrics";
import { usePlan } from "@/hooks/use-plan";
import { useUpgrade } from "@/hooks/use-upgrade";
import { useSupabase } from "@/hooks/use-supabase";
import { isCanceled } from "@/lib/biometrics";
import { messageFor } from "@/lib/errors";
import { askForNotifications, notificationsEnabled } from "@/lib/notifications";

// Voice defaults, appearance and notifications are mock UI for now.
const SUPPORT_EMAIL = "support@example.com";

// 45 → "45s", 1080 → "18m"
function formatAudio(seconds: number) {
  return seconds < 60 ? `${Math.round(seconds)}s` : `${Math.round(seconds / 60)}m`;
}

export default function Settings() {
  const insets = useSafeAreaInsets();
  const { user } = useUser();
  const { signOut } = useClerk();
  const { pro } = usePlan();
  const upgrade = useUpgrade();
  const biometrics = useBiometrics();
  const supabase = useSupabase();
  const queryClient = useQueryClient();
  const usage = useUsageQuery();
  const month = useMonthStatsQuery();
  const voices = useVoicesQuery();
  // Pro only: when it renews and what this month's AI calls cost
  const { data: subscription } = useSubscriptionQuery({ enabled: pro });
  const cost = useCostThisMonthQuery({ enabled: pro });
  const [planBusy, setPlanBusy] = useState(false);
  // Read again whenever the app comes back to the front, e.g. after the phone's Settings app
  const notifications = useQuery({ queryKey: ["notifications"], queryFn: notificationsEnabled });
  const [photoBusy, setPhotoBusy] = useState(false);
  const [biometricsBusy, setBiometricsBusy] = useState(false);

  const email = user?.primaryEmailAddress?.emailAddress ?? "";
  const fullName = user?.fullName || email.split("@")[0];

  const savePhoto = async (change: () => Promise<unknown>) => {
    setPhotoBusy(true);
    try {
      await change();
      // Pull the new imageUrl so every avatar in the app updates
      await user?.reload();
    } catch (error) {
      Alert.alert("Couldn't update your photo", messageFor(error));
    }
    setPhotoBusy(false);
  };

  const pickPhoto = async (source: "library" | "camera") => {
    if (source === "camera") {
      const { granted } = await ImagePicker.requestCameraPermissionsAsync();
      if (!granted) {
        Alert.alert("Camera access is off", "Turn it on for Timbr in your phone's settings.");
        return;
      }
    }
    const options: ImagePicker.ImagePickerOptions = {
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
      base64: true,
    };
    const result =
      source === "camera"
        ? await ImagePicker.launchCameraAsync(options)
        : await ImagePicker.launchImageLibraryAsync(options);
    const base64 = result.assets?.[0]?.base64;
    if (result.canceled || !base64 || !user) return;
    // Clerk takes the image as a base64 data URI; the picker always returns JPEG data
    await savePhoto(() => user.setProfileImage({ file: `data:image/jpeg;base64,${base64}` }));
  };

  const removePhoto = () => savePhoto(() => user!.setProfileImage({ file: null }));

  const changePhoto = () => {
    const hasImage = user?.hasImage ?? false;
    if (Platform.OS === "ios") {
      const options = ["Choose from library", "Take photo", ...(hasImage ? ["Remove photo"] : []), "Cancel"];
      ActionSheetIOS.showActionSheetWithOptions(
        { options, cancelButtonIndex: options.length - 1, destructiveButtonIndex: hasImage ? 2 : undefined },
        (index) => {
          if (index === 0) pickPhoto("library");
          if (index === 1) pickPhoto("camera");
          if (hasImage && index === 2) removePhoto();
        },
      );
    } else {
      // Android alerts hold at most 3 buttons; tapping outside cancels
      Alert.alert(
        "Profile photo",
        undefined,
        [
          { text: "Library", onPress: () => pickPhoto("library") },
          { text: "Camera", onPress: () => pickPhoto("camera") },
          ...(hasImage ? [{ text: "Remove", style: "destructive" as const, onPress: removePhoto }] : []),
        ],
        { cancelable: true },
      );
    }
  };

  const toggleBiometrics = async (on: boolean) => {
    setBiometricsBusy(true);
    try {
      if (on) await biometrics.turnOn();
      else await biometrics.turnOff();
    } catch (error) {
      if (!isCanceled(error)) Alert.alert(`Couldn't turn ${on ? "on" : "off"} ${biometrics.label}`, messageFor(error));
      await biometrics.refresh();
    }
    setBiometricsBusy(false);
  };

  const deleteAccount = async () => {
    try {
      // Revoke this phone's credential while the session still exists
      if (biometrics.status.state === "on") await biometrics.turnOff().catch(() => {});
      // Remove their data first; every other table cascades from the users row
      const { error } = await supabase.from("users").delete().eq("clerk_id", user!.id);
      if (error) throw error;
      // Ending the session sends the root layout back to sign-in
      await user?.delete();
      queryClient.clear();
    } catch (error) {
      Alert.alert("Couldn't delete your account", messageFor(error));
    }
  };

  const confirmDelete = () =>
    Alert.alert("Delete your account?", "Your account and everything in it will be removed. This can't be undone.", [
      { text: "Cancel", style: "cancel" },
      { text: "Delete", style: "destructive", onPress: deleteAccount },
    ]);

  const logOut = async () => {
    await signOut();
    // Drop the cached data so the next account to sign in on this phone starts clean
    queryClient.clear();
  };

  const confirmSignOut = () =>
    Alert.alert("Sign out?", email, [
      { text: "Cancel", style: "cancel" },
      // Biometric sign-in stays on, so next time it's one tap
      { text: "Sign out", style: "destructive", onPress: logOut },
    ]);

  const { status } = biometrics;
  const nextPayment = subscription?.nextPayment;
  const proDetails = [
    nextPayment &&
      `Renews ${nextPayment.date.toLocaleDateString("en-GB", { day: "numeric", month: "short" })} · ${nextPayment.amount.currencySymbol}${nextPayment.amount.amountFormatted}/mo`,
    cost.data !== undefined && `AI cost this month $${cost.data.toFixed(2)}`,
  ].filter((line): line is string => !!line);

  const stats = [
    { value: month.data ? String(month.data.voiceOvers) : "–", label: "voice-overs" },
    { value: month.data ? formatAudio(month.data.seconds) : "–", label: "of audio" },
    { value: voices.data ? String(voices.data.length) : "–", label: voices.data?.length === 1 ? "clone" : "clones" },
  ];

  // Upgrade and Manage both open Clerk's pricing page in a browser sheet
  // Off: ask (only possible once); after a "no", or to turn them off, the phone's Settings app decides
  const toggleNotifications = async () => {
    const enabled = !notifications.data && (await askForNotifications());
    if (!enabled) Linking.openSettings();
    notifications.refetch();
  };

  const openPlan = async () => {
    setPlanBusy(true);
    try {
      await upgrade({ manage: pro });
    } catch (error) {
      Alert.alert("Couldn't open the plans", messageFor(error));
    }
    setPlanBusy(false);
  };

  const emailSupport = async () => {
    const url = `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent("Timbr feedback")}`;
    try {
      await Linking.openURL(url);
    } catch {
      // Simulators and phones without a mail app can't open mailto links
      Alert.alert("No mail app found", `Email us at ${SUPPORT_EMAIL}`);
    }
  };

  return (
    <View className="flex-1 bg-background">
      <View
        className="flex-row items-center justify-between px-5 pb-2 pt-4"
        style={Platform.OS === "android" ? { paddingTop: insets.top + 12 } : undefined}
      >
        <Text className="text-[26px] font-extrabold tracking-[-0.3px] text-ink">Settings</Text>
        <Pressable accessibilityRole="button" onPress={() => router.back()} hitSlop={8}>
          <Text className="text-base font-bold text-accent">Done</Text>
        </Pressable>
      </View>

      <ScrollView contentContainerClassName="gap-6 px-4 pt-2" contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}>
        <View className="items-center gap-1">
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Change profile photo"
            onPress={changePhoto}
            disabled={photoBusy}
            className="mb-2 active:opacity-80"
          >
            <Avatar name={fullName} imageUrl={user?.hasImage ? user.imageUrl : null} size={88} />
            {photoBusy && (
              <View className="absolute inset-0 items-center justify-center rounded-full bg-black/40">
                <ActivityIndicator color={colors["on-button"]} />
              </View>
            )}
            <View className="absolute -bottom-0.5 -right-0.5 h-8 w-8 items-center justify-center rounded-full border-2 border-background bg-button">
              <SymbolView name={{ ios: "camera.fill", android: "photo_camera" }} size={14} tintColor={colors["on-button"]} />
            </View>
          </Pressable>
          <Text className="text-xl font-extrabold text-ink">{fullName}</Text>
          <Text className="text-sm text-muted">{email}</Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push("/edit-profile")}
            className="mt-2 rounded-button bg-accent-soft px-4 py-2 active:opacity-80"
          >
            <Text className="text-[15px] font-bold text-accent">Edit profile</Text>
          </Pressable>
        </View>

        {/* This month's stats in one card, split by thin dividers */}
        <View className="flex-row rounded-card border border-line bg-card py-3">
          {stats.map((stat, index) => (
            <View key={stat.label} className={`flex-1 items-center gap-0.5 ${index ? "border-l border-line" : ""}`}>
              <Text className="text-[22px] font-extrabold tracking-[-0.4px] text-ink">{stat.value}</Text>
              <Text className="text-[13px] text-muted">{stat.label}</Text>
            </View>
          ))}
        </View>

        <PlanCard pro={pro} usage={usage.data} details={proDetails} busy={planBusy} onAction={openPlan} />

        <SettingsGroup title="Security">
          <SettingsRow
            icon={{ ios: biometrics.label === "Touch ID" ? "touchid" : "faceid", android: "fingerprint" }}
            title={`Sign in with ${biometrics.label}`}
            caption={status.state === "unavailable" ? status.message : undefined}
            last
            right={
              status.state === "loading" || biometricsBusy ? (
                <ActivityIndicator />
              ) : (
                <Switch
                  value={status.state === "on"}
                  onValueChange={toggleBiometrics}
                  disabled={status.state === "unavailable"}
                  trackColor={{ true: colors.button }}
                  accessibilityLabel={`Sign in with ${biometrics.label}`}
                />
              )
            }
          />
        </SettingsGroup>

        <SettingsGroup title="App">
          <SettingsRow icon={{ ios: "moon.fill", android: "dark_mode" }} title="Appearance" value="Light" soon />
          <SettingsRow
            icon={{ ios: "bell.fill", android: "notifications" }}
            title="Notifications"
            caption="When a script or voice-over is ready"
            value={notifications.data === undefined ? "" : notifications.data ? "On" : "Off"}
            onPress={toggleNotifications}
            last
          />
        </SettingsGroup>

        <SettingsGroup title="Support">
          <SettingsRow
            icon={{ ios: "questionmark.circle.fill", android: "help" }}
            title="Help and feedback"
            value={SUPPORT_EMAIL}
            onPress={emailSupport}
            last
          />
        </SettingsGroup>

        <SettingsGroup>
          <Pressable
            accessibilityRole="button"
            onPress={confirmSignOut}
            className="min-h-[52px] justify-center border-b border-line px-3.5 active:bg-card-muted"
          >
            <Text className="text-base font-semibold text-accent">Sign out</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            onPress={confirmDelete}
            className="min-h-[52px] justify-center px-3.5 active:bg-card-muted"
          >
            <Text className="text-base font-semibold text-danger">Delete account</Text>
          </Pressable>
        </SettingsGroup>

        <Text className="text-center text-[13px] text-muted">Timbr {Constants.expoConfig?.version}</Text>
      </ScrollView>
    </View>
  );
}

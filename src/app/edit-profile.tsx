import { useUser } from "@clerk/expo";
import { router } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, Pressable, Text, TextInput, View } from "react-native";

import colors from "@/constants/colors";
import { messageFor } from "@/lib/errors";

const field = "flex-1 gap-1 rounded-button border border-line bg-card px-3.5 py-2.5";
const label = "text-[13px] text-muted";
const input = "min-h-6 p-0 text-base tracking-normal text-ink";

// Sheet over Settings for changing the name Clerk stores for this user
export default function EditProfile() {
  const { user } = useUser();
  const [firstName, setFirstName] = useState(user?.firstName ?? "");
  const [lastName, setLastName] = useState(user?.lastName ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const save = async () => {
    if (!firstName.trim() || !lastName.trim()) {
      setError("Enter your first and last name.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await user?.update({ firstName: firstName.trim(), lastName: lastName.trim() });
      router.back();
    } catch (updateError) {
      setError(messageFor(updateError) ?? null);
      setBusy(false);
    }
  };

  return (
    <View className="gap-4 bg-background px-5 pb-8 pt-6">
      <Text className="text-xl font-extrabold text-ink">Edit profile</Text>

      <View className="flex-row gap-2.5">
        <View className={field}>
          <Text className={label}>First name</Text>
          <TextInput
            value={firstName}
            onChangeText={setFirstName}
            autoCapitalize="words"
            autoComplete="given-name"
            textContentType="givenName"
            returnKeyType="next"
            className={input}
          />
        </View>
        <View className={field}>
          <Text className={label}>Last name</Text>
          <TextInput
            value={lastName}
            onChangeText={setLastName}
            autoCapitalize="words"
            autoComplete="family-name"
            textContentType="familyName"
            returnKeyType="done"
            onSubmitEditing={save}
            className={input}
          />
        </View>
      </View>

      <View className="gap-1 rounded-button border border-line bg-card-muted px-3.5 py-2.5">
        <Text className={label}>Email</Text>
        <Text className="text-base text-muted">{user?.primaryEmailAddress?.emailAddress}</Text>
      </View>

      {error && <Text className="text-sm text-danger">{error}</Text>}

      <Pressable
        accessibilityRole="button"
        disabled={busy}
        onPress={save}
        className="h-[52px] items-center justify-center rounded-button bg-button active:opacity-80"
      >
        {busy ? (
          <ActivityIndicator color={colors["on-button"]} />
        ) : (
          <Text className="text-base font-bold text-on-button">Save</Text>
        )}
      </Pressable>
    </View>
  );
}

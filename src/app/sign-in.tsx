import { isClerkAPIResponseError, useSignIn, useSignUp } from "@clerk/expo";
import { useBiometricCredentials } from "@clerk/expo/biometrics";
import { router } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useEffect, useState } from "react";
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, Text, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Avatar } from "@/components/avatar";
import { CodeInput } from "@/components/code-input";
import { Wordmark } from "@/components/wordmark";
import colors from "@/constants/colors";
import { getBiometricUser, getBiometryLabel, isCanceled, type BiometricUser } from "@/lib/biometrics";
import { messageFor } from "@/lib/errors";

const field = "gap-1 rounded-button border border-line bg-card px-3.5 py-2.5";
const label = "text-[13px] text-muted";
const input = "min-h-6 p-0 text-base tracking-normal text-ink";

// One screen for both sign in and sign up: try to sign in with the email,
// and if there's no account yet, ask for a name and sign up instead. Either way Clerk emails a 6-digit code.
// If biometric sign-in is on for this phone, it opens on a "Welcome back" step instead.
type Step = "biometric" | "email" | "name" | "code";
type Mode = "signIn" | "signUp";

function isMissingAccount(error: unknown) {
  return isClerkAPIResponseError(error) && error.errors[0]?.code === "form_identifier_not_found";
}

export default function SignIn() {
  const insets = useSafeAreaInsets();
  const { signIn } = useSignIn();
  const { signUp } = useSignUp();
  const { getAvailability, signIn: biometricSignIn } = useBiometricCredentials();

  const [email, setEmail] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [code, setCode] = useState("");
  const [step, setStep] = useState<Step>("email");
  const [mode, setMode] = useState<Mode>("signIn");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [biometricUser, setBiometricUser] = useState<BiometricUser | null>(null);
  const [biometryLabel, setBiometryLabel] = useState("Face ID");

  useEffect(() => {
    const checkBiometrics = async () => {
      try {
        const { isAvailable } = await getAvailability();
        if (!isAvailable) return;
        setBiometryLabel(await getBiometryLabel());
        setBiometricUser(await getBiometricUser());
        setStep("biometric");
      } catch {
        // Expo Go has no biometrics module, so it stays on the email step
      }
    };
    checkBiometrics();
  }, [getAvailability]);

  const finishOptions = {
    // Stack.Protected in the root layout swaps to the tabs once the session is active
    navigate: () => router.replace("/"),
  };

  const sendCode = async () => {
    const emailAddress = email.trim();
    if (!emailAddress) return;
    setBusy(true);
    setError(null);

    const { error: signInError } = await signIn.emailCode.sendCode({ emailAddress });
    if (!signInError) {
      setMode("signIn");
      setStep("code");
    } else if (isMissingAccount(signInError)) {
      // New email: ask for their name before creating the account
      setMode("signUp");
      setStep("name");
    } else {
      setError(messageFor(signInError));
    }
    setBusy(false);
  };

  const createAccount = async () => {
    if (!firstName.trim() || !lastName.trim()) {
      setError("Enter your first and last name.");
      return;
    }
    setBusy(true);
    setError(null);

    // Needs "First and last name" turned on in the Clerk dashboard (User & authentication)
    const { error: createError } = await signUp.create({
      emailAddress: email.trim(),
      firstName: firstName.trim(),
      lastName: lastName.trim(),
    });
    const { error: sendError } = createError ? { error: createError } : await signUp.verifications.sendEmailCode();
    if (sendError) setError(messageFor(sendError));
    else setStep("code");
    setBusy(false);
  };

  // Takes the code as an argument because CodeInput calls this before the `code` state has updated
  const verify = async (value = code) => {
    if (value.length < 6 || busy) return;
    setBusy(true);
    setError(null);

    if (mode === "signIn") {
      const { error: verifyError } = await signIn.emailCode.verifyCode({ code: value });
      if (verifyError) setError(messageFor(verifyError));
      else if (signIn.status === "complete") await signIn.finalize(finishOptions);
      else setError("This account needs another sign-in step we don't support yet.");
    } else {
      const { error: verifyError } = await signUp.verifications.verifyEmailCode({ code: value });
      if (verifyError) setError(messageFor(verifyError));
      else if (signUp.status === "complete") await signUp.finalize(finishOptions);
      else setError("Sign-up needs more details. Check the required fields in the Clerk dashboard.");
    }
    setBusy(false);
  };

  const signInWithBiometrics = async () => {
    setBusy(true);
    setError(null);
    try {
      const result = await biometricSignIn({ reason: "Sign in to Timbr" });
      if (result.status === "complete" && result.createdSessionId) {
        // Stack.Protected in the root layout swaps to the tabs once the session is active
        await result.setActive({ session: result.createdSessionId });
      } else {
        setError("This account needs another sign-in step. Use your email instead.");
      }
    } catch (biometricError) {
      if (!isCanceled(biometricError)) setError(messageFor(biometricError) ?? null);
    }
    setBusy(false);
  };

  const startOver = () => {
    setStep("email");
    setMode("signIn");
    setCode("");
    setError(null);
  };

  const submit = { biometric: signInWithBiometrics, email: sendCode, name: createAccount, code: () => verify() }[step];

  if (step === "biometric") {
    const name = biometricUser?.firstName || biometricUser?.email.split("@")[0];
    return (
      <View
        className="flex-1 items-center justify-center gap-[18px] bg-background px-7"
        style={{ paddingTop: insets.top, paddingBottom: insets.bottom + 16 }}
      >
        <Avatar name={name ?? "T"} imageUrl={biometricUser?.imageUrl} size={92} />
        <View className="items-center gap-1.5">
          <Text className="text-center text-[32px] font-extrabold leading-[36px] tracking-[-0.6px] text-ink">
            Welcome back{name ? `,\n${name}` : ""}
          </Text>
          {biometricUser?.email && <Text className="text-sm text-muted">{biometricUser.email}</Text>}
        </View>
        <SymbolView
          name={{ ios: biometryLabel === "Touch ID" ? "touchid" : "faceid", android: "fingerprint" }}
          size={84}
          tintColor={colors.accent}
          style={{ marginVertical: 8 }}
        />
        {error && <Text className="text-center text-sm text-danger">{error}</Text>}
        <Pressable
          accessibilityRole="button"
          disabled={busy}
          onPress={signInWithBiometrics}
          className="h-[52px] self-stretch items-center justify-center rounded-button bg-button active:opacity-80"
        >
          {busy ? (
            <ActivityIndicator color={colors["on-button"]} />
          ) : (
            <Text className="text-base font-bold text-on-button">Sign in with {biometryLabel}</Text>
          )}
        </Pressable>
        <Pressable accessibilityRole="button" onPress={startOver} hitSlop={8}>
          <Text className="text-[15px] font-bold text-accent">Use email instead</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView className="flex-1 bg-background" behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <View
        className="flex-1 justify-center gap-4 px-7"
        style={{ paddingTop: insets.top, paddingBottom: insets.bottom + 16 }}
      >
        <View className="mb-2 gap-3">
          <Wordmark height={35} color={colors.ink} />
          <Text className="text-[17px] text-muted">Your ideas, voiced in minutes.</Text>
        </View>

        {step === "email" && (
          <View className={field}>
            <Text className={label}>Email</Text>
            <TextInput
              value={email}
              onChangeText={setEmail}
              placeholder="you@example.com"
              placeholderTextColor={colors.muted}
              autoCapitalize="none"
              autoComplete="email"
              keyboardType="email-address"
              textContentType="emailAddress"
              returnKeyType="go"
              onSubmitEditing={sendCode}
              className={input}
            />
          </View>
        )}

        {step === "name" && (
          <>
            <View>
              <Text className="mb-0.5 text-xl font-bold text-ink">Create your account</Text>
              <Text className={label}>{email.trim()}</Text>
            </View>
            <View className="flex-row gap-2.5">
              <View className={`${field} flex-1`}>
                <Text className={label}>First name</Text>
                <TextInput
                  value={firstName}
                  onChangeText={setFirstName}
                  autoCapitalize="words"
                  autoComplete="given-name"
                  textContentType="givenName"
                  autoFocus
                  returnKeyType="next"
                  className={input}
                />
              </View>
              <View className={`${field} flex-1`}>
                <Text className={label}>Last name</Text>
                <TextInput
                  value={lastName}
                  onChangeText={setLastName}
                  autoCapitalize="words"
                  autoComplete="family-name"
                  textContentType="familyName"
                  returnKeyType="go"
                  onSubmitEditing={createAccount}
                  className={input}
                />
              </View>
            </View>
          </>
        )}

        {step === "code" && (
          <View className="gap-2.5">
            <Text className={label}>Code sent to {email.trim()}</Text>
            {/* Verifies on its own once all 6 digits are in */}
            <CodeInput value={code} onChangeText={setCode} onComplete={verify} />
          </View>
        )}

        {error && <Text className="text-sm text-danger">{error}</Text>}

        <Pressable
          accessibilityRole="button"
          disabled={busy}
          onPress={submit}
          className={`h-[52px] items-center justify-center rounded-button bg-button active:opacity-80 ${busy ? "opacity-80" : ""}`}
        >
          {busy ? (
            <ActivityIndicator color={colors["on-button"]} />
          ) : (
            <Text className="text-base font-bold text-on-button">{step === "code" ? "Verify" : "Continue"}</Text>
          )}
        </Pressable>

        {step === "email" ? (
          <Text className="text-center text-[13px] text-muted">We&apos;ll email you a 6-digit code</Text>
        ) : (
          <Pressable accessibilityRole="button" onPress={startOver} hitSlop={8}>
            <Text className="text-center text-[15px] font-bold text-accent">Use a different email</Text>
          </Pressable>
        )}
      </View>
    </KeyboardAvoidingView>
  );
}

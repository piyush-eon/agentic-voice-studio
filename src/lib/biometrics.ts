import * as ExpoBiometrics from "@clerk/expo-biometrics";
import { isBiometricCredentialError, type BiometricCredentialUnavailableReason } from "@clerk/expo/biometrics";
import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";

// The person who turned on biometrics on this phone, so the sign-in screen can say "Welcome back, Piyush".
// Clerk keeps the actual credential; this is only for display.
export type BiometricUser = { firstName: string; email: string; imageUrl: string | null };

const USER_KEY = "timbr.biometric-user";
const askedKey = (userId: string) => `timbr.biometrics-asked.${userId}`;

export async function getBiometricUser(): Promise<BiometricUser | null> {
  const saved = await SecureStore.getItemAsync(USER_KEY);
  return saved ? (JSON.parse(saved) as BiometricUser) : null;
}

export const saveBiometricUser = (user: BiometricUser) => SecureStore.setItemAsync(USER_KEY, JSON.stringify(user));
export const clearBiometricUser = () => SecureStore.deleteItemAsync(USER_KEY);

// "Turn on Face ID?" is only offered once per account on this phone
export const wasAskedToEnable = async (userId: string) => (await SecureStore.getItemAsync(askedKey(userId))) === "yes";
export const markAskedToEnable = (userId: string) => SecureStore.setItemAsync(askedKey(userId), "yes");

// "Face ID", "Touch ID" or "fingerprint", depending on the phone. Android can't tell which sensor it has.
export async function getBiometryLabel(): Promise<string> {
  const fallback = Platform.OS === "ios" ? "Face ID" : "fingerprint";
  try {
    const { biometryType } = await ExpoBiometrics.getAvailability();
    if (biometryType === "faceID") return "Face ID";
    if (biometryType === "touchID") return "Touch ID";
    if (biometryType === "opticID") return "Optic ID";
    return fallback;
  } catch {
    // Expo Go doesn't include the native module
    return fallback;
  }
}

// Reasons the user can fix by turning biometrics on. Anything else means it can't be used here.
const CAN_ENROLL: BiometricCredentialUnavailableReason[] = [
  "no_local_credential",
  "local_key_missing",
  "server_credential_missing",
  "server_credential_revoked",
];

export const canEnroll = (reason: BiometricCredentialUnavailableReason | null) =>
  reason !== null && CAN_ENROLL.includes(reason);

export function unavailableMessage(reason: BiometricCredentialUnavailableReason | null, label: string) {
  switch (reason) {
    case "native_api_disabled":
    case "feature_disabled":
      return "Turn on mobile biometrics in the Clerk dashboard";
    case "biometric_authentication_unavailable":
      return `Set up ${label} in your phone's settings first`;
    case "unsupported_platform":
      return "Not supported on this device";
    default:
      return "Needs a development build";
  }
}

// Cancelling the Face ID prompt isn't an error worth showing
export const isCanceled = (error: unknown) =>
  isBiometricCredentialError(error) && error.code === "biometric_authentication_canceled";

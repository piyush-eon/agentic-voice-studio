import { useUser } from "@clerk/expo";
import { useBiometricCredentials, type UseBiometricCredentialsReturn } from "@clerk/expo/biometrics";
import { useEffect, useState } from "react";

import {
  canEnroll,
  clearBiometricUser,
  getBiometryLabel,
  saveBiometricUser,
  unavailableMessage,
} from "@/lib/biometrics";

type Status =
  | { state: "loading" }
  | { state: "on" }
  | { state: "off" }
  | { state: "unavailable"; message: string };

async function checkStatus(getAvailability: UseBiometricCredentialsReturn["getAvailability"]) {
  const label = await getBiometryLabel();
  try {
    // While signed in this also checks that Clerk still has the credential
    const { isAvailable, unavailableReason } = await getAvailability();
    const status: Status = isAvailable
      ? { state: "on" }
      : canEnroll(unavailableReason)
        ? { state: "off" }
        : { state: "unavailable", message: unavailableMessage(unavailableReason, label) };
    return { label, status };
  } catch {
    return { label, status: { state: "unavailable", message: unavailableMessage(null, label) } as Status };
  }
}

// Biometric sign-in for the signed-in user on this phone: whether it's on, and turning it on or off.
// In Expo Go every call throws, which shows up as "Needs a development build".
export function useBiometrics() {
  const { user } = useUser();
  const { getAvailability, enroll, revokeCurrentDeviceCredential } = useBiometricCredentials();
  const [label, setLabel] = useState("Face ID");
  const [status, setStatus] = useState<Status>({ state: "loading" });

  useEffect(() => {
    let active = true;
    checkStatus(getAvailability).then((next) => {
      if (!active) return;
      setLabel(next.label);
      setStatus(next.status);
    });
    return () => {
      active = false;
    };
  }, [getAvailability]);

  const refresh = async () => {
    const next = await checkStatus(getAvailability);
    setLabel(next.label);
    setStatus(next.status);
  };

  // Shows the Face ID prompt, then registers this phone with Clerk. Throws if the user cancels.
  const turnOn = async () => {
    await enroll({ reason: `Turn on ${label} for Timbr` });
    if (user) {
      await saveBiometricUser({
        firstName: user.firstName ?? "",
        email: user.primaryEmailAddress?.emailAddress ?? "",
        imageUrl: user.hasImage ? user.imageUrl : null,
      });
    }
    setStatus({ state: "on" });
  };

  // Revokes the credential in Clerk too, not just the key on the phone. Needs an active session.
  const turnOff = async () => {
    await revokeCurrentDeviceCredential();
    await clearBiometricUser();
    setStatus({ state: "off" });
  };

  return { label, status, turnOn, turnOff, refresh };
}

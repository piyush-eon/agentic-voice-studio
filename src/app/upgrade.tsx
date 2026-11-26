import { Redirect } from "expo-router";

// Expo Router needs a native file next to upgrade.web.tsx. On the phone, upgrading opens the web page
// in a browser sheet from Settings instead, so this route just goes back there.
export default function Upgrade() {
  return <Redirect href="/settings" />;
}

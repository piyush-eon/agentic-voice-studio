// Library voices: Fish Audio's official AI-designed voices ("safe to use", not cloned from a real person).
// `id` is the code in fish.audio/m/<id>, sent to OpenRouter as `voice`. Free plans get the first three.
// Avatars are portrait photos from Pravatar (pravatar.cc, 600px), bundled in assets/voices.
export type LibraryVoice = {
  id: string;
  name: string;
  gender: "Male" | "Female";
  style: string;
  color: string;
  free: boolean;
  photo: number;
};

export const LIBRARY_VOICES: LibraryVoice[] = [
  { id: "bf322df2096a46f18c579d0baa36f41d", name: "Adrian", gender: "Male", style: "Steady narrator", color: "#2350c8", free: true, photo: require("@/assets/voices/adrian.jpg") },
  { id: "9a9cf47702da476aa4629e2506d4a857", name: "Hannah", gender: "Female", style: "Conversational", color: "#1f7a68", free: true, photo: require("@/assets/voices/hannah.jpg") },
  { id: "79d0bd3e4e5444b18f7b6d89b5927bf1", name: "Jordan", gender: "Male", style: "Energetic host", color: "#b4562b", free: true, photo: require("@/assets/voices/jordan.jpg") },
  { id: "933563129e564b19a115bedd57b7406a", name: "Sarah", gender: "Female", style: "Engaged speaker", color: "#6b4fa8", free: false, photo: require("@/assets/voices/sarah.jpg") },
  { id: "536d3a5e000945adb7038665781a4aca", name: "Ethan", gender: "Male", style: "Curious explainer", color: "#7a3b52", free: false, photo: require("@/assets/voices/ethan.jpg") },
  { id: "e3cd384158934cc9a01029cd7d278634", name: "Laura", gender: "Female", style: "Confident narrator", color: "#2f7d9a", free: false, photo: require("@/assets/voices/laura.jpg") },
  { id: "b347db033a6549378b48d00acb0d06cd", name: "Selene", gender: "Female", style: "Calm and soft", color: "#8a6a1f", free: false, photo: require("@/assets/voices/selene.jpg") },
];

export const DEFAULT_VOICE = LIBRARY_VOICES[0];

export function findLibraryVoice(id: string | null | undefined) {
  return LIBRARY_VOICES.find((voice) => voice.id === id);
}

// The line each voice reads for its preview, with a delivery tag so you hear the emotion too
export const PREVIEW_LINE = "[excited] Hey, I'm one of the voices in Timbr. Write the script, and I'll bring it to life.";

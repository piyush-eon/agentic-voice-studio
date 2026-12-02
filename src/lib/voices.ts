// Library voices: Fish Audio's official AI-designed voices ("safe to use", not cloned from a real person).
// `id` is the code in fish.audio/m/<id>, sent to OpenRouter as `voice`. Free plans get the first three.
// Avatars are portrait photos from Pravatar (pravatar.cc, 600px), bundled in assets/voices.
// Each voice speaks English in one accent, picked by voice rather than changed per request. The first seven
// have no accent in Fish's data and sound American; Pro adds a man and a woman for every other accent.
// Fish's generic "natural, professional <X> English voice" ones don't carry the accent, so each pick has a
// description that asks for it. The Nigerian and Singaporean ones are community voice-design voices
// (AI-designed, not cloned), since Fish Official has only the generic kind for them.
export const ACCENTS = ["American", "British", "Indian", "Australian", "Irish", "Scottish", "Nigerian", "Singaporean"] as const;
export type Accent = (typeof ACCENTS)[number];

export type LibraryVoice = {
  id: string;
  name: string;
  gender: "Male" | "Female";
  accent: Accent;
  style: string;
  color: string;
  free: boolean;
  photo: number;
};

export const LIBRARY_VOICES: LibraryVoice[] = [
  { id: "bf322df2096a46f18c579d0baa36f41d", name: "Adrian", gender: "Male", accent: "American", style: "Steady narrator", color: "#2350c8", free: true, photo: require("@/assets/voices/adrian.jpg") },
  { id: "9a9cf47702da476aa4629e2506d4a857", name: "Hannah", gender: "Female", accent: "American", style: "Conversational", color: "#1f7a68", free: true, photo: require("@/assets/voices/hannah.jpg") },
  { id: "79d0bd3e4e5444b18f7b6d89b5927bf1", name: "Jordan", gender: "Male", accent: "American", style: "Energetic host", color: "#b4562b", free: true, photo: require("@/assets/voices/jordan.jpg") },
  { id: "933563129e564b19a115bedd57b7406a", name: "Sarah", gender: "Female", accent: "American", style: "Engaged speaker", color: "#6b4fa8", free: false, photo: require("@/assets/voices/sarah.jpg") },
  { id: "536d3a5e000945adb7038665781a4aca", name: "Ethan", gender: "Male", accent: "American", style: "Curious explainer", color: "#7a3b52", free: false, photo: require("@/assets/voices/ethan.jpg") },
  { id: "e3cd384158934cc9a01029cd7d278634", name: "Laura", gender: "Female", accent: "American", style: "Confident narrator", color: "#2f7d9a", free: false, photo: require("@/assets/voices/laura.jpg") },
  { id: "b347db033a6549378b48d00acb0d06cd", name: "Selene", gender: "Female", accent: "American", style: "Calm and soft", color: "#8a6a1f", free: false, photo: require("@/assets/voices/selene.jpg") },
  { id: "08b4100b4c3747fe84ed8b57d26a95ba", name: "James", gender: "Male", accent: "British", style: "Friendly and clear", color: "#35589a", free: false, photo: require("@/assets/voices/james.jpg") },
  { id: "0efe38923c0b445ab09382e851ae1e30", name: "Sophia", gender: "Female", accent: "British", style: "Polished professional", color: "#8c3f63", free: false, photo: require("@/assets/voices/sophia.jpg") },
  { id: "ddc67d23e7574208a955824103e9805a", name: "Gautam", gender: "Male", accent: "Indian", style: "Bright and energetic", color: "#a0522d", free: false, photo: require("@/assets/voices/gautam.jpg") },
  { id: "026218fe0c054374838d934016f34082", name: "Nandini", gender: "Female", accent: "Indian", style: "Warm and friendly", color: "#b03a48", free: false, photo: require("@/assets/voices/nandini.jpg") },
  { id: "285d1f0973d84678a85be205cbb55033", name: "Riley", gender: "Male", accent: "Australian", style: "Warm and relaxed", color: "#2e7d4f", free: false, photo: require("@/assets/voices/riley.jpg") },
  { id: "b121b91872f54f04ba9f6da08b8b6253", name: "Chloe", gender: "Female", accent: "Australian", style: "Bright and brisk", color: "#c06c2b", free: false, photo: require("@/assets/voices/chloe.jpg") },
  { id: "2091911675124249a73d321664ef94a7", name: "Eoin", gender: "Male", accent: "Irish", style: "Witty storyteller", color: "#4f6b2a", free: false, photo: require("@/assets/voices/eoin.jpg") },
  { id: "b47bb94bf3ce42b2a7643c31af62c553", name: "Eimear", gender: "Female", accent: "Irish", style: "Clear and caring", color: "#2a7a7a", free: false, photo: require("@/assets/voices/eimear.jpg") },
  { id: "8fc159b6d6e7417d85d49033be1e81a4", name: "Gordon", gender: "Male", accent: "Scottish", style: "Smooth and relaxed", color: "#5a4a8a", free: false, photo: require("@/assets/voices/gordon.jpg") },
  { id: "4aedc6f5657240e6b3986568f0788f2e", name: "Eilidh", gender: "Female", accent: "Scottish", style: "Gentle and bright", color: "#3f6fb0", free: false, photo: require("@/assets/voices/eilidh.jpg") },
  { id: "863c7885c2ce47d99f7a035abc8334e6", name: "Chidi", gender: "Male", accent: "Nigerian", style: "Deep and powerful", color: "#2c5f4a", free: false, photo: require("@/assets/voices/chidi.jpg") },
  { id: "e9ec56bb79ce4639915b34149561f24e", name: "Amara", gender: "Female", accent: "Nigerian", style: "Lively and expressive", color: "#7d4a1f", free: false, photo: require("@/assets/voices/amara.jpg") },
  { id: "7208c751b5a14418a40b1f43ba9de60c", name: "Wei Jie", gender: "Male", accent: "Singaporean", style: "Warm and relaxed", color: "#40608a", free: false, photo: require("@/assets/voices/weijie.jpg") },
  { id: "6bc45c111cde4b4aad808b1f002f56ae", name: "Xin Yi", gender: "Female", accent: "Singaporean", style: "Crisp and warm", color: "#a8456e", free: false, photo: require("@/assets/voices/xinyi.jpg") },
];

export const DEFAULT_VOICE = LIBRARY_VOICES[0];

export function findLibraryVoice(id: string | null | undefined) {
  return LIBRARY_VOICES.find((voice) => voice.id === id);
}

// The line each voice reads for its preview, with a delivery tag so you hear the emotion too
export const PREVIEW_LINE = "[excited] Hey, I'm one of the voices in Timbr. Write the script, and I'll bring it to life.";

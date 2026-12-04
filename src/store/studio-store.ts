import { router } from "expo-router";
import { create } from "zustand";

import { DEFAULT_VOICE, findLibraryVoice, LIBRARY_VOICES } from "@/lib/voices";

export const SPEEDS = [0.9, 1, 1.1, 1.25];

type StudioState = {
  // The project open in the Studio tab; kept here so switching tabs doesn't close a draft
  projectId: string | null;
  // Set when a project is opened from another screen, so the Studio shows it on arrival even if it's
  // approved or recorded. Cleared the first time the Studio tab comes into view.
  justOpened: boolean;
  // The voice that records: a library voice key or a cloned voice's id
  voice: string;
  // The clone and the library voice picked last. The Voices tab keeps both selected; `voice` is
  // whichever of them was picked last.
  clone: string | null;
  library: string;
  // A dialogue's second voice; the Host uses `voice`
  guestVoice: string;
  speed: number;
  setProjectId: (projectId: string | null) => void;
  markSeen: () => void;
  setVoice: (voice: string) => void;
  setGuestVoice: (guestVoice: string) => void;
  setSpeed: (speed: number) => void;
};

// How the next voice-over should sound. App state, not server state, so it lives in Zustand:
// picked on the Voices tab and the Record sheet, read when recording.
// The emotion comes from the script's own [tags], which the agent writes while planning.
export const useStudioStore = create<StudioState>()((set) => ({
  projectId: null,
  justOpened: false,
  voice: DEFAULT_VOICE.id,
  clone: null,
  library: DEFAULT_VOICE.id,
  guestVoice: LIBRARY_VOICES[1].id,
  speed: 1,
  setProjectId: (projectId) => set({ projectId, justOpened: !!projectId }),
  markSeen: () => set({ justOpened: false }),
  setVoice: (voice) => set(findLibraryVoice(voice) ? { voice, library: voice } : { voice, clone: voice }),
  setGuestVoice: (guestVoice) => set({ guestVoice }),
  setSpeed: (speed) => set({ speed }),
}));

// Opens a project's chat in the Studio tab, from any screen
export function openProject(projectId: string) {
  useStudioStore.getState().setProjectId(projectId);
  router.navigate("/studio");
}

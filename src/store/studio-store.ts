import { create } from "zustand";

import { findLibraryVoice } from "@/lib/voices";

export const SPEEDS = [0.9, 1, 1.1, 1.25];

type StudioState = {
  // The project open in the Studio tab; kept here so switching tabs doesn't close a draft
  projectId: string | null;
  // Set when a project is opened from another screen, so the Studio shows it on arrival even if it's
  // approved or recorded. Cleared the first time the Studio tab comes into view.
  justOpened: boolean;
  // A library voice key or a cloned voice's id; null until one is picked
  voice: string | null;
  // The clone and the library voice picked last. The Voices tab keeps both selected; `voice` is
  // whichever of them was picked last, the one that records.
  clone: string | null;
  library: string | null;
  // A dialogue's second voice; the Host uses `voice`
  guestVoice: string | null;
  speed: number;
  setProjectId: (projectId: string | null) => void;
  markSeen: () => void;
  setVoice: (voice: string | null) => void;
  setGuestVoice: (guestVoice: string | null) => void;
  setSpeed: (speed: number) => void;
};

// How the next voice-over should sound. App state, not server state, so it lives in Zustand:
// picked on the Voices tab, New voice-over and the Record sheet, read when recording.
// The emotion comes from the script's own [tags], which the agent writes while planning.
export const useStudioStore = create<StudioState>()((set) => ({
  projectId: null,
  justOpened: false,
  voice: null,
  clone: null,
  library: null,
  guestVoice: null,
  speed: 1,
  setProjectId: (projectId) => set({ projectId, justOpened: !!projectId }),
  markSeen: () => set({ justOpened: false }),
  setVoice: (voice) => set(!voice ? { voice } : findLibraryVoice(voice) ? { voice, library: voice } : { voice, clone: voice }),
  setGuestVoice: (guestVoice) => set({ guestVoice }),
  setSpeed: (speed) => set({ speed }),
}));

import { create } from "zustand";

export const SPEEDS = [0.9, 1, 1.1, 1.25];

type StudioState = {
  // The project open in the Studio tab; kept here so switching tabs doesn't close it
  projectId: string | null;
  // A library voice key or a cloned voice's id; null until one is picked
  voice: string | null;
  speed: number;
  setProjectId: (projectId: string | null) => void;
  setVoice: (voice: string | null) => void;
  setSpeed: (speed: number) => void;
};

// How the next voice-over should sound. App state, not server state, so it lives in Zustand:
// picked on the Voices tab, New voice-over and the Record sheet, read when recording.
// The emotion comes from the script's own [tags], which the agent writes while planning.
export const useStudioStore = create<StudioState>()((set) => ({
  projectId: null,
  voice: null,
  speed: 1,
  setProjectId: (projectId) => set({ projectId }),
  setVoice: (voice) => set({ voice }),
  setSpeed: (speed) => set({ speed }),
}));

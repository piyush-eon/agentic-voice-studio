import { create } from "zustand";

export const DELIVERIES = ["Energetic", "Calm", "Storyteller", "Whisper"] as const;
export type Delivery = (typeof DELIVERIES)[number];

type StudioState = {
  // A library voice key or a cloned voice's id; null until one is picked
  voice: string | null;
  delivery: Delivery;
  speed: number;
  setVoice: (voice: string | null) => void;
  setDelivery: (delivery: Delivery) => void;
  setSpeed: (speed: number) => void;
};

// How the next voice-over should sound. App state, not server state, so it lives in Zustand:
// picked on New voice-over and in the Approve sheet, read when recording.
export const useStudioStore = create<StudioState>()((set) => ({
  voice: null,
  delivery: "Energetic",
  speed: 1,
  setVoice: (voice) => set({ voice }),
  setDelivery: (delivery) => set({ delivery }),
  setSpeed: (speed) => set({ speed }),
}));

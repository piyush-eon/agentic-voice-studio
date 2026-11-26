import { useAudioPlayer, useAudioPlayerStatus } from "expo-audio";
import { useCallback, useState } from "react";

import { useClipFile } from "@/hooks/use-clip-file";
import type { Generation } from "@/lib/services/generations";

// Plays library clips one at a time, right in the list
export function useClipPlayer() {
  const { fileFor } = useClipFile();
  const player = useAudioPlayer(null);
  const status = useAudioPlayerStatus(player);
  const [currentId, setCurrentId] = useState<string | null>(null);
  const [loadingId, setLoadingId] = useState<string | null>(null);
  // Stable, so the Library can pause on leaving the tab without re-running on every render
  const pause = useCallback(() => player.pause(), [player]);

  const toggle = async (generation: Generation) => {
    // Tapping the clip that's playing pauses it
    if (currentId === generation.id && status.playing) {
      player.pause();
      return;
    }
    if (currentId !== generation.id) {
      setLoadingId(generation.id);
      try {
        player.replace({ uri: await fileFor(generation) });
      } finally {
        setLoadingId(null);
      }
      setCurrentId(generation.id);
    } else if (status.didJustFinish || status.currentTime >= status.duration - 0.2) {
      await player.seekTo(0);
    }
    player.play();
  };

  return {
    toggle,
    pause,
    playingId: status.playing ? currentId : null,
    loadingId,
    // How far through the current clip, 0 to 1
    progress: (id: string) => (id === currentId && status.duration ? status.currentTime / status.duration : 0),
  };
}

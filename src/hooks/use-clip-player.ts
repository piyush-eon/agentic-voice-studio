import { useAudioPlayer, useAudioPlayerStatus, type AudioPlayer, type AudioStatus } from "expo-audio";
import { useCallback, useState } from "react";

// Pauses, or plays: from the top again once it has finished
export async function playOrPause(player: AudioPlayer, status: AudioStatus) {
  if (status.playing) return player.pause();
  if (status.didJustFinish || status.currentTime >= status.duration - 0.2) await player.seekTo(0);
  player.play();
}

// One player for a list of clips (Library voice-overs, voice previews): tapping a clip plays it, tapping
// it again pauses. `load` returns the clip's file, the first time it's tapped.
export function useClipPlayer() {
  const player = useAudioPlayer(null);
  const status = useAudioPlayerStatus(player);
  const [currentId, setCurrentId] = useState<string | null>(null);
  const [loadingId, setLoadingId] = useState<string | null>(null);
  // Stable, so the Library can pause on leaving the tab without re-running on every render
  const pause = useCallback(() => player.pause(), [player]);

  const toggle = async (id: string, load: () => Promise<string>) => {
    if (currentId === id) return playOrPause(player, status);
    setLoadingId(id);
    try {
      player.replace({ uri: await load() });
    } finally {
      setLoadingId(null);
    }
    setCurrentId(id);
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

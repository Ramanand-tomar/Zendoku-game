import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';
import { useSettingsStore } from '../../store/settingsStore';

type SfxKey = 'tap' | 'place' | 'error' | 'win' | 'hint';

// Lazy require: if the asset file is missing, the catch keeps the value null
// and `play()` becomes a no-op. This lets the app boot before any audio assets
// are dropped in. See assets/ASSETS_CHECKLIST.md for required filenames.
function safeRequire(key: SfxKey): number | null {
  try {
    switch (key) {
      case 'tap':
        return require('../../../assets/sounds/tap.mp3');
      case 'place':
        return require('../../../assets/sounds/place.mp3');
      case 'error':
        return require('../../../assets/sounds/error.mp3');
      case 'win':
        return require('../../../assets/sounds/win.mp3');
      case 'hint':
        return require('../../../assets/sounds/hint.mp3');
    }
  } catch {
    return null;
  }
}

const VOLUMES: Record<SfxKey, number> = {
  tap: 0.4,
  place: 0.6,
  error: 0.7,
  win: 0.9,
  hint: 0.7,
};

const players: Partial<Record<SfxKey, AudioPlayer>> = {};
let initialized = false;

export const sound = {
  async preload(): Promise<void> {
    if (initialized) return;
    initialized = true;
    try {
      await setAudioModeAsync({
        playsInSilentMode: false,
        shouldPlayInBackground: false,
        interruptionMode: 'mixWithOthers',
      });
    } catch {
      // ignore
    }
    for (const key of ['tap', 'place', 'error', 'win', 'hint'] as SfxKey[]) {
      const src = safeRequire(key);
      if (!src) continue;
      try {
        const player = createAudioPlayer(src);
        player.volume = VOLUMES[key];
        players[key] = player;
      } catch {
        // ignore — keep boot resilient
      }
    }
  },

  async play(key: SfxKey): Promise<void> {
    if (!useSettingsStore.getState().soundEnabled) return;
    const player = players[key];
    if (!player) return;
    try {
      player.seekTo(0);
      player.play();
    } catch {
      // ignore
    }
  },

  async unload(): Promise<void> {
    for (const key of Object.keys(players) as SfxKey[]) {
      try {
        players[key]?.remove();
      } catch {
        // ignore
      }
      delete players[key];
    }
    initialized = false;
  },
};

export type AudioCue = "shoot" | "hit" | "enemy-death";

export interface AudioManagerOptions {
  contextFactory?: () => AudioContext;
}

export interface AudioManager {
  unlock: () => Promise<void>;
  play: (cue: AudioCue) => void;
  toggleMute: () => boolean;
  isMuted: () => boolean;
  dispose: () => void;
}

const MASTER_GAIN = 0.28;

interface CueRecipe {
  type: OscillatorType;
  startFrequency: number;
  endFrequency: number;
  duration: number;
  gain: number;
}

const CUES: Record<AudioCue, CueRecipe> = {
  shoot: {
    type: "triangle",
    startFrequency: 880,
    endFrequency: 420,
    duration: 0.08,
    gain: 0.16,
  },
  hit: {
    type: "square",
    startFrequency: 220,
    endFrequency: 110,
    duration: 0.06,
    gain: 0.12,
  },
  "enemy-death": {
    type: "sawtooth",
    startFrequency: 180,
    endFrequency: 60,
    duration: 0.22,
    gain: 0.18,
  },
};

export function createAudioManager(
  options: AudioManagerOptions = {},
): AudioManager {
  let context: AudioContext | null = null;
  let master: GainNode | null = null;
  let unlocked = false;
  let muted = false;
  let disposed = false;

  const createContext = (): void => {
    try {
      const factory =
        options.contextFactory ??
        (() => {
          if (!globalThis.AudioContext) {
            throw new Error("Web Audio is unavailable");
          }

          return new globalThis.AudioContext();
        });
      context = factory();
      master = context.createGain();
      master.gain.value = muted ? 0 : MASTER_GAIN;
      master.connect(context.destination);
    } catch {
      context = null;
      master = null;
    }
  };

  return {
    unlock: async () => {
      if (disposed) {
        return;
      }

      if (!context) {
        createContext();
      }

      if (!context) {
        return;
      }

      try {
        if (context.state === "suspended") {
          await context.resume();
        }
      } catch {
        // A browser may reject resume outside a valid gesture; stay silent.
      }

      unlocked = true;
    },
    play: (cue) => {
      if (disposed || !context || !master || !unlocked || muted) {
        return;
      }

      const recipe = CUES[cue];
      const now = context.currentTime;
      const oscillator = context.createOscillator();
      const envelope = context.createGain();

      oscillator.type = recipe.type;
      oscillator.frequency.setValueAtTime(recipe.startFrequency, now);
      oscillator.frequency.linearRampToValueAtTime(
        recipe.endFrequency,
        now + recipe.duration,
      );
      envelope.gain.setValueAtTime(recipe.gain, now);
      envelope.gain.exponentialRampToValueAtTime(
        0.001,
        now + recipe.duration,
      );
      oscillator.connect(envelope);
      envelope.connect(master);
      oscillator.start(now);
      oscillator.stop(now + recipe.duration + 0.01);
    },
    toggleMute: () => {
      muted = !muted;

      if (master) {
        master.gain.value = muted ? 0 : MASTER_GAIN;
      }

      return muted;
    },
    isMuted: () => muted,
    dispose: () => {
      disposed = true;
      unlocked = false;
      const current = context;
      context = null;
      master = null;

      if (current) {
        try {
          void current.close();
        } catch {
          // Closing an already-closed context is harmless.
        }
      }
    },
  };
}

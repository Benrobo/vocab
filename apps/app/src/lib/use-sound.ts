import type { SoundPatch } from "@web-kits/audio";
import { usePatch } from "@web-kits/audio/react";
import { useCallback } from "react";

const SOUND_JITTER = { detune: 25, volume: 0.08 } as const;

const INTERFACE_SOUND_PATCH = {
  name: "Vocab",
  sounds: {
    tick: {
      source: { type: "sine", frequency: { start: 2300, end: 2000 } },
      envelope: { decay: 0.018 },
      gain: 0.08,
    },
    increase: {
      source: { type: "triangle", frequency: { start: 620, end: 900 } },
      envelope: { attack: 0.002, decay: 0.07 },
      gain: 0.18,
    },
    decrease: {
      source: { type: "triangle", frequency: { start: 760, end: 520 } },
      envelope: { attack: 0.002, decay: 0.07 },
      gain: 0.18,
    },
    select: {
      layers: [
        {
          source: { type: "sine", frequency: { start: 880, end: 1320 } },
          envelope: { attack: 0.002, decay: 0.06 },
          gain: 0.14,
        },
        {
          source: { type: "noise", color: "white" },
          filter: { type: "highpass", frequency: 5000 },
          envelope: { decay: 0.012 },
          gain: 0.06,
        },
      ],
    },
    open: {
      source: { type: "noise", color: "pink" },
      filter: {
        type: "bandpass",
        frequency: 700,
        resonance: 0.9,
        envelope: { attack: 0.14, peak: 2600, decay: 0.08 },
      },
      envelope: { attack: 0.05, decay: 0.17 },
      gain: 0.12,
    },
    close: {
      source: { type: "noise", color: "pink" },
      filter: {
        type: "bandpass",
        frequency: 600,
        resonance: 0.9,
        envelope: { peak: 2200, decay: 0.16 },
      },
      envelope: { attack: 0.01, decay: 0.16 },
      gain: 0.11,
    },
    receive: {
      source: { type: "sine", frequency: { start: 520, end: 780 } },
      envelope: { attack: 0.004, decay: 0.1 },
      gain: 0.13,
    },
    success: {
      layers: [
        {
          source: { type: "sine", frequency: 1318.5 },
          envelope: { attack: 0.003, decay: 0.24 },
          gain: 0.12,
        },
        {
          source: { type: "sine", frequency: 1975.5 },
          envelope: { attack: 0.003, decay: 0.32 },
          gain: 0.1,
          delay: 0.075,
        },
      ],
    },
    unavailable: {
      layers: [
        {
          source: { type: "sine", frequency: { start: 240, end: 170 } },
          envelope: { decay: 0.1 },
          gain: 0.22,
        },
        {
          source: { type: "noise", color: "brown" },
          filter: { type: "lowpass", frequency: 900 },
          envelope: { decay: 0.03 },
          gain: 0.1,
        },
      ],
    },
  },
} satisfies SoundPatch;

export type InterfaceSound = keyof typeof INTERFACE_SOUND_PATCH.sounds;

export function useSound(): (sound: InterfaceSound) => void {
  const patch = usePatch(INTERFACE_SOUND_PATCH);

  return useCallback(
    (sound: InterfaceSound) => {
      if (canPlaySounds()) {
        patch.play(sound, { jitter: SOUND_JITTER });
      }
    },
    [patch]
  );
}

function canPlaySounds(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof window.AudioContext === "function" &&
    (navigator.userActivation?.hasBeenActive ?? true)
  );
}

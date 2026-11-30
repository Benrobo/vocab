const WAVE_PROFILE = [
  5, 8, 12, 17, 13, 9, 6, 10, 15, 21, 24, 19, 13, 9, 7, 11, 16, 20, 15, 10, 7,
  5, 8, 12, 9, 6,
] as const;
const PROFILE_PEAK = 24;
const SHORTEST_BAR = 4;

export type SoundBar = { position: number; height: number };

export function shapeSoundWave(
  word: string,
  barCount: number,
  tallestBar: number
): SoundBar[] {
  const seed = [...word].reduce(
    (total, letter) => total + letter.charCodeAt(0),
    0
  );

  return Array.from({ length: barCount }, (_, position) => {
    const profileHeight =
      WAVE_PROFILE[(position * 2 + seed) % WAVE_PROFILE.length] ?? SHORTEST_BAR;
    const variation = ((seed * (position + 3)) % 5) - 2;
    const height = Math.round(
      ((profileHeight + variation) * tallestBar) / PROFILE_PEAK
    );

    return {
      position,
      height: Math.min(tallestBar, Math.max(SHORTEST_BAR, height)),
    };
  });
}

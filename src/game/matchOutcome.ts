import { MVP_WAVE_COUNT } from "../content/waves";

export type MatchOutcome = "victory" | "defeat";

export function isFinalWave(
  waveNumber: number,
  totalWaves: number = MVP_WAVE_COUNT,
): boolean {
  return waveNumber >= totalWaves;
}

export function isDefeated(castleLives: number): boolean {
  return castleLives <= 0;
}

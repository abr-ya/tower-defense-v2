export interface WaveDefinition {
  enemyCount: number;
  spawnInterval: number;
}

/**
 * Placeholder MVP wave. TD-205 replaces this with the data-driven schedule.
 */
export const MVP_WAVE: WaveDefinition = {
  enemyCount: 3,
  spawnInterval: 0.9,
};

/**
 * Placeholder MVP match length. TD-205 replaces it with the twelve-wave schedule.
 */
export const MVP_WAVE_COUNT = 3;

import type { WaveDefinition } from "../content/waves";

export interface WaveRuntimeOptions {
  definition: WaveDefinition;
  spawnEnemy: () => void;
  getActiveEnemyCount: () => number;
  onComplete?: () => void;
}

export interface WaveRuntime {
  start: () => boolean;
  update: (deltaSeconds: number) => void;
  isActive: () => boolean;
  reset: () => void;
}

export function createWaveRuntime({
  definition,
  spawnEnemy,
  getActiveEnemyCount,
  onComplete,
}: WaveRuntimeOptions): WaveRuntime {
  let active = false;
  let spawned = 0;
  let elapsed = 0;

  const spawnOne = (): void => {
    spawnEnemy();
    spawned += 1;
  };

  const reset = (): void => {
    active = false;
    spawned = 0;
    elapsed = 0;
  };

  return {
    start: () => {
      if (active) {
        return false;
      }

      reset();
      active = true;
      spawnOne();

      return true;
    },
    update: (deltaSeconds) => {
      if (!active || !Number.isFinite(deltaSeconds) || deltaSeconds <= 0) {
        return;
      }

      if (spawned < definition.enemyCount) {
        if (definition.spawnInterval <= 0) {
          while (spawned < definition.enemyCount) {
            spawnOne();
          }
        } else {
          elapsed += deltaSeconds;

          while (
            elapsed >= definition.spawnInterval &&
            spawned < definition.enemyCount
          ) {
            elapsed -= definition.spawnInterval;
            spawnOne();
          }
        }
      }

      if (
        spawned >= definition.enemyCount &&
        getActiveEnemyCount() === 0
      ) {
        active = false;
        onComplete?.();
      }
    },
    isActive: () => active,
    reset,
  };
}

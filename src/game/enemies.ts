import { getRouteLength, sampleRoute } from "../map/route";
import type { WaypointRoute, WorldPoint } from "../map/types";

export const BASIC_ENEMY_HEALTH = 100;
export const BASIC_ENEMY_SPEED = 4;
export const DEBUG_PAIR_OFFSET = 3;

export interface EnemySnapshot {
  id: string;
  progress: number;
  position: WorldPoint;
  direction: WorldPoint;
  health: number;
  maxHealth: number;
  flying?: boolean;
}

export interface EnemyRuntimeOptions {
  route: WaypointRoute;
  maxHealth?: number;
  speed?: number;
  onLeak?: (enemyId: string) => void;
}

export interface EnemyRuntime {
  spawn: () => EnemySnapshot;
  spawnPair: () => EnemySnapshot[];
  update: (deltaSeconds: number) => void;
  damageEnemy: (enemyId: string, amount: number) => boolean;
  damageAll: (amount: number) => void;
  getActive: () => EnemySnapshot[];
  reset: () => void;
}

interface EnemyState {
  id: string;
  progress: number;
  health: number;
  maxHealth: number;
}

export function createEnemyRuntime(options: EnemyRuntimeOptions): EnemyRuntime {
  const { route, onLeak } = options;
  const maxHealth = options.maxHealth ?? BASIC_ENEMY_HEALTH;
  const speed = options.speed ?? BASIC_ENEMY_SPEED;
  const routeLength = getRouteLength(route);
  const active = new Map<string, EnemyState>();
  let nextId = 1;

  const snapshot = (state: EnemyState): EnemySnapshot => {
    const sample = sampleRoute(route, state.progress);

    return {
      id: state.id,
      progress: state.progress,
      position: sample.position,
      direction: sample.direction,
      health: state.health,
      maxHealth: state.maxHealth,
    };
  };

  const spawnAt = (progress: number): EnemySnapshot => {
    const id = `enemy-${nextId}`;
    nextId += 1;
    const state: EnemyState = {
      id,
      progress: Math.min(Math.max(progress, 0), routeLength),
      health: maxHealth,
      maxHealth,
    };

    active.set(id, state);

    return snapshot(state);
  };

  const damageEnemy = (enemyId: string, amount: number): boolean => {
    if (!Number.isFinite(amount) || amount <= 0) {
      return false;
    }

    const state = active.get(enemyId);

    if (!state) {
      return false;
    }

    state.health = Math.max(0, state.health - amount);

    if (state.health === 0) {
      active.delete(enemyId);
      return true;
    }

    return false;
  };

  return {
    spawn: () => spawnAt(0),
    spawnPair: () => [
      spawnAt(0),
      spawnAt(Math.min(DEBUG_PAIR_OFFSET, routeLength / 2)),
    ],
    update: (deltaSeconds) => {
      if (!Number.isFinite(deltaSeconds) || deltaSeconds <= 0) {
        return;
      }

      const distance = speed * deltaSeconds;

      for (const [id, state] of [...active]) {
        state.progress += distance;

        if (state.progress >= routeLength) {
          active.delete(id);
          onLeak?.(id);
        }
      }
    },
    damageEnemy,
    damageAll: (amount) => {
      for (const id of [...active.keys()]) {
        damageEnemy(id, amount);
      }
    },
    getActive: () => [...active.values()].map(snapshot),
    reset: () => {
      active.clear();
      nextId = 1;
    },
  };
}

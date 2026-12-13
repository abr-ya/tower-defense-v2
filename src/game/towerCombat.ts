import type { WorldPoint } from "../map/types";
import type { EnemySnapshot } from "./enemies";
import type { Tower } from "./towerPlacement";

export interface ProjectileSnapshot {
  id: string;
  position: WorldPoint;
  targetId: string;
}

export interface TowerCombatOptions {
  getTowers: () => readonly Tower[];
  getEnemies: () => readonly EnemySnapshot[];
  damageEnemy: (enemyId: string, amount: number) => boolean;
  onShoot?: (towerId: string) => void;
  onHit?: (enemyId: string, killed: boolean) => void;
  onKill?: (enemyId: string, reward: number) => void;
  rewardPerKill?: number;
  hitRadius?: number;
}

export interface TowerCombat {
  update: (deltaSeconds: number) => void;
  getProjectiles: () => readonly ProjectileSnapshot[];
  reset: () => void;
}

interface ProjectileState {
  id: string;
  position: WorldPoint;
  targetId: string;
  speed: number;
  damage: number;
}

export function createTowerCombat(options: TowerCombatOptions): TowerCombat {
  const cooldowns = new Map<string, number>();
  const projectiles = new Map<string, ProjectileState>();
  const rewardPerKill = options.rewardPerKill ?? 0;
  const hitRadius = options.hitRadius ?? 0.35;
  let nextProjectileId = 1;

  const findTarget = (tower: Tower): EnemySnapshot | null => {
    const definition = tower.definition;
    let best: EnemySnapshot | null = null;

    for (const enemy of options.getEnemies()) {
      if (enemy.flying && !definition.targetsAir) {
        continue;
      }

      if (
        Math.hypot(
          enemy.position.x - tower.position.x,
          enemy.position.z - tower.position.z,
        ) > definition.range
      ) {
        continue;
      }

      if (!best || enemy.progress > best.progress) {
        best = enemy;
      }
    }

    return best;
  };

  const updateProjectiles = (deltaSeconds: number): void => {
    for (const [id, projectile] of [...projectiles]) {
      const target = options
        .getEnemies()
        .find((enemy) => enemy.id === projectile.targetId);

      if (!target) {
        projectiles.delete(id);
        continue;
      }

      const dx = target.position.x - projectile.position.x;
      const dz = target.position.z - projectile.position.z;
      const distance = Math.hypot(dx, dz);
      const step = projectile.speed * deltaSeconds;

      if (distance <= hitRadius || step >= distance) {
        const killed = options.damageEnemy(
          projectile.targetId,
          projectile.damage,
        );

        options.onHit?.(projectile.targetId, killed);

        if (killed) {
          options.onKill?.(projectile.targetId, rewardPerKill);
        }

        projectiles.delete(id);
        continue;
      }

      const ratio = step / distance;
      projectile.position = {
        x: projectile.position.x + dx * ratio,
        z: projectile.position.z + dz * ratio,
      };
    }
  };

  return {
    update: (deltaSeconds) => {
      if (!Number.isFinite(deltaSeconds) || deltaSeconds <= 0) {
        return;
      }

      updateProjectiles(deltaSeconds);

      for (const tower of options.getTowers()) {
        const cooldown = Math.max(
          0,
          (cooldowns.get(tower.id) ?? 0) - deltaSeconds,
        );
        cooldowns.set(tower.id, cooldown);

        if (cooldown > 0) {
          continue;
        }

        const target = findTarget(tower);

        if (!target) {
          continue;
        }

        const id = `projectile-${nextProjectileId}`;
        nextProjectileId += 1;
        projectiles.set(id, {
          id,
          position: {
            x: tower.position.x,
            z: tower.position.z,
          },
          targetId: target.id,
          speed: tower.definition.projectileSpeed,
          damage: tower.definition.damage,
        });
        cooldowns.set(tower.id, tower.definition.fireInterval);
        options.onShoot?.(tower.id);
      }
    },
    getProjectiles: () =>
      [...projectiles.values()].map((projectile) => ({
        id: projectile.id,
        position: { ...projectile.position },
        targetId: projectile.targetId,
      })),
    reset: () => {
      cooldowns.clear();
      projectiles.clear();
      nextProjectileId = 1;
    },
  };
}

# tower-combat Specification

## Purpose
Turns placed towers into active defenders: they acquire enemies, fire projectiles on a cadence, deal damage, destroy targets, and report kills for rewards.

## Requirements

### Requirement: Target acquisition

A tower SHALL attack only enemies inside its range, SHALL choose the enemy with the greatest route progress among valid targets, and SHALL ignore flying enemies when its definition does not allow air targeting.

#### Scenario: Furthest enemy is chosen

- **WHEN** several enemies are in range
- **THEN** the tower targets the enemy with the greatest progress along the route

#### Scenario: Out-of-range enemies are ignored

- **WHEN** enemies are outside the tower range
- **THEN** the tower does not fire

#### Scenario: Air capability is respected

- **WHEN** a ground-only tower sees a flying enemy
- **THEN** it ignores that enemy, while an air-capable tower may target it

### Requirement: Fire cadence and projectiles

A tower SHALL fire at most once per fire interval, SHALL create a projectile that travels toward its target, and SHALL apply the tower damage exactly once when the projectile reaches the target. A projectile whose target is gone SHALL be removed without applying damage.

#### Scenario: Tower fires on its cadence

- **WHEN** a target stays in range
- **THEN** the tower fires no more often than its configured fire interval

#### Scenario: Projectile hits and damages

- **WHEN** a projectile reaches its target
- **THEN** the target receives the tower damage once and the projectile is removed

#### Scenario: Dead target fizzles the projectile

- **WHEN** a projectile's target is no longer active
- **THEN** the projectile is removed without damage or reward

#### Scenario: Projectiles are visible

- **WHEN** a projectile is in flight
- **THEN** a projectile visual is shown at its position and removed when the projectile ends

### Requirement: Kill reward

When tower damage removes an enemy, the game SHALL grant the enemy reward exactly once. A leak or a later update SHALL NOT grant another reward for the same enemy.

#### Scenario: Kill grants the reward once

- **WHEN** a projectile's damage kills an enemy
- **THEN** the enemy reward is added to money exactly once

#### Scenario: No reward for a leak

- **WHEN** an enemy reaches the goal without being killed
- **THEN** no kill reward is granted

#### Scenario: Repeated damage does not reward twice

- **WHEN** an already removed enemy is hit or the simulation continues
- **THEN** no additional reward is granted

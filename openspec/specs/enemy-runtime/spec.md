# enemy-runtime Specification

## Purpose

Defines the first playable enemy runtime: a basic enemy that advances along map routes, can be damaged and removed, leaks once at the goal, and is presented with a readable visual and health indicator.

## Requirements

### Requirement: Enemy route movement

Each active enemy SHALL advance along its assigned waypoint route at its configured world-unit speed using elapsed simulation time, and its visible facing SHALL follow its travel direction.

#### Scenario: Enemy advances independent of frame rate

- **WHEN** the same duration is simulated using different frame intervals within the game-loop delta limit
- **THEN** the enemy reaches the same route distance within floating-point tolerance

#### Scenario: Enemy follows corners and faces travel

- **WHEN** the enemy reaches an interior route waypoint
- **THEN** its position continues along the outgoing route segment and its visual faces the sampled travel direction

### Requirement: Enemy health and death

Each active enemy SHALL have current and maximum health; damage SHALL reduce current health, and an enemy at zero health SHALL be removed from active play exactly once without applying leak damage.

#### Scenario: Damage updates enemy health

- **WHEN** an active enemy receives damage smaller than its current health
- **THEN** its current health is reduced by that amount and it remains active

#### Scenario: Lethal damage removes the enemy once

- **WHEN** an active enemy receives damage equal to or greater than its current health
- **THEN** it is removed from active play once and no castle life is lost

### Requirement: Goal leak

When an active enemy reaches the end of its assigned route, it SHALL be removed from active play and reduce castle lives by exactly one; repeated updates or damage after removal SHALL NOT apply another leak.

#### Scenario: Enemy leaks at the route endpoint

- **WHEN** an active enemy reaches the route length
- **THEN** it is removed and castle lives decrease by one

#### Scenario: Leaked enemy cannot leak twice

- **WHEN** an enemy has already leaked and subsequent simulation updates run
- **THEN** castle lives remain unchanged by that enemy

### Requirement: Enemy visual and health indicator

Each active enemy SHALL be rendered by its registered enemy visual at its sampled route position and direction, with a separately owned world-space health bar anchored at the visual's health-bar attachment and facing the camera that reflects the current health ratio.

#### Scenario: Health bar reflects damage

- **WHEN** an active enemy loses health
- **THEN** its world-space health bar shows the updated current-to-maximum health ratio

#### Scenario: Health bar is separate from the body

- **WHEN** the enemy visual footprint is measured
- **THEN** the health bar is excluded from the body footprint

#### Scenario: Removed enemy releases its visual

- **WHEN** an enemy dies or leaks
- **THEN** its visual and health-bar resources are removed and disposed

### Requirement: Development enemy spawning

During development, the player SHALL be able to spawn either one test enemy or a pair of test enemies on the route without starting or scheduling a wave.

#### Scenario: Spawn one test enemy

- **WHEN** the player activates the one-enemy debug control
- **THEN** one test enemy appears at the route spawn

#### Scenario: Spawn a test pair

- **WHEN** the player activates the pair debug control
- **THEN** two test enemies appear on the route with distinct starting progress so both remain visible

### Requirement: Lethal damage reporting

Applying damage to an active enemy SHALL report whether that damage removed the enemy. The first lethal hit SHALL report a removal; nonlethal damage and damage to an already removed enemy SHALL not report a removal.

#### Scenario: Lethal damage reports the kill

- **WHEN** an active enemy receives damage equal to or greater than its remaining health
- **THEN** the enemy is removed and the damage result reports the kill

#### Scenario: Nonlethal damage does not report a kill

- **WHEN** an active enemy receives damage below its remaining health
- **THEN** the enemy remains active and the damage result does not report a kill

#### Scenario: Repeated damage does not report another kill

- **WHEN** an enemy is already removed and receives more damage
- **THEN** no kill is reported

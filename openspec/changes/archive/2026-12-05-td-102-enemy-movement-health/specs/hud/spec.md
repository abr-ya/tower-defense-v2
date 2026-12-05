# Spec Delta

## ADDED Requirements

### Requirement: Development enemy controls

During development, the HUD SHALL provide separate controls to spawn one test enemy or a pair without starting or scheduling a wave.

#### Scenario: Spawn one test enemy

- **WHEN** the player activates the one-enemy control during development
- **THEN** one test enemy spawns without starting a wave

#### Scenario: Spawn a test pair

- **WHEN** the player activates the pair control during development
- **THEN** two test enemies spawn without starting a wave

### Requirement: Development damage control

During development, the HUD SHALL provide a control that damages every active test enemy by a fixed amount without starting or scheduling a wave.

#### Scenario: Damage active enemies

- **WHEN** the player activates the damage control during development
- **THEN** every active test enemy loses the fixed amount of health and the health bars update

#### Scenario: Lethal damage removes enemies without life loss

- **WHEN** the damage control reduces an enemy to zero health
- **THEN** that enemy is removed without reducing castle lives

#### Scenario: Controls are absent from production

- **WHEN** the application is built for production
- **THEN** the development enemy controls are not included in the player-facing HUD

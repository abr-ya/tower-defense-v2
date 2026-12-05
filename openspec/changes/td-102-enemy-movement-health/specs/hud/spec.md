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

#### Scenario: Controls are absent from production

- **WHEN** the application is built for production
- **THEN** the development enemy controls are not included in the player-facing HUD

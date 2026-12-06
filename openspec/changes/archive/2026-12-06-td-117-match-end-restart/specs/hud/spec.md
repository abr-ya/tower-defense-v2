# Spec Delta

## MODIFIED Requirements

### Requirement: Start-wave control

The HUD SHALL provide a start-wave button that is enabled only when the match phase is idle and disabled while the phase is wave, victory, or defeat.

#### Scenario: Start is available while idle

- **WHEN** the phase is idle
- **THEN** the start-wave button is enabled

#### Scenario: Start is unavailable during a wave

- **WHEN** the phase changes to wave
- **THEN** the start-wave button becomes disabled

#### Scenario: Start is unavailable after the match ends

- **WHEN** the phase changes to victory or defeat
- **THEN** the start-wave button is disabled

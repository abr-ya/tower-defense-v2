# Spec Delta

## MODIFIED Requirements

### Requirement: Wave completion

A wave SHALL complete when the full group has spawned and no spawned enemies remain active because they died or leaked. Completion SHALL return the match to idle for a non-final wave, or transition to victory for the configured final wave. Completion SHALL report the result, update start-control availability, and fire only once per wave.

#### Scenario: Wave completes after all enemies are resolved

- **WHEN** a non-final wave has every spawned enemy killed or leaked
- **THEN** the phase returns to idle, a completion status is shown, and the start control is enabled

#### Scenario: Final wave completes in victory

- **WHEN** the final wave has every spawned enemy killed or leaked and castle lives remain
- **THEN** the phase becomes victory, the victory result is reported, and the start control stays unavailable

#### Scenario: Wave does not complete early

- **WHEN** enemies are still active or some group members have not spawned yet
- **THEN** the wave remains active

#### Scenario: Completion is reported once

- **WHEN** updates continue after the wave completed
- **THEN** no additional completion is reported

# wave-lifecycle Specification

## Purpose
Turns the start-wave control into a real, repeatable wave lifecycle: spawn a configured group, track it, and return to idle when the group is resolved.

## Requirements

### Requirement: Wave start

Starting a wave SHALL increment the wave number, set the match to the wave phase, spawn the first enemy immediately, and schedule the remaining enemies from the configured wave definition. Starting SHALL be ignored while a wave is already active.

#### Scenario: First enemy appears immediately

- **WHEN** the player starts a wave from idle
- **THEN** the wave number increases, the phase becomes wave, and the first enemy is spawned

#### Scenario: Start is ignored during a wave

- **WHEN** the player attempts to start another wave while one is active
- **THEN** no additional wave starts and no extra enemies are spawned

### Requirement: Spawn schedule

The wave runtime SHALL spawn exactly the configured number of enemies, with subsequent enemies spaced by the configured interval.

#### Scenario: Remaining enemies spawn on the interval

- **WHEN** time advances after the first spawn
- **THEN** each remaining enemy appears at the configured interval until the group count is reached

#### Scenario: Spawn count is bounded

- **WHEN** the wave has spawned the configured number of enemies
- **THEN** no further enemies are spawned for that wave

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

### Requirement: Repeatable waves

After a completed wave, the player SHALL be able to start the next wave, which resets the group counters and spawns a fresh group.

#### Scenario: Next wave starts cleanly

- **WHEN** the player starts a wave after a completed wave
- **THEN** the wave number advances again and a fresh group is spawned from the beginning

### Requirement: Wave reset hook

The wave runtime SHALL expose a reset that stops the current wave and clears its counters without reporting completion, ready for the restart flow in TD-117.

#### Scenario: Reset stops the wave silently

- **WHEN** the runtime is reset during a wave
- **THEN** the wave becomes inactive and no completion callback fires

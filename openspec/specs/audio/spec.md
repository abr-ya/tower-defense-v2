# audio Specification

## Purpose

Defines the first MVP combat audio adapter: gesture-unlocked procedural cues for shooting, impacts, and enemy deaths, plus a master mute control.

## Requirements

### Requirement: Combat sound cues

The audio adapter SHALL play a distinct procedural cue when a tower fires, when a projectile hits, and when an enemy dies.

#### Scenario: Tower shot is audible

- **WHEN** a tower creates a projectile after audio is unlocked
- **THEN** the shoot cue plays once for that projectile

#### Scenario: Impact and death are audible

- **WHEN** a projectile hits an enemy
- **THEN** the hit cue plays; if the hit kills the enemy, the death cue also plays

### Requirement: Gesture-based unlock

Audio SHALL NOT create or start an audio context before the first user gesture, and SHALL begin producing sound only after unlock.

#### Scenario: No sound before interaction

- **WHEN** the page loads and no pointer or keyboard gesture has occurred
- **THEN** no audio context is created and no cue is audible

#### Scenario: First gesture unlocks audio

- **WHEN** the player performs the first pointer or keyboard gesture
- **THEN** the audio context is created or resumed and later cues can play

### Requirement: Master mute

The adapter SHALL expose a master mute state that silences all cues without changing their scheduling or gameplay behavior.

#### Scenario: Mute silences cues

- **WHEN** mute is enabled and a combat cue is requested
- **THEN** no audible sound is produced

#### Scenario: Unmute restores cues

- **WHEN** mute is disabled
- **THEN** later cues are audible again

### Requirement: Audio is an adapter

Audio SHALL observe gameplay events and SHALL NOT mutate simulation state, timing, damage, rewards, or wave behavior.

#### Scenario: Audio does not change the fight

- **WHEN** cues are muted, unlocked, or disposed
- **THEN** enemy, tower, projectile, wave, and economy behavior remain unchanged

### Requirement: Audio resource ownership

The audio adapter SHALL release its context and nodes when disposed and SHALL make repeated disposal safe.

#### Scenario: Disposed audio is silent

- **WHEN** the adapter is disposed
- **THEN** later play requests are no-ops and the context is closed

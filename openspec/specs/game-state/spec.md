# game-state Specification

## Purpose
Holds the authoritative match progress values shared by the simulation, HUD, and restart flow, starting with phase, castle lives, money, and wave number.

## Requirements

### Requirement: Initial match state

A new match SHALL start in the idle phase with the defined starting castle lives, starting money, and wave number zero, and those starting values SHALL come from a single typed source rather than being repeated across call sites.

#### Scenario: New match starts idle

- **WHEN** a new game state is created
- **THEN** the phase is idle, castle lives and money equal their defined starting values, and the wave number is zero

### Requirement: State reset

The game state SHALL support resetting every field to its initial value in place, so existing subscribers keep the same state reference, and reset SHALL work from any phase.

#### Scenario: Reset restores a match in progress

- **WHEN** a match is in the wave phase with reduced lives, spent money, and an advanced wave number, and reset is invoked
- **THEN** every field returns to its initial value and the state object reference is unchanged

#### Scenario: Reset clears a finished match

- **WHEN** the phase is victory or defeat and reset is invoked
- **THEN** the phase returns to idle with initial lives, money, and wave number

### Requirement: State change notification

The game state SHALL be available through a store that exposes the current state, updates selected fields, resets the match, and lets subscribers register and unregister for changes. Registering SHALL deliver the current state once, and every successful update or reset SHALL deliver the current state to all subscribers.

#### Scenario: Subscriber receives current state on registration

- **WHEN** a listener subscribes to the state store
- **THEN** it immediately receives the current state

#### Scenario: Update notifies subscribers

- **WHEN** the store updates one or more fields
- **THEN** only the supplied fields change and every subscriber receives the updated state

#### Scenario: Reset notifies subscribers

- **WHEN** the store resets the match
- **THEN** every field returns to its initial value and every subscriber receives the reset state

#### Scenario: Unsubscribe stops notifications

- **WHEN** a subscriber unregisters
- **THEN** it receives no further state notifications

#### Scenario: State reference stays stable

- **WHEN** the store updates or resets the state
- **THEN** subscribers receive the same state object rather than a replacement

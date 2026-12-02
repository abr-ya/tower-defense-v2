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

# match-end Specification

## Purpose
Completes the match: the final wave can be won, zero castle lives mean defeat, the result is presented in an overlay, and restart returns the world to a fresh playable state.

## Requirements

### Requirement: Victory after the final wave

When the configured final MVP wave completes, the match SHALL enter the victory phase, stop simulation updates, and present a victory overlay. Earlier waves SHALL continue to return to idle.

#### Scenario: Final wave wins the match

- **WHEN** the final wave completes with at least one castle life remaining
- **THEN** the phase becomes victory, the victory overlay appears, and the battlefield stops advancing

#### Scenario: Non-final wave does not win

- **WHEN** a wave before the final wave completes
- **THEN** the match returns to idle and no victory overlay appears

### Requirement: Defeat at zero lives

When castle lives reach zero, the match SHALL enter the defeat phase, stop simulation updates, and present a defeat overlay. Defeat SHALL take precedence if a leak and a final-wave completion occur in the same update.

#### Scenario: Zero lives defeat the match

- **WHEN** a leak reduces castle lives to zero
- **THEN** the phase becomes defeat, the defeat overlay appears, and the battlefield stops advancing

#### Scenario: Defeat is reported once

- **WHEN** additional leaks or updates occur after defeat
- **THEN** no additional defeat or victory transition occurs

### Requirement: Match result overlay

The result overlay SHALL show a distinct victory or defeat title and message and SHALL provide a Restart control. The overlay SHALL be presented as a modal dialog and block interaction with the battlefield until restart.

#### Scenario: Victory overlay

- **WHEN** the match ends in victory
- **THEN** the overlay shows victory copy and a Restart control

#### Scenario: Defeat overlay

- **WHEN** the match ends in defeat
- **THEN** the overlay shows defeat copy and a Restart control

#### Scenario: Battlefield is blocked

- **WHEN** the overlay is visible
- **THEN** it blocks pointer interaction with the HUD and battlefield behind it

### Requirement: Restart resets the match

Restart SHALL return the game to a fresh match: initial castle lives, money, wave number, idle phase, no active wave, no enemies, no projectiles, no towers, cleared combat cooldowns, hidden placement ghost, and no overlay.

#### Scenario: Restart after victory

- **WHEN** the player activates Restart on the victory overlay
- **THEN** the overlay disappears, all entities are cleared, and the game is idle with initial values

#### Scenario: Restart after defeat

- **WHEN** the player activates Restart on the defeat overlay
- **THEN** the overlay disappears, all entities are cleared, and the game is idle with initial values

#### Scenario: Restart allows a new match

- **WHEN** restart completes
- **THEN** Start wave is enabled and the next wave starts from the first wave of a new match

### Requirement: Frozen end state

While the match phase is victory or defeat, enemy movement, combat, wave spawning, and projectile updates SHALL NOT advance until restart.

#### Scenario: End state does not simulate

- **WHEN** the phase is victory or defeat and frames continue
- **THEN** no enemy, tower, wave, or projectile simulation advances

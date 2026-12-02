# Spec Delta

## Purpose

Shows the player the current match status and the start-wave control, and keeps that display in sync with the authoritative game state.

## ADDED Requirements

### Requirement: Match status display

The HUD SHALL display the current castle lives, money, and wave number, and SHALL update those values whenever the game state changes.

#### Scenario: Initial values are visible

- **WHEN** the HUD is created for a new match
- **THEN** it shows the starting castle lives, starting money, and wave number zero

#### Scenario: State changes update the display

- **WHEN** the state changes castle lives, money, or wave number
- **THEN** the HUD shows the new values without a page reload

### Requirement: Start-wave control

The HUD SHALL provide a start-wave button that is enabled when the phase is idle and disabled while the phase is wave.

#### Scenario: Start is available while idle

- **WHEN** the phase is idle
- **THEN** the start-wave button is enabled

#### Scenario: Start is unavailable during a wave

- **WHEN** the phase changes to wave
- **THEN** the start-wave button becomes disabled

### Requirement: Status message

The HUD SHALL show a short status message that can change in response to player actions and that is announced to assistive technology without interrupting the player.

#### Scenario: Start action reports status

- **WHEN** the player activates the start-wave button
- **THEN** the status message changes to describe the wave starting

#### Scenario: Status is announced politely

- **WHEN** the status message changes
- **THEN** it is exposed as a polite live region

### Requirement: Readable overlay and input passthrough

The HUD SHALL remain readable at desktop and narrow window sizes and SHALL NOT block pointer input to the game canvas outside its interactive controls.

#### Scenario: Narrow window keeps controls usable

- **WHEN** the window is narrow enough to require wrapping
- **THEN** the stats and start control remain visible, readable, and operable

#### Scenario: Canvas stays interactive

- **WHEN** the player points at the canvas outside the HUD controls
- **THEN** the pointer event reaches the canvas rather than the overlay

### Requirement: HUD lifecycle

The HUD SHALL stop listening to state changes, remove its DOM, and release its event listeners when the application tears it down.

#### Scenario: Teardown removes the overlay

- **WHEN** the HUD is disposed
- **THEN** its overlay is removed and later state changes do not update it

#### Scenario: Reload does not duplicate the HUD

- **WHEN** the application is hot-reloaded
- **THEN** exactly one HUD overlay is present

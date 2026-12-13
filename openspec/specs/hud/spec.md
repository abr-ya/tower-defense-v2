# hud Specification

## Purpose
Shows the player the current match status and the start-wave control, and keeps that display in sync with the authoritative game state.

## Requirements

### Requirement: Match status display

The HUD SHALL display the current castle lives, money, and wave number, and SHALL update those values whenever the game state changes.

#### Scenario: Initial values are visible

- **WHEN** the HUD is created for a new match
- **THEN** it shows the starting castle lives, starting money, and wave number zero

#### Scenario: State changes update the display

- **WHEN** the state changes castle lives, money, or wave number
- **THEN** the HUD shows the new values without a page reload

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

### Requirement: Tower build control

The HUD SHALL provide a tower build control that shows the archer cost, enters and leaves placement mode, indicates when placement is active, and reports the placement outcome through the existing status message.

#### Scenario: Build control enters placement mode

- **WHEN** the player activates the build control with enough money
- **THEN** placement mode becomes active, the control indicates the active state, and the status asks the player to select a pad

#### Scenario: Build control cancels placement mode

- **WHEN** the player activates the build control while placement is already active
- **THEN** placement mode ends and the status reports the cancellation

#### Scenario: Unaffordable build reports feedback

- **WHEN** the player activates the build control without enough money
- **THEN** the status reports insufficient funds and placement mode does not start

#### Scenario: Successful build reports feedback

- **WHEN** a tower is successfully placed
- **THEN** placement mode ends, the control clears its active state, and the status reports the completed tower

### Requirement: Audio mute control

The HUD SHALL provide a player-facing mute control that reflects the current audio state and toggles it when activated.

#### Scenario: Mute button reflects state

- **WHEN** the HUD renders with audio controls
- **THEN** the control shows whether sound is muted and exposes the state via `aria-pressed`

#### Scenario: Player toggles mute

- **WHEN** the player activates the mute control
- **THEN** the audio manager changes mute state and the control updates its label and pressed state

#### Scenario: Audio control is accessible

- **WHEN** the player uses keyboard navigation
- **THEN** the mute control is focusable, labelled, and activatable like the other HUD actions

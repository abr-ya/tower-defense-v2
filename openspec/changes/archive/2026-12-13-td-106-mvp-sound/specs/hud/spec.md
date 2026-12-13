# Spec Delta

## ADDED Requirements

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

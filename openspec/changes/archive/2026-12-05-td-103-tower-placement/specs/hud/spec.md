# Spec Delta

## ADDED Requirements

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

# tower-placement Specification

## Purpose
Lets the player build one archer tower on a free pad, with explicit cost, occupancy, cancellation, and visible placement rules that later combat and shop work can extend.

## Requirements

### Requirement: Archer tower definition

The game SHALL define a typed archer tower with a cost, range, fire interval, damage, projectile speed, air-targeting flag, and a visual key. Definitions SHALL contain no rendering types.

#### Scenario: Archer definition is available

- **WHEN** the game starts
- **THEN** an archer tower definition exists with positive cost, range, fire interval, damage, and projectile speed

#### Scenario: Placement uses the definition

- **WHEN** a tower is placed
- **THEN** its cost and combat statistics come from the archer definition rather than from input code

### Requirement: Tower placement rules

The placement system SHALL own built towers, assign each a unique identifier, place a tower only on an empty pad, and reject placement when the pad is occupied or the player cannot afford the cost. A successful placement SHALL report the tower and its cost without changing money itself.

#### Scenario: Successful placement

- **WHEN** the player selects an empty pad with enough money
- **THEN** a tower is created at the pad position with the archer definition, the result reports its cost, and the tower is owned by the placement system

#### Scenario: Occupied pad is rejected

- **WHEN** the player selects a pad that already has a tower
- **THEN** placement fails with an occupied-pad reason and no tower or cost is added

#### Scenario: Insufficient funds are rejected

- **WHEN** the player selects a pad with less money than the tower cost
- **THEN** placement fails with an insufficient-funds reason and no tower or cost is added

#### Scenario: Cost is applied once by the caller

- **WHEN** a placement succeeds
- **THEN** the caller deducts the reported cost exactly once and the placement system does not mutate the game state

### Requirement: Pad selection and cancellation

The game SHALL let the player pick a pad in the scene and SHALL support cancelling placement through the build control, Escape, or a background click.

#### Scenario: Pad click selects the clicked pad

- **WHEN** the player activates the build control and clicks a pad
- **THEN** the clicked pad is passed to the placement rules

#### Scenario: Background click cancels

- **WHEN** placement mode is active and the player clicks outside every pad
- **THEN** placement mode ends without building a tower

#### Scenario: Escape cancels

- **WHEN** placement mode is active and the player presses Escape
- **THEN** placement mode ends without building a tower

### Requirement: Placed tower visual

A successfully placed tower SHALL be visible at its pad and SHALL be removed from the scene when the tower view is disposed.

#### Scenario: Tower appears on the pad

- **WHEN** placement succeeds
- **THEN** the archer watchtower visual appears at the pad position

#### Scenario: Tower view disposes

- **WHEN** the tower view is disposed
- **THEN** its created visuals and resources are released and removed from the scene

### Requirement: Placement feedback

The game SHALL show a status message for entering placement mode, successful construction, an occupied pad, insufficient funds, and cancellation.

#### Scenario: Feedback follows the outcome

- **WHEN** placement mode starts, a tower is built, or placement is rejected
- **THEN** the HUD status message describes that outcome

#### Scenario: Placement mode is visible in the HUD

- **WHEN** placement mode is active
- **THEN** the build control indicates the active state

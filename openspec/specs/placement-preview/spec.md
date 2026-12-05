# placement-preview Specification

## Purpose
Shows a live, non-mutating placement preview so the player can see where a tower would go and whether the current pad is valid before clicking.

## Requirements

### Requirement: Ghost preview lifecycle

While placement mode is active, the game SHALL show a translucent ghost of the archer watchtower that follows the pointer and snaps to a hovered pad. The ghost SHALL be hidden when placement mode ends, a tower is placed, placement is cancelled, or the pointer leaves the playable area.

#### Scenario: Ghost appears in build mode

- **WHEN** the player activates the build control
- **THEN** a translucent archer ghost is shown at the pointer or hovered pad

#### Scenario: Ghost snaps to a pad

- **WHEN** the pointer moves over a tower pad
- **THEN** the ghost is positioned at that pad center

#### Scenario: Ghost disappears

- **WHEN** placement succeeds or is cancelled
- **THEN** the ghost is hidden and no longer follows the pointer

### Requirement: Placement validity states

The ghost SHALL show a neutral state over ground outside pads, an allowed state over an empty affordable pad, and a denied state over an occupied or unaffordable pad. The state SHALL be derived from a non-mutating placement check that does not add towers or change money.

#### Scenario: Allowed pad

- **WHEN** the pointer is over an empty pad and the player can afford the tower
- **THEN** the ghost shows the allowed state

#### Scenario: Denied pad

- **WHEN** the pointer is over an occupied pad or the player cannot afford the tower
- **THEN** the ghost shows the denied state

#### Scenario: Neutral ground

- **WHEN** the pointer is outside every pad
- **THEN** the ghost shows the neutral state and no validity ring

#### Scenario: Preview does not mutate state

- **WHEN** the ghost changes between states
- **THEN** no tower is added and no money changes

### Requirement: Preview feedback

The preview SHALL use transparency and a colored pad ring, and SHALL change the cursor between allowed and not-allowed, without changing the tower's size.

#### Scenario: Allowed feedback

- **WHEN** the ghost is in the allowed state
- **THEN** it uses the allowed tint and ring and a normal placement cursor

#### Scenario: Denied feedback

- **WHEN** the ghost is in the denied state
- **THEN** it uses the denied tint and ring and a not-allowed cursor

### Requirement: Preview isolation

The ghost SHALL NOT be treated as a tower pad by pad picking, SHALL NOT block placement clicks, and SHALL release its visual and ring resources on disposal.

#### Scenario: Ghost is not pickable

- **WHEN** the pointer raycast runs
- **THEN** only actual pad objects are considered and the ghost is ignored

#### Scenario: Teardown releases the ghost

- **WHEN** the application is torn down
- **THEN** the ghost visual and ring are removed and disposed

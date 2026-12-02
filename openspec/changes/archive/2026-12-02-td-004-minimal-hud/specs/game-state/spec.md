# Spec Delta

## ADDED Requirements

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

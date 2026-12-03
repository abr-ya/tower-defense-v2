# visual-registry Specification

## Purpose
Provides one render-side indirection from a content key to a procedural visual, with a visible fallback for unknown keys and a mandatory disposal contract, so visuals can be added or replaced without touching gameplay code.

## Requirements

### Requirement: Visual key registration and resolution

The registry SHALL allow a factory to be registered under a visual key, SHALL report whether a key is registered, SHALL enumerate registered keys, and SHALL create an independent visual instance for a registered key. Registering the same key twice SHALL be rejected.

#### Scenario: Registered key creates a visual

- **WHEN** a factory is registered for a key and the key is resolved
- **THEN** the registry returns a visual instance with an object to add to a scene and a disposal method

#### Scenario: Every resolution is independent

- **WHEN** the same key is resolved twice
- **THEN** the registry returns two independent instances rather than the same object

#### Scenario: Duplicate registration is rejected

- **WHEN** a key is registered a second time
- **THEN** the registry rejects the registration instead of silently replacing the factory

#### Scenario: Registered keys are enumerable

- **WHEN** the registry is asked for its keys
- **THEN** it returns every registered key once

### Requirement: Unknown key fallback

Resolving a key that has no factory SHALL return a clearly visible fallback visual instead of throwing or returning nothing.

#### Scenario: Unknown key resolves to a fallback

- **WHEN** an unregistered key is resolved
- **THEN** the registry returns a visible fallback instance marked as a fallback

#### Scenario: Fallback is distinguishable

- **WHEN** the fallback is rendered
- **THEN** it uses a distinct, unlit warning material so a missing visual is obvious during development

### Requirement: Visual disposal

Every visual instance SHALL expose a disposal method that releases its geometry, materials, and other render resources.

#### Scenario: Disposing a visual releases its resources

- **WHEN** a visual instance is disposed
- **THEN** its geometries and materials are released without throwing

#### Scenario: Disposal is independent per instance

- **WHEN** one of two instances created from the same key is disposed
- **THEN** the other instance remains usable

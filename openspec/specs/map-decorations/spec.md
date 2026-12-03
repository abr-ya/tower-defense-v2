# map-decorations Specification

## Purpose

Defines a separate, validated decoration layer for map props so visual dressing can be authored without mixing it into the gameplay map definition.

## Requirements

### Requirement: Separate decoration layer

The map SHALL keep decoration anchors in a layer separate from `MapDefinition`, bound to the map by `mapId`. Each anchor SHALL carry a `visualKey` and position, with optional rotation, scale, and seed. `MapDefinition` SHALL remain free of decoration fields.

#### Scenario: Decorations live outside MapDefinition

- **WHEN** the prototype map and its decoration layer are inspected
- **THEN** the map definition contains no decoration collection and the layer lists its anchors under the same map id

### Requirement: Decoration validation

The decoration validator SHALL accept a map and the set of known visual keys and SHALL report every invalid anchor instead of stopping at the first error.

#### Scenario: Unknown visual key is reported

- **WHEN** an anchor references a key that is not registered
- **THEN** validation reports the anchor path and the unknown key

#### Scenario: Map identity is checked

- **WHEN** the decoration layer's map id differs from the map id
- **THEN** validation reports the mismatch

#### Scenario: Positions stay inside bounds

- **WHEN** an anchor lies outside the map bounds
- **THEN** validation reports the out-of-bounds position

#### Scenario: Transforms are valid

- **WHEN** an anchor has a non-finite position, rotation, or seed, or a non-positive scale
- **THEN** validation reports the invalid field

### Requirement: Prototype decoration layer

The prototype map SHALL provide a decoration layer whose anchors reference known starter keys, stay inside bounds, and pass validation.

#### Scenario: Prototype layer validates

- **WHEN** the prototype decoration layer is validated against the prototype map and starter visual keys
- **THEN** no validation issues are returned

### Requirement: Decoration data stays Three.js-free

Decoration types, validation, and prototype data SHALL NOT import the 3D rendering library.

#### Scenario: Decoration modules have no Three.js imports

- **WHEN** the decoration source modules are checked for imports
- **THEN** no 3D rendering import is found

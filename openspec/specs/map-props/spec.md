# map-props Specification

## Purpose

Defines the forest and camp prop set, its map decoration anchors, and the instanced rendering that frames the playable meadow without changing gameplay.

## Requirements

### Requirement: Forest and camp prop visuals

The visual registry SHALL provide procedural pines, boulders, tents, fences, carts, lamps, and ruined arches that fit the documented prop footprint and triangle budget.

#### Scenario: Props resolve in the lab

- **WHEN** the visual lab renders the starter registry
- **THEN** every forest and camp prop key shows a distinguishable low-poly visual with its footprint ring

### Requirement: Decoration anchors

The prototype map SHALL include a populated decoration layer with pine clusters, boulders, and camp props outside the road, pads, spawn, goal, river, and castle gate.

#### Scenario: Dressing frames the play area

- **WHEN** the map view renders
- **THEN** the forest and camp frame the meadow while the road, pads, spawn, goal, and gate stay visible

### Requirement: Instanced repeated props

Repeated pines and boulders SHALL use instanced meshes or shared geometry, and unique camp props SHALL resolve through the visual registry.

#### Scenario: Repeated props are instanced

- **WHEN** the decoration view is created
- **THEN** pines and boulders share instanced meshes, and camp props are separate registered visuals

### Requirement: Anchor clearance

Decoration anchors SHALL keep a documented clearance from the route, pad radii, spawn, goal, river, and castle gate.

#### Scenario: Nothing hides the play surface

- **WHEN** the decoration layer is validated
- **THEN** no anchor intersects the road, a pad, spawn, goal, river, or gate

### Requirement: Visual-only scope

The forest and camp props SHALL NOT add collision, pathing, gameplay rules, or changes to map data contracts.

#### Scenario: Simulation stays unchanged

- **WHEN** TD-115 is implemented
- **THEN** routes, pads, spawn, goal, HUD, and simulation behavior are unchanged

### Requirement: Resource ownership

Instanced and registered prop resources SHALL be disposed with the map view.

#### Scenario: Map dressing is disposed

- **WHEN** the map view is disposed
- **THEN** instanced geometries, shared materials, and registered prop visuals are released

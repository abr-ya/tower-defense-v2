# map-castle-gate Specification

## Purpose

Defines the visual castle gate that marks the route goal without adding a castle system or gameplay rules.

## Requirements

### Requirement: Castle gate landmark

The map view SHALL render a castle gate at the goal, placed from the goal and the final route segment rather than hardcoded coordinates.

#### Scenario: Gate marks the destination

- **WHEN** the map view renders
- **THEN** the castle gate stands at the end of the route and faces the approaching road

### Requirement: Gate composition

The castle gate SHALL include a stone platform, steps, two towers, a gate wall with an arched doorway, wooden doors, side walls, crenellations, banners, and torches.

#### Scenario: Gate reads as a castle entrance

- **WHEN** the gate is inspected at the gameplay camera
- **THEN** the towers, arch, doors, stairs, banners, and torches form a recognizable castle entrance

### Requirement: Alignment and readability

The gate SHALL keep the goal marker and the road endpoint visible in front of the stairs, and SHALL NOT cover the four tower pads.

#### Scenario: Goal stays readable

- **WHEN** the gate is rendered with the existing map objects
- **THEN** the gold goal ring and the final road segment stay visible, and all four pads remain unobstructed

### Requirement: Emissive-only torches

Torches SHALL use emissive or unlit materials and SHALL NOT add dynamic lights to the scene.

#### Scenario: Torches add no lights

- **WHEN** the gate is created
- **THEN** its torch flames are visible and the scene contains no light added by the gate

### Requirement: Visual-only scope

The castle gate SHALL NOT add victory logic, gate health, collision, pathing changes, or any simulation rule.

#### Scenario: No simulation change

- **WHEN** TD-114 is implemented
- **THEN** map data, routes, pads, spawn, goal, HUD, and simulation behavior are unchanged

### Requirement: Resource ownership

Repeated gate geometry SHALL share geometry or materials where practical, and every gate geometry and material SHALL be disposed with the map view.

#### Scenario: Gate is disposed

- **WHEN** the map view is disposed
- **THEN** gate geometries and materials are released

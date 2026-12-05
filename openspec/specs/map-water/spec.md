# map-water Specification

## Purpose

Defines the visual river channel, waterfall, and stone bridge that cross the lower-right meadow without changing gameplay.

## Requirements

### Requirement: River channel

The map view SHALL render a river corridor across the lower-right meadow with receded water, visible banks, and an open channel through the island top.

#### Scenario: River reads as a channel

- **WHEN** the map view renders at the gameplay camera
- **THEN** the river surface sits below the meadow top between two bank walls, and the terrain top opens around the water

### Requirement: Waterfall

The river SHALL end at the island edge with a visible waterfall.

#### Scenario: Waterfall is visible

- **WHEN** the map view renders the downstream river mouth
- **THEN** a vertical water plane falls from the river surface over the island cliff

### Requirement: Stone bridge alignment

The map view SHALL render a stone bridge centered on the route where it crosses the river, with a deck long enough to span both banks.

#### Scenario: Route crosses the bridge

- **WHEN** the bridge is placed from the route and river geometry
- **THEN** the deck spans the channel along the road direction, and the route stays continuous across it

### Requirement: Play surface stays clear

The river and bridge SHALL NOT hide or raise the road outside the bridge, the four tower pads, the spawn marker, or the goal marker.

#### Scenario: Road and pads remain readable

- **WHEN** the water feature is rendered with the existing map objects
- **THEN** the road, all four pads, spawn, and goal stay visible and unobstructed

### Requirement: Visual-only scope

The water feature SHALL NOT add gameplay rules, collision, pathing changes, a second road, castle, or forest props.

#### Scenario: No simulation change

- **WHEN** TD-113 is implemented
- **THEN** map data, routes, pads, spawn, goal, HUD, and simulation behavior are unchanged

### Requirement: Resource ownership

Repeated water and bridge geometry SHALL use shared geometry or instancing where practical, and every water, bridge, and animation resource SHALL be disposed with the map view.

#### Scenario: Water feature is disposed

- **WHEN** the map view is disposed
- **THEN** river, waterfall, foam, and bridge geometries and materials are released without a frame-update leak

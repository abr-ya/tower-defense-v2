# map Specification

## Purpose
Defines the playable map as pure data and renders its ground, road, tower pads, and endpoints so movement and placement can be built on one route contract.

## Requirements

### Requirement: Map definition

The map SHALL describe its bounds, road width, waypoint routes, spawn, goal, and tower pads as plain data that contains no rendering-library types. The prototype map SHALL contain one route with at least two waypoints and exactly four tower pads with unique identifiers.

#### Scenario: Prototype map has one route and four pads

- **WHEN** the prototype map is loaded
- **THEN** it exposes one waypoint route and four pads, each with a unique identifier

#### Scenario: Spawn and goal are route endpoints

- **WHEN** the map is loaded
- **THEN** the spawn equals the first route waypoint and the goal equals the last route waypoint

#### Scenario: Map contents stay inside bounds

- **WHEN** the map is loaded
- **THEN** every route waypoint and every pad lies inside the map bounds, and no two pads overlap

#### Scenario: Pads stay clear of the road

- **WHEN** the map is loaded
- **THEN** every pad keeps a distance from the route that is at least its own radius plus half the road width

### Requirement: Route sampling

The map SHALL measure route length and sample a position and travel direction at any distance along the route. Distances before the start or past the goal SHALL clamp to the corresponding endpoint.

#### Scenario: Sampling at the start

- **WHEN** the route is sampled at distance zero
- **THEN** the position is the first waypoint and the direction points toward the next waypoint

#### Scenario: Sampling between waypoints

- **WHEN** the route is sampled at a distance inside a segment
- **THEN** the position is interpolated along that segment and the direction is the normalized segment direction

#### Scenario: Sampling at a corner

- **WHEN** the route is sampled exactly at an interior waypoint
- **THEN** the direction follows the outgoing segment

#### Scenario: Sampling outside the route clamps

- **WHEN** the distance is negative or greater than the route length
- **THEN** the sample returns the first or last waypoint with the adjacent segment direction

### Requirement: Rendered map

The application SHALL render the map ground, a road strip that follows every route waypoint, four distinct tower pads, and distinct spawn and goal markers.

#### Scenario: Road follows the waypoints

- **WHEN** the map is rendered
- **THEN** the road strip passes through every waypoint without gaps or sharp detached edges, and no pad covers the strip

#### Scenario: Pads and endpoints are visible

- **WHEN** the map is rendered
- **THEN** all four pads and both endpoint markers are visible on the ground

#### Scenario: Camera frames the map

- **WHEN** the map is displayed or the window is resized
- **THEN** the camera keeps the whole map visible without distortion

### Requirement: Map view lifecycle

The map view SHALL release its geometries and materials and remove its objects from the scene on teardown.

#### Scenario: Teardown removes map objects

- **WHEN** the map view is disposed
- **THEN** its objects are removed from the scene and its GPU resources are released

#### Scenario: Reload does not duplicate the map

- **WHEN** the application is hot-reloaded
- **THEN** exactly one map view is present

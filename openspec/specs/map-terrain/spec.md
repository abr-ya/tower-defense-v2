# map-terrain Specification

## Purpose

Defines the static island terrain shell that gives the playable map its meadow top, cliff edges, ground variation, and instanced cliff detail.

## Requirements

### Requirement: Island terrain shell

The map view SHALL render an island meadow top with cliff sides around the playable bounds, while keeping the gameplay surface flat.

#### Scenario: Island terrain is visible

- **WHEN** the map view renders
- **THEN** the meadow top and its cliff sides form an island silhouette around the playable area

### Requirement: Play surface stays clear

The terrain shell SHALL NOT cover or raise the road, tower pads, spawn marker, or goal marker.

#### Scenario: Road and pads remain readable

- **WHEN** the terrain shell is rendered with the existing map objects
- **THEN** the road, all four pads, spawn, and goal stay visible above the terrain

### Requirement: Ground variation and terraces

The terrain shell SHALL include ground patches and low meadow terraces placed outside the route and pad clearance, using shared or instanced geometry.

#### Scenario: Terrain variation stays outside the play area

- **WHEN** the terrain shell is inspected
- **THEN** ground patches and low terraces are present and do not intersect the route or pads

### Requirement: Instanced cliff detail

Repeated cliff rocks SHALL use instanced or shared geometry and SHALL be disposed with the terrain shell.

#### Scenario: Cliff rocks are instanced

- **WHEN** the terrain shell creates repeated cliff rocks
- **THEN** they share one instanced mesh and are released on disposal

### Requirement: Terrain scope boundary

The terrain shell SHALL NOT add a river, bridge, castle, forest, camp props, simulation changes, or gameplay rules.

#### Scenario: Only terrain and map objects are present

- **WHEN** the terrain shell is added to the map view
- **THEN** the scene contains the terrain shell, road, pads, and endpoint markers but no later-stage props or gameplay objects

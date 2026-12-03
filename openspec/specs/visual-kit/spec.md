# visual-kit Specification

## Purpose

Defines the shared palette, material recipes, footprint conventions, and development-only visual lab that keep every visual consistent and reviewable outside the game scene.

## Requirements

### Requirement: Shared palette and material recipes

All procedural game visuals and map surfaces SHALL use the shared palette and the shared matte, flat-shaded, or unlit material recipes.

#### Scenario: Visual modules use the kit

- **WHEN** a procedural visual or map surface creates a material
- **THEN** its color comes from the palette and its material comes from a shared recipe

#### Scenario: Material recipes stay distinct

- **WHEN** a matte, flat-shaded, or unlit material is requested from the kit
- **THEN** the returned material has the corresponding shading and lighting behavior

### Requirement: Footprint conventions

Every visual category SHALL define its radius or width, height range, pivot, and forward axis in one typed footprint table.

#### Scenario: Categories have documented footprints

- **WHEN** the footprint table is inspected
- **THEN** road, pad, tower, enemy, tree, rock, prop, and grass categories each define a footprint and pivot convention

#### Scenario: Visual keys resolve to footprints

- **WHEN** a known prop, tower, or enemy key is resolved
- **THEN** the resolver returns the footprint for its category

### Requirement: Starter visuals match footprints

The starter tree and rock visuals SHALL fit inside their documented footprint and height range with their base at ground level.

#### Scenario: Tree and rock fit their footprints

- **WHEN** the starter tree and rock are measured against their footprint records
- **THEN** their bounds stay within the documented height range and base radius

### Requirement: Development-only visual lab

The visual lab SHALL render every registered visual key on a 1-unit grid with a footprint ring, a scale reference, and a key/footprint listing.

#### Scenario: Lab lists and renders every key

- **WHEN** the lab page loads
- **THEN** every key returned by the registry is rendered and listed with its footprint data

#### Scenario: Lab uses the game registry path

- **WHEN** the lab creates a visual
- **THEN** it uses the same registry and factories as the game instead of a separate render path

### Requirement: Lab isolation

The visual lab SHALL be development-only, SHALL NOT be linked from the normal game flow, SHALL NOT be included in the production build, and SHALL NOT import simulation, map, or HUD state.

#### Scenario: Production build excludes the lab

- **WHEN** the production build runs
- **THEN** the output contains the game entry but not the lab entry

#### Scenario: Lab imports no simulation state

- **WHEN** the lab source is checked for imports
- **THEN** it does not import game, map, or UI modules

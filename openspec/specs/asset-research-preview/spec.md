# asset-research-preview Specification

## Purpose

Defines a dev-only lab preview that compares one or more Blender-authored GLBs with the existing procedural rock, so the asset pipeline can be evaluated before TD-608.

## Requirements

### Requirement: Blender GLB preview

The visual lab SHALL load one or more research GLBs and display them on the same one-unit grid as the registered procedural rock.

#### Scenario: GLBs appear in the lab

- **WHEN** the lab page loads and the research GLBs are available
- **THEN** the Blender rocks are visible on the grid at the documented footprint scale

### Requirement: Procedural comparison

The lab SHALL show the procedural `prop.rock` and each Blender variant close enough to compare silhouette, scale, material, and footprint.

#### Scenario: Side-by-side comparison

- **WHEN** the rocks are present
- **THEN** the viewer can compare them at the same grid scale with footprint rings

### Requirement: Variant retention

Each treatment SHALL be stored as a separate GLB, the base SHALL remain unchanged, and the Blender source for the current variants SHALL be preserved for later treatments.

#### Scenario: Base and organic variant coexist

- **WHEN** variant A is added
- **THEN** the base GLB is unchanged, variant A has its own GLB, and the Blender source contains both variants

### Requirement: Recorded metrics

The lab SHALL display each source's triangle count, object size, and GLB load time, and the research note SHALL record the modeling and export timings.

#### Scenario: Metrics are visible

- **WHEN** a GLB finishes loading
- **THEN** the lab shows the comparison metrics and the research note records the measured steps

### Requirement: Lab-only scope

The research GLBs SHALL NOT be wired into the game registry, game scene, simulation, or production build.

#### Scenario: Game stays unchanged

- **WHEN** TD-600 is implemented
- **THEN** the game page is unchanged and `dist` contains no lab page or research assets

### Requirement: Resource ownership

Each loaded GLB SHALL be disposed with the lab when the module is torn down.

#### Scenario: Lab teardown releases the GLBs

- **WHEN** the lab module is disposed
- **THEN** the loaded geometries and materials are released

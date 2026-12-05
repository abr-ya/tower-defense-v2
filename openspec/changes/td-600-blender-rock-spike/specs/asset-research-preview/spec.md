# Spec Delta

## Purpose

Defines a dev-only lab preview that compares a Blender-authored GLB with the existing procedural rock, so the asset pipeline can be evaluated before TD-608.

## ADDED Requirements

### Requirement: Blender GLB preview

The visual lab SHALL load a research GLB and display it on the same one-unit grid as the registered procedural rock.

#### Scenario: GLB appears in the lab

- **WHEN** the lab page loads and the research GLB is available
- **THEN** the Blender rock is visible on the grid at the documented footprint scale

### Requirement: Procedural comparison

The lab SHALL show the procedural `prop.rock` and the Blender GLB close enough to compare silhouette, scale, material, and footprint.

#### Scenario: Side-by-side comparison

- **WHEN** both rocks are present
- **THEN** the viewer can compare them at the same grid scale with footprint rings

### Requirement: Recorded metrics

The lab SHALL display the procedural and Blender triangle counts, object sizes, and the GLB load time, and the research note SHALL record the modeling and export timings.

#### Scenario: Metrics are visible

- **WHEN** the GLB finishes loading
- **THEN** the lab shows the comparison metrics and the research note records the measured steps

### Requirement: Lab-only scope

The research GLB SHALL NOT be wired into the game registry, game scene, simulation, or production build.

#### Scenario: Game stays unchanged

- **WHEN** TD-600 is implemented
- **THEN** the game page is unchanged and `dist` contains no lab page or research asset

### Requirement: Resource ownership

The loaded GLB SHALL be disposed with the lab when the module is torn down.

#### Scenario: Lab teardown releases the GLB

- **WHEN** the lab module is disposed
- **THEN** the loaded geometries and materials are released

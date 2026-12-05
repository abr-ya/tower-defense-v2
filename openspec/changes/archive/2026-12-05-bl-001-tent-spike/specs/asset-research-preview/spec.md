# Spec Delta

## MODIFIED Requirements

### Requirement: Blender GLB preview

The visual lab SHALL load the research GLBs for the tracked research objects and display each on the same one-unit grid as its registered procedural counterpart.

#### Scenario: GLBs appear in the lab

- **WHEN** the lab page loads and the research GLBs are available
- **THEN** each Blender object is visible on the grid at the documented footprint scale

### Requirement: Procedural comparison

The lab SHALL show the procedural counterpart of each research object and each Blender variant close enough to compare silhouette, scale, material, and footprint.

#### Scenario: Side-by-side comparison

- **WHEN** the research objects are present
- **THEN** the viewer can compare each Blender variant with its procedural counterpart at the same grid scale with footprint rings

### Requirement: Lab-only scope

The research GLBs SHALL NOT be wired into the game registry, game scene, simulation, or production build.

#### Scenario: Game stays unchanged

- **WHEN** a research preview is added
- **THEN** the game page is unchanged and `dist` contains no lab page or research assets

## ADDED Requirements

### Requirement: Prop research footprint

A Blender prop research asset SHALL fit the generic prop footprint: origin at the base center, base at `y = 0`, forward `+Z`, with extents within radius 1.2 and height 2.0, so it is directly comparable with the procedural prop.

#### Scenario: Tent stays within the prop footprint

- **WHEN** the tent GLB loads in the lab
- **THEN** its bounds fit within radius 1.2 and height 2.0 of the base-centered origin

#### Scenario: Bounds are measured from the imported geometry

- **WHEN** the lab measures the tent
- **THEN** it uses the imported object's bounding box, not a hardcoded size, and records the result in the research note


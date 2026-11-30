# rendering Specification

## Purpose

Provides the browser 3D viewport, camera, lighting, resize behavior, and renderer lifecycle used by all visual gameplay layers.

## Requirements

### Requirement: 3D viewport initialization

The application SHALL render the game scene into the existing `#game` canvas with color-managed output and a device pixel ratio capped at 2.

#### Scenario: Scene starts on page load

- **WHEN** the application loads
- **THEN** a lit 3D scene appears in the `#game` canvas without console errors

#### Scenario: Renderer reuses the existing canvas

- **WHEN** the viewport initializes
- **THEN** no additional canvas element is inserted and the `#game` canvas remains the render surface

### Requirement: Camera and ground reference

The scene SHALL provide a perspective camera and a ground plane that make the playable surface visible with perspective depth.

#### Scenario: Default view shows the ground

- **WHEN** the scene initializes
- **THEN** the camera looks toward the ground plane and the rendered view shows perspective depth

### Requirement: Scene lighting

The scene SHALL include ambient and directional lighting that makes the ground plane readable from the default camera view.

#### Scenario: Ground is visibly lit

- **WHEN** the scene renders
- **THEN** the ground plane is visibly lit and directional shading is present

### Requirement: Viewport resize

On window resize, the application SHALL update the renderer size, camera aspect ratio, and projection matrix while preserving the capped pixel ratio.

#### Scenario: Resize preserves proportions

- **WHEN** the browser window is resized
- **THEN** the rendered scene keeps correct proportions without stretching or distortion

#### Scenario: High-DPI pixel ratio stays capped

- **WHEN** the window is resized on a high-DPI display
- **THEN** the device pixel ratio used by the renderer remains capped at 2

### Requirement: Renderer lifecycle

The application SHALL dispose renderer resources and remove resize listeners on hot reload or teardown.

#### Scenario: Hot reload does not duplicate the scene

- **WHEN** the rendering module is hot-reloaded
- **THEN** the previous renderer is disposed and no duplicate canvas or resize listeners remain

#### Scenario: Teardown releases resources

- **WHEN** the application is torn down
- **THEN** resize listeners are removed and GPU resources are released

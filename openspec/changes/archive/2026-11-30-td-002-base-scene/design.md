# Design

## Context

See `proposal.md` for motivation. TD-001 provides a strict TypeScript/Vite shell with an existing `#game` canvas, but `src/main.ts` only sizes that canvas. This design adds the first real Three.js viewport while keeping the simulation and game loop out of scope.

## Goals / Non-Goals

**Goals:**

- Create a renderer bound to the existing canvas.
- Show a perspective view of a lit ground plane.
- Keep the camera and renderer correct across window resizes.
- Cap the device pixel ratio at 2.
- Release resources and listeners on hot reload or teardown.
- Unit-test the pure viewport-size calculation.

**Non-Goals:**

- Animation loop, game state, input, HUD, or gameplay rules (TD-003 and later).
- Map geometry, roads, tower pads, enemies, towers, or projectiles.
- Shadows, post-processing, day/night lighting, or visual effects.
- Asset loading or final models and materials.

## Decisions

### Reuse the existing canvas

Create `WebGLRenderer` with `{ canvas }` using the `#game` element from `index.html`. This preserves the TD-001 DOM contract, avoids inserting a second canvas, and keeps CSS sizing in one place. Alternative considered: let Three.js create its own canvas and append it; that would duplicate the existing element and complicate HMR cleanup.

The installed Three.js version does not ship TypeScript declarations, so `@types/three` is added as a dev dependency. It affects type checking only and adds no runtime code.

### Separate pure viewport metrics from Three.js setup

Add a small pure module that calculates `{ width, height, pixelRatio }` from window dimensions and `devicePixelRatio`, capping the ratio at 2. The Three.js viewport module consumes those metrics. This makes the DPR and zero-size edge cases unit-testable without a browser or WebGL context. Alternative considered: inline the math in the resize handler and rely only on manual checks; that leaves the easiest-to-regress rule untested.

### Render on demand, not with an animation loop

Render once after initialization and again after each resize. TD-003 owns the game loop and will replace this with a per-frame render. Adding a temporary loop now would overlap the next backlog item and make the static scene look busier than intended.

### Compose a minimal reference scene

Use a perspective camera aimed at a ground plane, an ambient light, a directional light, and a subtle grid overlay. The grid provides a depth cue that a flat plane alone cannot show, and it makes resize distortion easy to spot. Alternative considered: a plain plane only; it would satisfy the literal requirement but make camera and lighting problems hard to see.

### Dispose through an explicit viewport lifecycle

Return a small `dispose()` function that removes the resize listener, disposes geometries and materials, and disposes the renderer. `main.ts` registers it with `import.meta.hot?.dispose(...)`. Alternative considered: rely on a full page reload during development; that leaves stale listeners and GPU resources and makes duplicate-scene defects harder to diagnose.

### Defer shadows and advanced rendering

Keep the renderer on its default shadow settings and skip post-processing. Night lighting, torches, and heavier effects arrive in Milestone 5, where their performance cost can be measured together.

## Risks / Trade-offs

- **A static scene can look flat** → use an angled camera, directional light, and grid overlay for visible depth.
- **WebGL resources can leak across hot reloads** → centralize disposal and verify that reloading does not add a second canvas or listener.
- **Resize can produce a zero-height viewport in edge cases** → guard the aspect calculation and keep the previous valid size.
- **A high-DPI display can multiply fragment cost** → cap the pixel ratio at 2 and revisit adaptive quality in the lighting performance item.
- **Unit tests cannot prove visual output** → test the pure metrics and keep a manual browser smoke check for the rendered scene.

## Migration Plan

No data migration. This is a new rendering layer on top of the TD-001 shell. To roll back, revert the implementation commit and return `main.ts` to the canvas-only behavior.

## Open Questions

None.

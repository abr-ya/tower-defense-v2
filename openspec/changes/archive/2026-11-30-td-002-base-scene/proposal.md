# Proposal

## Why

TD-001 leaves the game with a blank canvas. Before any map, enemy, or tower can be built, the project needs a real 3D viewport with a camera, lighting, ground reference, and correct resize behavior so later features have a stable visual foundation.

## What Changes

- Render a Three.js scene into the existing `#game` canvas.
- Add a perspective camera, ambient light, and directional light.
- Add a ground plane and a basic scene background so depth and lighting are visible.
- Configure color management and a capped device pixel ratio.
- Update the camera aspect, projection, and renderer size when the window resizes.
- Add a dispose path that releases renderer resources and listeners on hot reload or teardown.
- Keep the change free of gameplay: no game loop, input, HUD, map content, enemies, towers, or projectiles.

## Capabilities

### New Capabilities

- `rendering`: the 3D viewport lifecycle, camera, lighting, resize behavior, color management, and resource cleanup.

### Modified Capabilities

None.

## Impact

- `src/main.ts` becomes the bootstrap for the rendering layer.
- New rendering modules under `src/render/` for scene and renderer setup.
- `src/style.css` may need small adjustments for the canvas surface.
- Adds `@types/three` as a dev dependency for TypeScript declarations; no runtime dependencies are added.
- No game rules or simulation behavior is introduced.

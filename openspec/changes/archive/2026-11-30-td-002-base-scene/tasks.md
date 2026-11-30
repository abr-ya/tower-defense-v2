# Tasks

## 1. Viewport metrics

- [x] 1.1 Add `src/render/viewportMetrics.ts` with a pure `getViewportMetrics(width, height, devicePixelRatio)` helper that caps the ratio at 2 and guards zero or negative height; verify `npm run typecheck` passes.
- [x] 1.2 Add `src/render/viewportMetrics.test.ts` covering a standard ratio, a high-DPI cap, and a zero-height fallback; verify `npm run test` passes with the new cases.
- [x] 1.3 Add `@types/three` as a dev dependency so TypeScript resolves Three.js declarations; verify `npm run typecheck` passes.

## 2. Three.js viewport

- [x] 2.1 Add `src/render/viewport.ts` that creates a `WebGLRenderer` on the existing `#game` canvas, configures sRGB output, and builds a scene with a perspective camera, ambient light, directional light, ground plane, and subtle grid; verify `npm run build` succeeds and `npm run dev` shows a lit ground plane.
- [x] 2.2 Add resize handling in the viewport using the metrics helper, updating the renderer size, camera aspect ratio, and projection matrix; verify by resizing the browser that the scene keeps correct proportions and the pixel ratio stays capped.
- [x] 2.3 Add a `dispose()` lifecycle that removes the resize listener and disposes scene and renderer resources, then register it with `import.meta.hot?.dispose(...)` in `src/main.ts`; verify a hot reload does not add a second canvas or duplicate listeners.

## 3. Integration and documentation

- [x] 3.1 Run `npm run lint`, `npm run typecheck`, `npm run test`, `npm run build`, and `openspec validate td-002-base-scene --strict`; verify every command succeeds.
- [x] 3.2 Open the app in a browser, confirm the lit ground scene renders, resize the window, and check for console errors; record the result as VB-002 in `docs/VERIFICATION-BACKLOG.md`.
- [x] 3.3 Update the README project status to point at TD-003 as the next item and verify the stated next item matches `docs/BACKLOG.md`.

## Workflow follow-up

- Commit the approved planning package before implementation.
- After implementation, sync the `rendering` spec, archive the change, and commit the resulting specs and backlog updates separately.
- Update `docs/BACKLOG.md` to mark TD-002 done only after the checks and smoke test are confirmed.

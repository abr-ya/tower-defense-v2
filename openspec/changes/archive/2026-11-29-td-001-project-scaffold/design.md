# Design

## Context

See `proposal.md` for motivation. The repository currently has documentation and an empty OpenSpec workspace, but no `package.json`, source tree, or build configuration. This design establishes the smallest runnable browser shell that later gameplay items can extend.

## Goals / Non-Goals

**Goals:**

- Provide one reproducible command set for development, type checking, linting, tests, and production builds.
- Enforce strict TypeScript from the first commit.
- Serve a static HTML page with a mounted canvas.
- Install the agreed runtime and tooling stack without adding gameplay code.

**Non-Goals:**

- Three.js renderer, scene, camera, and resize handling (TD-002).
- Game loop, state, HUD, or any game rules (TD-003 and later).
- Concrete unit tests beyond the test-runner baseline (TD-005).
- Formatting automation, CI configuration, or deployment.

## Decisions

### Vite for development and builds

Use Vite with the standard `index.html` entry point and a TypeScript module entry. Vite gives fast local startup, native TypeScript handling, and a static production build without a custom bundler configuration. Alternatives considered: raw `tsc` plus a separate bundler, Parcel, and Webpack. They add configuration or dependencies without improving the first scaffold.

### Strict TypeScript with a separate typecheck command

Enable `strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, `noUnusedLocals`, `noUnusedParameters`, `noFallthroughCasesInSwitch`, and `verbatimModuleSyntax`. Keep `noEmit` in the TypeScript config and run `tsc --noEmit` as the `typecheck` script. The build script runs typecheck before `vite build`, so a production build cannot bypass type errors. Alternatives considered: looser defaults and type checking only inside the editor; both allow avoidable defects into the MVP.

### Install Three.js in the scaffold, use it in TD-002

Add `three` as a runtime dependency now so the stack and lockfile are settled once. TD-001 itself does not import Three.js; it only mounts a DOM canvas. TD-002 creates the renderer, scene, camera, and resize handling. This keeps the first item small and avoids overlapping implementation with TD-002.

### Vitest with `passWithNoTests` until TD-005

Configure Vitest with the Node environment and `passWithNoTests: true`. TD-001 has no meaningful pure logic to test, and an artificial placeholder test would add noise. TD-005 introduces the first real state/economy tests. The trade-off is that `npm run test` is a runner check in this item, not a meaningful quality signal yet; the backlog makes TD-005 the immediate follow-up.

### Minimal DOM shell instead of a Three.js bootstrap

`index.html` owns the page and canvas element; `src/main.ts` validates that the canvas exists and sizes it to the viewport. `src/style.css` removes page margins and makes the canvas fill the window. This is deliberately less than a rendering bootstrap and leaves TD-002 a clean boundary.

### ESLint flat config without a formatter dependency

Use the current stable ESLint flat config with `@eslint/js` and `typescript-eslint` recommended rules. Do not add Prettier in this item; formatting is not a delivery risk yet and a formatter would expand the dependency and configuration surface. Revisit if formatting drift becomes a real problem.

### Keep the source tree minimal

Create only `src/main.ts` and `src/style.css`. Do not pre-create empty `game/`, `render/`, or `content/` directories. The architecture document describes the intended boundaries; the directories appear when the first real module needs them.

## Risks / Trade-offs

- **`passWithNoTests` hides a missing suite** → TD-005 adds real tests immediately after the scaffold, and later items must not mark done without tests.
- **Dependency versions can drift between machines** → commit `package-lock.json` and use Node.js LTS.
- **ESLint flat-config compatibility can be fragile across major versions** → install current stable packages together, run `npm run lint` as an acceptance check, and keep the config minimal.
- **Three.js is installed but unused in TD-001** → acceptable because it settles the dependency graph once; it does not affect the bundle until imported.
- **A viewport-sized canvas without resize handling will not stay correct after a window resize** → TD-002 owns renderer and resize behavior; TD-001 only proves the canvas mounts.

## Migration Plan

No migration is required. This is a greenfield scaffold. If the change must be rolled back, revert the scaffold commit and remove `node_modules` and the generated lockfile.

## Open Questions

None.

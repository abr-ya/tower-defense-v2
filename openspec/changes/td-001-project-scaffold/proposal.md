# Proposal

## Why

The repository contains planning documents and an initialized OpenSpec workspace, but no runnable application. TD-001 establishes the technical shell and quality gates so every later feature can be built, tested, and played without rework.

## What Changes

- Initialize an npm project with strict TypeScript, Vite, Three.js, Vitest, and ESLint.
- Add `dev`, `build`, `preview`, `lint`, `typecheck`, and `test` scripts.
- Add an HTML entry point and a minimal `src/main.ts` that mounts a canvas.
- Add baseline configuration for TypeScript, Vite, Vitest, ESLint, and ignored build artifacts.
- Keep the scaffold free of gameplay rules; the game loop, scene contents, and HUD arrive in later backlog items.

## Capabilities

### New Capabilities

None. This is a tooling and project-scaffold change; `.openspec.yaml` sets `skip_specs: true`.

### Modified Capabilities

None.

## Impact

- New build and tooling files: `package.json`, lockfile, `index.html`, TypeScript/Vite/Vitest/ESLint configuration.
- New application entry point: `src/main.ts`.
- Updated ignore rules for dependencies, build output, and local environment files.
- No gameplay behavior, game rules, or runtime content is introduced.

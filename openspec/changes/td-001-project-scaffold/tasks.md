# Tasks

## 1. Project manifest and dependencies

- [ ] 1.1 Create `package.json` with the project name, `private: true`, `type: "module"`, a Node.js LTS engine range, and the scripts `dev`, `build`, `preview`, `lint`, `typecheck`, and `test`; verify with `npm pkg get scripts`.
- [ ] 1.2 Install `three` as a runtime dependency and `vite`, `typescript`, `vitest`, `eslint`, `@eslint/js`, and `typescript-eslint` as dev dependencies; verify `npm install` completes, `npm ls --depth=0` shows the packages, and `package-lock.json` is created.

## 2. Application shell

- [ ] 2.1 Add `index.html` with a `#game` canvas, the page title, and a module script pointing to `/src/main.ts`; verify `npx vite` serves the page and the canvas is present in the DOM.
- [ ] 2.2 Add `src/main.ts` that validates the canvas exists and sizes it to the viewport, plus `src/style.css` that makes the canvas fill the window; verify `npx vite build` succeeds and the page loads without console errors.

## 3. Tooling configuration

- [ ] 3.1 Add a strict `tsconfig.json` with `moduleResolution: "Bundler"`, DOM libraries, `noEmit`, and the strictness flags from `design.md`; verify `npm run typecheck` passes.
- [ ] 3.2 Add `vite.config.ts` with the ES2022 build target and Vitest configuration (`node` environment, `src/**/*.test.ts`, `passWithNoTests: true`); verify `npm run build` emits `dist/index.html` and `npm run test` exits successfully.
- [ ] 3.3 Add an ESLint 9 flat configuration using `@eslint/js` and `typescript-eslint` recommended rules, ignoring `dist`, `coverage`, and `node_modules`; verify `npm run lint` passes on the source and configuration files.

## 4. Verification and documentation

- [ ] 4.1 Run `npm run lint`, `npm run typecheck`, `npm run test`, and `npm run build` in sequence; verify every command exits successfully.
- [ ] 4.2 Start `npm run dev`, open the page in a browser, and confirm the canvas fills the viewport with no console errors; record the result in `docs/VERIFICATION-BACKLOG.md`.
- [ ] 4.3 Confirm the commands documented in `README.md` match the implemented scripts, and update the README if any name or behavior differs.

## Workflow follow-up

- Commit the approved planning package before implementation.
- After implementation, run the checks, sync and archive the OpenSpec change, then commit specifications and backlog updates separately.
- Update `docs/BACKLOG.md` to mark TD-001 done only after the checks and smoke test are confirmed.

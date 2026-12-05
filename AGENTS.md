# Agent Working Agreement

Read `docs/PROJECT.md`, `docs/ARCHITECTURE.md`, and `docs/BACKLOG.md` before proposing or implementing changes. Check `docs/VERIFICATION-BACKLOG.md` for deferred manual checks that still have to be confirmed.

## Language and naming

- Write repository artifacts in English, including OpenSpec documents, documentation, code comments, and UI text, unless the user explicitly requests another language. Conversation may use Russian.
- Backlog items use `TD-<number>` identifiers. Items in a dedicated parallel track use the track's own prefix, for example the Blender asset lab uses `BL-<number>`. Name branches `<type>-<number>-<short-kebab-slug>`, for example `feature-101-single-road-map` or `feature-bl-001-tent-spike`.
- Name OpenSpec changes after the backlog item, for example `td-101-single-road-map` or `bl-001-tent-spike`.
- Use conventional commit messages with a scope, for example `feat(map): Add single-road waypoint layout` and `docs(openspec): Archive td-101 single-road map`.

## Delivery workflow

1. Work on one backlog item at a time. Use OpenSpec (OPSX) for every implementation feature. Start from the highest unblocked `TODO` item, create or review its change artifacts, and implement only the approved scope.
2. Approve the plan before coding. The change must state the player-visible outcome, acceptance criteria, technical approach, and out-of-scope items.
3. Commit the approved OpenSpec planning package before implementation. Commit implementation in one or more reviewable stages, and keep every commit buildable.
4. After implementation, run the checks, sync and archive the OpenSpec change, then commit the resulting specifications and backlog updates separately.
5. Before every commit, propose the exact conventional commit message and wait for the user's explicit approval.
6. Keep `docs/BACKLOG.md` current. Do not mark an item `DONE` before tests, the manual smoke check, and the OpenSpec archive are complete.
7. Use the OpenSpec commands and skills available for the selected OpenCode integration. Do not invent command variants. The normal sequence is `openspec new change <change-name>`, artifact review, `openspec status --change <change-name>`, `openspec validate <change-name>`, implementation, then `openspec archive <change-name>`.

## Engineering rules

- Never couple simulation rules to Three.js, the DOM, browser APIs, persistence, or audio. The simulation is plain TypeScript; rendering, input, sound, and storage are adapters.
- Prefer small, typed, testable modules and data-driven content. Do not invent a general-purpose engine.
- The map provides waypoint routes and tower pads. Enemy, tower, projectile, and wave logic must not assume a specific map geometry.
- Keep enemy, tower, wave, and economy values in typed definitions. Adding content should normally be a data change, not a new branch in core logic.
- Respect logical world coordinates and browser-first operation. Mouse is the baseline input; add touch support only through a backlog item.
- Introduce placeholder geometry and materials freely, but keep gameplay readable and testable.
- Do not add major dependencies, servers, authentication, analytics, or a platform strategy change without asking first.
- Avoid speculative refactors and unrelated cleanup. If an item needs a broad rewrite, stop and propose a separate backlog item.

## Stage gates

- Each stage must end with a runnable build that satisfies its acceptance criteria.
- Do not start the next major stage until the current stage has been played, verified, and accepted.
- Before closing a stage, run a short regression pass over the previous stage's core mechanics.
- Preserve working mechanics when replacing placeholder maps, models, or effects. A new map or visual layer must not require rewriting the enemy, tower, or wave systems.
- Keep the first MVP small. Deferred features stay out until a backlog item explicitly schedules them.

## Verification and reporting

- Provide the exact commands and manual smoke scenarios for the user to run.
- Review the user-provided results before treating a check as passed.
- Report changed files, commands to run, observed test results, risks, and the next backlog item after implementation.
- Record manual checks that cannot be automated in `docs/VERIFICATION-BACKLOG.md`.
- An item is `DONE` only when its acceptance criteria are met, `lint`/`typecheck`/`test`/`build` pass, the smoke check is confirmed, the OpenSpec change is archived, and the backlog is updated.

## Feature summary after archive

After a successful archive commit, output a short feature summary in English:

- Start with the branch name on its own line, for example `Branch: \`feature-001-project-scaffold\``.
- Follow with 4-5 sentences describing what the feature delivered, the key verification performed, and the next step.
- Keep it concise and user-facing; do not repeat the full changelog or file list.

## Token and context economy

- Start from one backlog item. Load only that item, the relevant sections of `docs/PROJECT.md` and `docs/ARCHITECTURE.md`, and the files likely to change.
- Search before reading. Prefer targeted searches and line ranges over loading whole files.
- Do not read `node_modules`, `dist`, lockfiles, build logs, or archived OpenSpec changes unless the task requires them.
- Keep OpenSpec artifacts concise. Link to the project docs instead of copying large sections.
- Work on one change at a time. Do not perform speculative exploration or refactors outside the approved scope.
- Summarize command output and test logs. Never paste large logs or generated assets into the conversation.
- Reuse existing patterns and utilities. Re-read only files that changed or that the task directly depends on.
- Use subagents only for broad, independent exploration, not for small edits.
- If a task requires broad context, a large rewrite, or unclear product decisions, stop and ask instead of expanding the scope.

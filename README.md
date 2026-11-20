# Evola

React + strict TypeScript + Vite frontend for the Evola habit tracker. Existing v55 browser data and JSON backups remain compatible.

## Run

Use Node.js 24 LTS and npm. Run `npm ci`, `npm run dev`, `npm run typecheck`, `npm test`, and `npm run build`. The build output is `dist/`. `npm run prebuild` copies bundled icons, fonts and install manifests into the generated `public/` directory. `npm run test:baseline` checks the archived v55 behavior; `npm test` tests the new typed domain against that baseline and validates backups and React text escaping.

## Structure

- `src/domain.ts`: immutable typed schedules, history, calculations and activity operations.
- `src/store.tsx`: validated compatible persistence, theme application and cross-tab synchronization.
- `src/Activities.tsx`, `Progress.tsx`, `Settings.tsx`, `Welcome.tsx`: React screens.
- `src/ui.tsx`, `hooks.ts`: shared UI, focus, swipe and drag behavior.
- `src/styles.css`: existing approved design and theme tokens.
- `tests/legacy-app.js`: test-only reference, never included in production.

## Commercial readiness

This build stores data locally in the browser. It does not provide authenticated multi-user cloud storage, billing or notifications. See [the commercial roadmap](docs/COMMERCIAL-ROADMAP.html) for the architecture, authorization requirements, release gates and rollback plan. Never place service-role keys or other secrets in client source or Vite public environment variables.

## Activity actions

Home and Progress use the approved card-free layout. Tap an activity to complete it, and undo from the collapsed Completed section. Swipe left or hold a row to reveal Edit and Delete. Keyboard users can press Left Arrow or Shift+F10 on a row; Escape closes the actions. Row swipes do not trigger page navigation. Swipe blank content to switch Home and Progress. Deletion requires confirmation. Activity order and paused activities remain available under Settings → Manage activities. See `docs/REDESIGN-QA.json` for the release checks.

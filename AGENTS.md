# Repository Guide

## Scope

- This is an Expo and React Native app for iOS, Android, and web.
- The codebase is plain JavaScript and JSX.
- There is no TypeScript configuration.
- Keep changes focused on the requested task.
- Do not perform unrelated rewrites or cleanup.

## Layout

- `App.js` is the Expo application entry.
- `Store.js` defines `Store`, `OverlayStore`, and `PositionStore` React contexts.
- `src/components/` contains screens, controls, providers, and shared UI.
- `src/utils/` contains app utilities, `.mjs` modules, hooks, and fonts.
- `data/` contains music and position data.
- `assets/` contains images, tutorials, icons, and audio samples.
- `modules/display-geometry/` is a local Expo module with Android and iOS code.
- `plugins/` contains Android immersive-mode and iOS scene-lifecycle config plugins.
- `scripts/` contains data extraction and audio generation utilities.
- `tests/` contains 25 `*.test.mjs` files using `node:test`.
- `docs/` contains testing notes, evidence, and implementation references.
- For test evidence and testing guidance, see `screenshots/README.md` and `screenshots/TESTING.md`.
- `screenshots/TESTING.md` contains automated checks, a device log, a manual matrix, and regression checks.
- `REQUIREMENTS.md` records product behavior and acceptance checks.
- `LEGACY_REFERENCE.md` documents parity references.
- Native `ios/` and `android/` folders are not tracked in Git.

## Commands

- Install dependencies with `npm install`.
- Run automated tests with `npm test`.
- The test script is `node --test tests/*.test.mjs`.
- Check Expo dependencies and configuration with `npm run doctor`.
- Verify a production web export with `npm run export:web`.
- Start the Expo development server with `npm start`.
- Run a local iOS development build with `npm run ios` or `npx expo run:ios`.
- Run a local Android development build with `npm run android` or `npx expo run:android`.
- Start the web app with `npm run web`.
- There is no lint script or lint configuration.
- There is no typecheck script because the project is JavaScript.

## Code Style

- Keep code as plain JavaScript and JSX unless TypeScript is explicitly requested.
- If types are added, keep TypeScript strict.
- Use functional React components and hooks.
- Prefer named exports for new code. `App.js` and many existing components use default exports; keep each file's existing export style.
- Reuse existing components, hooks, utilities, and patterns first.
- Add abstractions only when they remove clear duplication or complexity.
- Do not add dependencies without a demonstrated need.
- Match nearby naming, formatting, and module conventions.

## UX and Accessibility

- Follow Don Norman's principles: use clear signifiers and natural mappings.
- Give immediate, specific feedback for user actions.
- Use constraints and safe defaults to prevent errors.
- When errors occur, explain the problem and provide a recovery path.
- Design idle, loading, success, error, empty, and disabled states.
- Use skeleton loaders for page or content loading.
- Use spinners only inside buttons.
- Meet WCAG 2.2 AA for all new or changed UI.
- Provide correct accessibility labels, roles, values, and states.
- Preserve a logical focus order and visible focus behavior.
- Check color contrast and text scaling or Dynamic Type.
- Respect reduced-motion preferences.
- Use appropriately sized touch targets without creating overlap.

## Testing

- Add a regression test for every bug fix when practical.
- Add integration tests for behavior spanning components, storage, or services.
- Use end-to-end coverage for critical user flows.
- Run the relevant repository checks before opening a pull request.
- The standard automated checks are `npm test`, `npm run doctor`, and `npm run export:web`.
- Consult `screenshots/TESTING.md` for UI, orientation, safe-area, navigation, and audio changes.
- Test changed audio playback on device simulators and listen for correct behavior.
- Test changed orientation and layout behavior on device simulators.
- For UI work, use local development builds in the iOS Simulator and Android emulator.
- Use `npx expo run:ios` and `npx expo run:android`.
- Do not use Expo Go.
- Because native folders are untracked, `npx expo prebuild --clean` is acceptable only when needed.
- Never use prebuild to overwrite committed native folders.
- For web UI, use Playwright at mobile, tablet, and desktop widths.
- Record exactly what was verified and what was not.

For test evidence and testing guidance, see `screenshots/README.md` and `screenshots/TESTING.md`.

## Safety

- Never print, commit, or expose secrets or `.env` values.
- Unless the human explicitly asks, do not change signing, bundle IDs, provisioning, or store configuration.
- Do not run `eas build`, `eas submit`, or `eas update` unless explicitly requested.
- Do not deploy, publish, or submit builds unless explicitly requested.

## Git and Reviews

- Use one new branch per task.
- Never push directly to `main`.
- Never force-push, merge, deploy, or publish.
- Keep commits limited to the requested change.
- Pull request descriptions must state what was verified and what was not.
- Include before-and-after screenshots for visual changes.
- Keep screenshots free of secrets and private data.

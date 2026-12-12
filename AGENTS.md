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
- `screenshots/` contains test evidence images and launch videos, one folder per device. See "Test evidence (screenshots/)".
- `TESTING.md` contains automated checks, a device log, a manual matrix, and regression checks.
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
- Consult `TESTING.md` for UI, orientation, safe-area, navigation, and audio changes.
- Test changed audio playback on device simulators and listen for correct behavior.
- Test changed orientation and layout behavior on device simulators.
- For UI work, use local development builds in the iOS Simulator and Android emulator.
- Use `npx expo run:ios` and `npx expo run:android`.
- Do not use Expo Go.
- Because native folders are untracked, `npx expo prebuild --clean` is acceptable only when needed.
- Never use prebuild to overwrite committed native folders.
- For web UI, use Playwright at mobile, tablet, and desktop widths.
- Record exactly what was verified and what was not.

## Test evidence (screenshots/)

### Folder rule

- Test evidence lives in `screenshots/`. Use one folder per device.
- Name each folder by device only, for example `pixel-8` or `iphone-17e`. Use `-emulator` for Android emulators.
- Do not put a ticket number, date, OS, or serial number in a folder name.
- Inside a device folder, keep one subfolder per orientation or state, such as `landscape-left`, `landscape-right`, `folded`, or `fold-cycle`.
- Keep each device's contact sheet (PNG and HTML), finding shots, and launch videos in its folder.
- Record the OS, runtime, and Xcode version in the table below. Keep them out of folder names.

### Device metadata

| Folder | Device type | OS or runtime | Xcode | Last pass |
| --- | --- | --- | --- | --- |
| `pixel-8` | Physical | Android 17 | n/a | 2026-12-11 |
| `pixel-4a` | Physical | Android 13 | n/a | 2026-12-11 |
| `galaxy-tab-a11` | Physical | Android 16 | n/a | 2026-12-11 |
| `pixel-2-emulator` | Emulator | Android 16 (API 36) | n/a | 2026-12-11 |
| `pixel-tablet-emulator` | Emulator | Android 16 (API 36) | n/a | 2026-12-11 |
| `pixel-fold-emulator` (`folded`, `unfolded`, `fold-cycle`) | Emulator | Android 16 (API 36) | n/a | 2026-12-11 |
| `iphone-17e` | Simulator | iOS 27.2 | 27.2 | 2026-12-11 |
| `iphone-18-pro-max` | Simulator | iOS 27.2 | 27.2 | 2026-12-11 |
| `ipad-a16` | Simulator | iOS 27.2 | 27.2 | 2026-12-11 |
| `iphone-duo` | Simulator | iOS 27.2 | 27.2 | 2026-12-11 |

### Contact sheets

- Each device has one contact sheet per orientation: `contact-landscape-left` and `contact-landscape-right`. Each sheet has a PNG and an HTML file.
- The PNG is a grid of every screenshot in that orientation, in step order. The sheets made so far use 6 columns. The PNG has no captions.
- The HTML file adds a heading with the device, the orientation and the date, and a note with the build and the commit. It puts the file name under each thumbnail. It ends with the run log, which has timestamps.
- The HTML file uses relative image paths. It has no links.
- The Pixel Fold emulator keeps its sheets inside each fold-state folder: `folded/`, `unfolded/` and `fold-cycle/`.
- When you replace a baseline image in an orientation, regenerate the contact sheet PNG for that orientation. Update the HTML file too if the file list or the run log changed.
- For a reader's guide to this folder, see `screenshots/README.md`.

### Add a new device

1. Create `screenshots/<device>/` with the device-only name.
2. Add one row for it to the table above. Give its type, OS or runtime, Xcode version (iOS only), and pass date.
3. Add orientation or state subfolders, the contact sheet, and the launch video.

### Replace a baseline

- Treat each device folder as the current baseline. It holds one generation of screenshots.
- When a new pass proves a device looks right, delete that folder's old screenshots. Add the new ones with the same file names.
- Update the OS and pass date in the table.
- Git history keeps the old baselines. To compare, run `git log -- screenshots/<device>` and `git diff <old> <new> -- screenshots/<device>`.
- Do not keep older generations in the folder. Do not add `-old`, `-v2`, or dated copies.

### Findings and size

- Write bug findings in `TESTING.md` with a date and the OS version for each device. Link to the image paths in `screenshots/`.
- Before you commit, remove serial numbers, emails, tokens, and account names from images and text files.
- Keep each file under 50 MB. Leave out raw logs and runner output.
- Images in `screenshots/` are not bundled into the app. Expo bundles only imported assets.
- `.easignore` excludes `screenshots/` from EAS uploads. Keep that entry when you edit `.easignore`.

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

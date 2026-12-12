# Device testing

## Android real-device pass for #12 — December 11, 2026

Phase 1 of the #12 regression pass. Android only, on the three lab devices. iOS simulators and Android emulators are in the next sections (not physical devices).

### Build

| Item | Value |
| --- | --- |
| Package | `dev.com.guitarnoteatlas` (from `app.json`; the iOS bundle ID is separate) |
| Version | 3.0.0, versionCode 300 |
| Type | Local release APK, `arm64-v8a`, debug-keystore signing, built with `expo prebuild --clean` and `gradlew :app:assembleRelease`. No EAS. |
| Commit | `631dc04` (batch branch `batch/gna-46-53`, PR #59) |
| Installed over | the old dev build (same package). No app was uninstalled. |

### Automated checks

| Check | Result |
| --- | --- |
| `npm test` | Pass. 190 of 190 tests. |
| `npx expo export --platform web` | Pass. |
| `npx expo export --platform android` | Pass. |
| `npm run doctor` | 20 of 21 checks pass. One failure: 5 Expo packages are older than the SDK expects (`expo`, `expo-asset`, `expo-linking`, `expo-screen-orientation`, `expo-splash-screen`). This is not caused by this pass. |

### Devices and results

Result words: **Pass** = captured and looked right. **Fail** = a real problem (see findings). **Not checked** = not verified.

| Device | OS | Build | Orientation | Cold launch and splash | 7 positions, degrees off and on | Header, menu, options, key picker | Options each alone | Footer | Longest titles | Scale and key sample | Tutorial right and left (23 pages each) | Audio player screens | Warm, relaunch, saved state |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Pixel 8 | Android 17 | 3.0.0 (300), release, `631dc04` | Landscape left | Pass | Pass | Pass | Pass | Pass | Fail, F1 and F2 | Pass | Pass | Pass, see F6 | Pass |
| Pixel 8 | Android 17 | same | Landscape right | Pass | Pass | Pass | Pass | Pass | Fail, F1 and F2 | Pass | Pass | Pass, see F6 | Pass |
| Pixel 4a | Android 13 | same | Landscape left | Pass | Pass | Pass | Pass | Pass | Fail, F2 | Pass | Pass | Pass, see F6 | Pass |
| Pixel 4a | Android 13 | same | Landscape right | Pass | Pass | Pass | Pass | Pass | Fail, F2 | Pass | Pass | Pass, see F6 | Pass |
| Galaxy Tab A11 (SM-X230) | Android 16 | same | Landscape left | Pass, see F4 | Pass | Pass | Pass | Pass | Pass | Pass | Pass | Pass, see F6 | Pass |
| Galaxy Tab A11 (SM-X230) | Android 16 | same | Landscape right | Pass, see F4 | Pass | Pass | Pass | Pass | Pass | Pass | Pass | Pass, see F6 | Pass |

Notes on the table:

- The Pixel 8 "Longest titles" row also fails for F1 (key name cut off while those titles are shown).
- Position checks cover all 7 positions twice per orientation: once with Show Scale Degrees off (no numbers on the notes) and once with it on (numbers on the notes). The toggle works on all three devices.
- The scale and key sample covers Natural Minor in A, Major Pentatonic in G and Harmonic Minor in E. Only a small sample was taken on purpose.
- Saved-state check: key D, Natural Minor, Show Scale Degrees off and Flip Upside Down on were all kept after force quit and relaunch on all three devices.
- Cold launch, first frame (`am start -W` TotalTime, three runs): Pixel 8 about 240 to 276 ms; Pixel 4a about 500 to 565 ms; Tab A11 about 350 to 390 ms. The 4a is about twice as slow as the Pixel 8. Time until the main screen was found by the test tool was about 2.8 to 3.0 s on the Pixel 8, 3.9 to 4.1 s on the 4a and 3.5 to 3.6 s on the tablet. That tool time includes the polling cost and is a rough guide only. Force quit and relaunch: Pixel 8 253 to 268 ms, 4a 488 to 492 ms, tablet 353 to 360 ms. Warm launch: 47 to 92 ms on all three.
- Splash check: the recorded cold-launch videos had no full-white frame on any device.
- Audio: playback quality was not tested, as agreed. Screens captured: idle play icon, count-in digits after Play, playing (stop icon), the Audio Settings popover (open while playing and while idle), and back to idle. The test tool could not read the playing state from the accessibility tree while the UI was animating, so "loading" versus "count-in" was judged from screenshots only. A separate "loading" screen was not seen.

### Findings

| ID | Device | Finding | Evidence (images in this repo) |
| --- | --- | --- | --- |
| F1 | Pixel 8, both orientations | "KEY CENTER - C#/Db" and the other long key names are cut off. The title shows "KEY CENTER - C#/" and the flat name is missing. The Pixel 4a shows the full text, but with little room before the arrows. Cause not investigated. Long titles such as "F#/Gb" and "D#/Eb" are affected the same way. | [Pixel 8 finding image](screenshots/pixel-8/finding-pixel8-key-center-clipped.png); [Pixel 8 key picker, landscape left](screenshots/pixel-8/landscape-left/030-key-next-C--Db.png); [Pixel 4a, same key, not cut off](screenshots/pixel-4a/landscape-left/030-key-next-C--Db.png) |
| F2 | Pixel 8 and Pixel 4a, both orientations | The scale title in the header is blank for the scale "vii°. Super Locrian °7". The scale itself is selected and the fretboard changes. The tablet shows "SUPER LOCRIAN DIM7" for the same scale. | [Pixel 8](screenshots/pixel-8/finding-phones-blank-scale-title-super-locrian-pixel8.png); [Pixel 4a](screenshots/pixel-4a/finding-phones-blank-scale-title-super-locrian-pixel4a.png); [Tab A11 shows the title](screenshots/galaxy-tab-a11/landscape-left/9L13-longest-title-vii-.-Super-Locrian-7.png) |
| F3 | Pixel 8 and Pixel 4a | Phones are locked to portrait and the app draws its own landscape view. Android reports ROTATION_0 for both "landscape left" and "landscape right", and the left and right screenshots are the same. A landscape-left versus landscape-right difference cannot be shown on these phones. | [Pixel 8 left](screenshots/pixel-8/landscape-left/001-orientation-check-main.png); [Pixel 8 right](screenshots/pixel-8/landscape-right/001-orientation-check-main.png); [Pixel 4a left](screenshots/pixel-4a/landscape-left/001-orientation-check-main.png); [Pixel 4a right](screenshots/pixel-4a/landscape-right/001-orientation-check-main.png); `orientation-check` lines in each device's `notes.txt` |
| F4 | Galaxy Tab A11 | Samsung desktop windowing: after every force stop and cold launch the app opens in a freeform window (with a title bar, status bar and bottom taskbar). The status bar stays visible in that window, and the window does not behave like the full-screen landscape app until it is made full screen. A person had to make it full screen by hand before the main run; after that, each cold launch reopened it in a window again. The test tool tapped the window's full-screen button after each launch. Launch screenshots (`cold-launch-*`, `samsung-windowed-before-fullscreen`) show the windowed state. Main captures were taken in full screen. In landscape right the full-screen button did not always take effect, and a retry was needed after an accidental tutorial open. Update 2026-12-11: these frames were retaken with the app in full screen from the start: the cold-launch bursts (`007` to `011-cold-launch-main-ready`) and `cold-launch.mp4` in landscape left and landscape right, `002-orientation-check-main` in landscape left and landscape right, and in landscape right `121-warm-launch-main` and the `ERROR-state` frames `118`, `119`, `129`, `132` and `134`. The `ERROR-state` frames `118`, `119`, `129`, `132` and `134` in landscape right came from stopped driver steps. The window or an open tutorial hid the labels the driver looks for. The app showed its normal screens, and no app error was seen. In full screen there is no error, so the retaken frames show no error message. The step failures in the landscape-right run log (`main screen did not appear in 25s`, `options drawer rows not found`) are test-tool failures, not app failures. The same steps passed after the window was made full screen. Every frame in landscape right is now full screen, except the `samsung-windowed-before-fullscreen` proof shots, which stay on purpose to show the window (landscape right: `001`, `004`, `005`, `006`, `012`, `120`, `122`, `125`, `128`, `130`, `131`, `133`). Landscape left still has proof shots `001`, `004`, `005`, `006`, `012`, `117`, `119`, `122` and `125`, and its other frames were not rechecked in this update, except `002-orientation-check-main`, which was retaken in full screen. Update 2026-12-11: the `032-menu-scrolled-1.png` and `033-menu-scrolled-2.png` frames in both orientations were removed. They were identical to `031-menu-open-top.png`, because the menu fits the screen and does not scroll. | [Samsung freeform window on launch](screenshots/galaxy-tab-a11/finding-samsung-windowed-on-launch.png) |
| F5 | Galaxy Tab A11 | The menu titles on the tablet use different text than the phones for the same scales (for example "vii°. Super Locrian" with no "°7", and "FULLY DIMINISHED 7 ARP" versus "FULLY-DIM 7 ARP"). This is probably intended; noted only for the test scripts. | [Tab A11 notes](screenshots/galaxy-tab-a11/landscape-left/notes.txt) |
| F6 | all three | The play and stop screens could not be confirmed by the test tool. Judge by screenshots. No sound was tested. | [Pixel 8](screenshots/pixel-8/landscape-left/110-audio-playing-stop-icon.png); [Pixel 4a](screenshots/pixel-4a/landscape-left/110-audio-playing-stop-icon.png); [Tab A11](screenshots/galaxy-tab-a11/landscape-left/111-audio-playing-stop-icon.png) |
| F9 | Galaxy Tab A11 (SM-X230, Android 16), landscape left | On tutorial right page 20 of 23, the BACK label at the bottom left is drawn on top of the CLEAR label in the footer bar. The two labels overlap, and both are hard to read. Landscape right shows the same overlap on its page 20 of 23 shot, `087-tutorial-right-page-20of23.png`. Lane found this on 2026-12-11 while he reviewed the screenshots. The automated pass did not report it. The cause is not investigated. | [Tab A11 landscape left, tutorial right page 20 of 23](screenshots/galaxy-tab-a11/landscape-left/086-tutorial-right-page-20of23.png); [Tab A11 landscape right, same page](screenshots/galaxy-tab-a11/landscape-right/087-tutorial-right-page-20of23.png) |

Checked and fine:

- No overlap with the camera hole on the Pixel 8 or Pixel 4a. The cutout inset is 132 px (Pixel 8) and 136 px (Pixel 4a) on the top edge of the portrait screen. The app content starts well past it. Screenshots do not draw the camera hole, so this was judged from the layout and the inset values.
- No other clipped or overlapping text was seen in the screenshots that were reviewed by eye (a large sample of each device, not every shot) apart from F1 and F2.
- The menu staying open after a scale or key is chosen is intended. The result shots were taken after the menu was closed. One shot with the menu open is kept for each.
- Orientation note for the tablet: left and right are real rotations (ROTATION_90 and ROTATION_270) and both rendered correctly once full screen.

### Known gaps

- iOS simulators and Android emulators: see the next sections. No real iPhone or iPad.
- No Android emulators in this section, by decision. They were added later and are labeled in their own section.
- No foldable coverage.
- No Android phone without a cutout until the Galaxy A15 arrives.
- No real iPhone or iPad hardware.
- Not verified: audio sound and playback quality; every option combination; every scale and key (only a small sample); behavior on other Android versions; a loading state of the audio player; battery, memory and long-run speed; a screen reader or large font size on the phones. The tablet had system font scale 1.15; the phones had 1.0.
- Real-device screenshots, contact sheets, launch videos and notes are in `screenshots/<device>/` (`pixel-8`, `pixel-4a`, `galaxy-tab-a11`). OS per device is in the table above and in `AGENTS.md`. Each folder is a baseline. A later pass replaces it in place, and git history keeps the old one.

## iOS simulators for #12 — December 11, 2026

**These are simulators. They are not physical iPhones or iPads.** Phase 2 of the #12 regression pass. Simulator results do not replace a check on real hardware.

### Build

| Item | Value |
| --- | --- |
| Bundle ID | `com.chrismcqueen.GuitarNoteAtlas` |
| Version | 3.0.0 |
| Type | Local Release build for the iOS Simulator (`xcodebuild`, arm64, `CODE_SIGNING_ALLOWED=NO`) after `expo prebuild --platform ios --clean`. No EAS. No device signing change. |
| Commit | `631dc04` (batch branch `batch/gna-46-53`, PR #59), built in a separate worktree. The PR branch was not changed. |
| Tools | Xcode 27.2, iOS 27.2 simulator runtime |
| Test tool | The Maestro XCTest driver, run directly (one simulator at a time) and driven by a script. |

### Simulators and results

Result words: **Pass** = captured and looked right. **Fail** = a real problem (see findings). **Not verified** = see the notes.

| Simulator | Orientation | Cold launch and splash | 7 positions, degrees off and on | Header, menu, options, key picker | Options each alone | Footer | Longest titles | Scale and key sample | Tutorial right and left (23 pages each) | Player screens | Warm, relaunch, saved state |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| iPhone 17e (small), iOS 27.2, Xcode 27.2 | Landscape left and right | Pass, see F7 | Pass | Pass | Pass | Pass | Pass (F1 and F2 not seen) | Pass | Pass | Pass | Pass |
| iPhone 18 Pro Max (Dynamic Island), iOS 27.2, Xcode 27.2 | Landscape left and right | Pass, see F7 | Pass | Pass | Pass | Pass | Pass (F1 and F2 not seen) | Pass | Pass | Pass | Pass |
| iPad (A16), iOS 27.2, Xcode 27.2 | Landscape left and right | Pass, see F7 | Pass | Pass | Pass | Pass | Pass (after a re-run, see notes) | Pass | Pass | Pass | Pass |
| iPhone Duo, cover display only, iOS 27.2, Xcode 27.2 | Landscape left and right | Pass, see F7 | Pass | Pass | Pass | Pass | Pass (F1 and F2 not seen) | Pass | Pass | Pass | Pass |

Notes on the table:

- The first run of "Longest titles" on the iPad did not select "vii°. Super Locrian °7" or "bIII+. Lydian Augmented". The step was re-run on the iPad with a fixed test tool, and both titles were then selected and shown. The re-run shots are numbered 121 and higher in the iPad folders. The old shot 057 still shows "MAJOR SCALE". The old shot 058 was identical to 057 and was removed.
- Every step ran once per orientation. Position checks cover all 7 positions with Show Scale Degrees off and on, starting from the app default (on). Result shots were taken with menus closed. One shot per menu was taken with the menu open.
- The scale and key sample covers Natural Minor in A, Major Pentatonic in G and Harmonic Minor in E.
- Saved-state check: key D, Natural Minor, Show Scale Degrees off and Flip Upside Down on were all kept after force quit and relaunch on all four simulators.
- Tutorial: 23 pages for the right-handed and 23 pages for the left-handed tutorial on every simulator.
- Audio: playback quality was not tested. Screens captured: idle play icon, count-in digits after Play, playing (stop icon), the Audio Settings popover while playing and while idle, and back to idle. No sound was heard or judged.
- Phones stay portrait. The app draws its own landscape view. Landscape left and right are the same picture on the three phones, as on the Android phones (F3). The iPad rotates for real, and both landscapes were captured and look right.
- The simulator screenshots do not draw the notch or the Dynamic Island. The recorded launch videos do show the Dynamic Island. Overlap with it was judged from the layout and the videos only.

### Findings

| ID | Simulator | Finding | Evidence (images in this repo) |
| --- | --- | --- | --- |
| F7 | All four | Cold launch: about 2 s of plain black after the app opens, then a dark blue fade, then the blue "GUITAR NOTE ATLAS" splash, then the main screen. There was no white flash (no full-white frame in any launch video). The main screen was found by the test tool about 4.2 to 6.7 s after launch on the phones (one slow first run: 11.5 s on the iPad). The simulator runs on a busy fanless M1 and is not a speed measure for a real device. The black screen is real in these simulators and should be looked at on a device. | [Pro Max launch sheet](screenshots/iphone-18-pro-max/landscape-left/cold-launch-sheet.png); [17e video](screenshots/iphone-17e/landscape-left/cold-launch.mp4); [Pro Max video](screenshots/iphone-18-pro-max/landscape-left/cold-launch.mp4); [iPad video](screenshots/ipad-a16/landscape-left/cold-launch.mp4); [Duo video](screenshots/iphone-duo/landscape-left/cold-launch.mp4) |
| F1 | iPhones, iPad, Duo | **Not seen.** "KEY CENTER - C#/Db" and "KEY CENTER - F#/Gb" show in full on the 17e, the 18 Pro Max and the Duo cover display. The iPad shows "KEY: F#/Gb". | [17e](screenshots/iphone-17e/landscape-left/030-key-next-C--Db.png); [Pro Max](screenshots/iphone-18-pro-max/landscape-left/030-key-next-C--Db.png); [iPad](screenshots/ipad-a16/landscape-left/030-key-next-C--Db.png); [Duo](screenshots/iphone-duo/landscape-left/030-key-next-C--Db.png) |
| F2 | iPhones, Duo | **Not seen.** The title for "vii°. Super Locrian °7" shows as "SUPER LOCRIAN DIM7" on the 17e, the 18 Pro Max and the Duo. iPad: **Not seen.** After the re-run, the title shows "SUPER LOCRIAN DIM7" in both landscapes. In the first run the test tool did not select the scale, so those shots show "MAJOR SCALE" and do not count. | [17e](screenshots/iphone-17e/landscape-left/057-longest-title-vii-.-Super-Locrian-7.png); [Pro Max](screenshots/iphone-18-pro-max/landscape-left/057-longest-title-vii-.-Super-Locrian-7.png); [Duo](screenshots/iphone-duo/landscape-left/057-longest-title-vii-.-Super-Locrian-7.png); [iPad, re-run left](screenshots/ipad-a16/landscape-left/121-longest-title-vii-.-Super-Locrian-7.png); [iPad, re-run right](screenshots/ipad-a16/landscape-right/121-longest-title-vii-.-Super-Locrian-7.png) |
| F8 | iPhone Duo | The simulator showed only the cover display (466 x 678 pt) to the test tool. The inner display (2007 x 2853 px) could be captured as a still, but the app was not tested on it. **Folded and unfolded states and a mid-use fold could not be tested.** The simulator has no command to change the posture. The DeviceHub window controls need assistive access that the test machine does not have, and permissions were not changed. Toggling the display power with `simctl io screenConfig` did not fold the device. It blacked out both displays and killed touch until the simulator was rebooted. Do not use it. The inner-display stills in `iphone-duo/passive/` were black, so they were removed. No inner-display image remains. | [cover display](screenshots/iphone-duo/passive/009-main-screen-default-cover.png); [notes](screenshots/iphone-duo/passive/notes.txt) |

### Known gaps

- Not physical devices. Not verified: real touch, real speed, thermal behavior, Dynamic Island and notch overlap on hardware, haptics, real audio output, interruptions (calls, Siri, lock), low-power mode, VoiceOver, Dynamic Type sizes.
- No iPhone Duo fold test (see F8). Only the cover display was driven.
- No audio playback quality test, as agreed.
- Only a small sample of scales and keys was checked.
- Simulator screenshots, launch videos, contact sheets and notes are in `screenshots/<device>/` (`iphone-17e`, `iphone-18-pro-max`, `ipad-a16`, `iphone-duo`). Each folder is a baseline. A later pass replaces it in place, and git history keeps the old one.

## Android emulators for #12 — December 11, 2026

**These are emulators. They are not physical Android devices.** Phase 2 of the #12 regression pass. Emulator results do not replace the physical-device results in the first section, and they do not change them. Emulators were used only for these extra device types.

### Build and setup

| Item | Value |
| --- | --- |
| Package | `dev.com.guitarnoteatlas` |
| Version | 3.0.0, versionCode 300 |
| APK | The same local release APK as Phase 1 (`631dc04`, `arm64-v8a`). No EAS. |
| System image | Android 16 (API 36), Google APIs, arm64-v8a. It was already installed (4.3 GB). **No download was needed.** |
| Virtual devices | Made by copying the config of an existing virtual device, because `avdmanager` could not create devices with this image set. |
| Pixel 2 emulator (no camera cutout) | Stand-in for the Galaxy A15. 1080 x 1920, 420 dpi. |
| Pixel Tablet emulator, Android 16 (API 36) | 1600 x 2560, 320 dpi. |
| Pixel Fold emulator | Inner screen 1840 x 2208, 420 dpi. Outer screen 1080 x 2092. |
| Test tool | The same script driver as Phase 1, with emulator fixes (see below). |

### How the Pixel Fold folded state was made

- At first the virtual device was **not foldable**: `adb emu fold` answered "Device is not foldable" and the screen stayed 1840 x 2208. That first run was stopped and is not counted.
- The hinge and posture settings of the `pixel_fold` profile were then added to the virtual device config by hand. After that, `adb emu fold` put the device in the CLOSED state and `adb emu unfold` put it in the OPENED state. This was confirmed with `cmd device_state state`.
- The emulator gives the outer display the size of the inner display in its window settings. The screenshot of the active display is 1080 x 2092 when CLOSED, which is the real outer size of the Pixel Fold. No size override was used in the counted runs.
- The emulator has two displays. The screenshots are taken from the display that is on.
- The first folded run also stopped at the lock screen of the outer display. The lock screen was dismissed after folding for the counted run.
- So "folded" here means the real CLOSED posture of the emulator, with the 1080 x 2092 outer screen. It is a simulated fold, not a physical one.

### Devices and results

Result words: **Pass** = captured and looked right. **Fail** = a real problem (see findings). Counts are steps that passed and failed.

| Device (emulator, not physical) | Orientation | Steps passed / failed | Cold launch and splash | 7 positions, degrees off and on | Header, menu, options, key picker | Options each alone | Footer | Longest titles | Scale and key sample | Tutorial right and left (23 pages each) | Audio player screens | Warm, relaunch, saved state |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Pixel 2 emulator (no cutout), Android 16 (API 36) | Landscape left and right | 28 / 0 | Pass | Pass | Pass | Pass | Pass | Fail, F1 and F2 | Pass | Pass | Pass | Pass |
| Pixel Tablet emulator, Android 16 (API 36) | Landscape left and right | 24 / 4 at first, 8 / 0 on re-run | Pass | Pass | Pass | Pass | Pass | Pass | Pass | Pass | Pass (on re-run) | Pass (on re-run) |
| Pixel Fold emulator, unfolded, Android 16 (API 36) | Landscape left and right | 28 / 0 | Pass | Pass | Pass | Pass | Pass | Pass | Pass | Pass | Pass | Pass |
| Pixel Fold emulator, folded, Android 16 (API 36) | Landscape left and right | 28 / 0 | Pass | Pass | Pass | Pass | Pass | Fail, F1 | Pass | Pass | Pass | Pass |
| Pixel Fold emulator, fold and unfold mid-use, Android 16 (API 36) | Landscape left and right | 2 / 0 | not in this step | not in this step | not in this step | not in this step | not in this step | not in this step | not in this step | not in this step | not in this step | Pass, see F10 |

Notes on the table:

- The Pixel Tablet emulator had 4 failed steps in the first run (audio, warm launch, saved state and one orientation check). They were caused by the test tool, not the app: `uiautomator` reported "could not get idle state" while playback animated. The test tool was changed to tap without reading the accessibility tree while playing, and all 8 re-run steps passed. The screenshots of the first run show the app playing normally.
- Saved-state check: key D, Natural Minor, Show Scale Degrees off and Flip Upside Down on were all kept after force quit and relaunch on every emulator.
- Cold launch, first frame (`am start -W` TotalTime, three runs): Pixel 2 emulator about 295 to 380 ms; Pixel Tablet emulator about 344 to 477 ms; Pixel Fold emulator about 267 to 315 ms. Time until the main screen was found by the test tool was about 2.5 to 2.9 s. That includes the polling cost and is a rough guide only.
- Audio: playback quality was not tested, as agreed. Judge the player states by screenshots.

### Findings

| ID | Device | Finding | Evidence (images in this repo) |
| --- | --- | --- | --- |
| F1 | Pixel 2 emulator (no cutout), Pixel Fold folded | **Seen.** "KEY CENTER - F#/Gb" is cut to "KEY CENTER - F#/" with the longest title shown. Not seen on the Pixel Tablet emulator or on the Pixel Fold emulator unfolded, where "KEY: F#/Gb" shows in full. | [Pixel 2 emulator, affected](screenshots/pixel-2-emulator/landscape-left/057-longest-title-vii-.-Super-Locrian-7.png); [Fold folded, affected](screenshots/pixel-fold-emulator/folded/landscape-left/057-longest-title-vii-.-Super-Locrian-7.png); [Pixel Tablet, not affected](screenshots/pixel-tablet-emulator/landscape-left/057-longest-title-vii-.-Super-Locrian-7.png); [Fold unfolded, not affected](screenshots/pixel-fold-emulator/unfolded/landscape-left/057-longest-title-vii-.-Super-Locrian-7.png) |
| F2 | Pixel 2 emulator (no cutout), Android 16 (API 36) | **Seen in 4 of 5 tries.** The header title was blank after the pick of "vii°. Super Locrian °7" in landscape left (first run and re-run) and in landscape right (re-run). The first landscape-right run showed "SUPER LOCRIAN DIM7". In the blank shots the fretboard shows the degrees 1 2 3 4 5 6 b7 7, which looks like a different scale. The Pixel 8 finding image from Phase 1 shows the same fretboard pattern. So this may be a scale selection problem and not only a blank title. Cause not investigated. The other emulators show "SUPER LOCRIAN DIM7" (F2 not seen). | [blank title, left](screenshots/pixel-2-emulator/landscape-left/121-longest-title-vii-.-Super-Locrian-7.png); [blank title, right](screenshots/pixel-2-emulator/landscape-right/121-longest-title-vii-.-Super-Locrian-7.png); [title shown, first right run](screenshots/pixel-2-emulator/landscape-right/057-longest-title-vii-.-Super-Locrian-7.png) |
| F3 (as in Phase 1) | Pixel 2 emulator, Pixel Fold folded | Phones stay portrait and the app draws its own landscape view. Left and right are the same picture, as on the physical phones. The tablet and the unfolded Fold rotate for real, and both landscapes were captured. | [Pixel 2 emulator](screenshots/pixel-2-emulator/landscape-left/001-orientation-check-main.png); [Fold folded](screenshots/pixel-fold-emulator/folded/landscape-left/001-orientation-check-main.png); `orientation-check` lines in each device's `notes.txt` |
| F4 (as in Phase 1) | none | Not applicable. F4 is the Samsung desktop windowing on the Galaxy Tab A11. Not seen on these emulators. | Not applicable. See the Phase 1 finding image above. |
| F10 | Pixel Fold emulator, fold cycle | Mid-use fold and unfold: key D and the app process were kept over two fold and unfold cycles, in both orientations. At the start, unfolded, the app used the tablet layout in landscape (2208 x 1840). After a fold and unfold, the screenshot is 1840 x 2208 portrait, and the app shows the phone layout in a band with black bars above and below. The landscape rotation did not come back after unfolding in this test. Cause not investigated. It may be linked to the test rotation setting. Check on a real Pixel Fold. | [unfolded, tablet layout](screenshots/pixel-fold-emulator/fold-cycle/landscape-left/001-fold-cycle-1-unfolded-key-D.png); [folded](screenshots/pixel-fold-emulator/fold-cycle/landscape-left/002-fold-cycle-2-folded.png); [unfolded again, portrait with bars](screenshots/pixel-fold-emulator/fold-cycle/landscape-left/003-fold-cycle-3-unfolded-again.png) |

### Known gaps

- Not physical devices. Not verified: real touch, real speed, camera cutout behavior on a real A15, real fold hardware, thermal behavior and memory.
- The Pixel 2 emulator is a stand-in for the Galaxy A15. It is not the A15.
- The folded Fold is a simulated posture. The half-open posture was not tested.
- F10 needs a check on a real foldable.
- The cause of F2 on the Pixel 2 emulator (blank title versus wrong scale) is not known.
- Emulator screenshots, launch videos, contact sheets and notes are in `screenshots/<device>/` (`pixel-2-emulator`, `pixel-tablet-emulator`, `pixel-fold-emulator/{folded,unfolded,fold-cycle}`). Each folder is a baseline. A later pass replaces it in place, and git history keeps the old one.

## Duo inner-screen tablet adaptation — October 11, 2026

- Disable iPhone full-screen compatibility sizing while keeping the iPad-specific full-screen setting and native landscape orientation. Observe the actual iOS app window as it resizes and use that live size to choose the shell; Duo remains a phone by idiom on both displays, and its main-screen metrics can be stale.
- Render the shared two-neck tablet canvas on the inner display, fitting its wider and narrower upright poses down to 600 points of width. Closing returns to the existing portrait-native, rotated phone shell. Keep providers mounted so the selected position and open settings survive folding. The iOS geometry observation leaves the existing safe-area path intact; Android retains its cutout rectangles and cover acknowledgements.
- Removed the experimental iOS transition splash after comparing live fold cycles. UIKit handles Duo's display handoff directly; Android retains its separate splash cover. Verified a no-cover open → closed → open cycle with the Middle position and Audio Settings retained, and recorded each incoming display separately. No full playback or physical-Duo regression claim.
- All 174 tests and the Xcode 27.1 bundled Release build pass. Includes live-scene versus stale-main-screen classification, inner rotation/fit, phone restoration and retained native iPad behavior. Installed the final build on iOS 18.4 iPhone SE and iPad Pro: the phone canvas and native-landscape two-neck tablet canvas render correctly. Closed those temporary compatibility simulators afterward; Duo remains running. Verified the narrow inner pose keeps both necks in a centered, fitted canvas and returned Duo to its wide inner pose.

## iPhone Duo and iOS scene startup — October 11, 2026

- Installed Xcode 27.1 RC alongside 26.5 after Lane's macOS update; added iOS 27.1 and reused the automatically created iPhone Duo simulator. Device Hub exposes Open / Partially Open / Closed posture controls.
- The first bundled build crashed because the iOS 27 SDK requires scene lifecycle adoption. Register Expo's existing scene delegate through a reproducible config plugin, retain factory creation in AppDelegate, and let the scene create the window/start React Native exactly once. Preserve existing phone/iPad orientation, splash, links and audio configuration.
- All 173 tests and the Xcode 27.1 bundled Release build pass. Duo renders the app and retains its running process across the initial fold/unfold check; the same build renders on iPhone SE and the native-landscape iPad Pro with iOS 18.4. Full audio and lifecycle regression remains manual.
- At this startup checkpoint, the inner display still used the rotated phone shell with portrait compatibility sizing. The Duo adaptation section above records the subsequent fix and fold-cycle checks.

## Larger native touch margins — October 10, 2026

- Expand Play/Stop and Audio Settings touch margins by eight points outward, limiting their facing edges to four points each so the ten-point visual gap retains a neutral lane. Pad their absolute parent and offset its anchor equally, preserving visible positions while preventing native parent bounds from clipping the added area.
- Add outward-only slop to the paired tempo/subdivision/tablet-key arrows, six-point slop to the settings close button, and room in settings row parents for the existing Tap/toggle slop and enlarged tempo-input target. Add tutorial Exit and splash Retry slop. Preserve visible geometry, hold behavior, scroll bounds, modal interception and existing large/full-row targets; no horizontal expansion across adjacent footer choices or vertical expansion across contiguous menu rows.
- All 168 tests, production web export, bundled ARM64 Android Release and iOS simulator Release builds pass. Compared every labeled button's original/current rectangle at 667 × 320 and 1600 × 900: visual dimensions/positions unchanged apart from less than 0.01 point of rounding; main audio buttons and tablet key arrows match exactly. React Native Web omits `hitSlop`, so this comparison checks layout rather than expanded browser hit areas.
- Installed/launched on the running Pixel Fold and connected Samsung. Native clicks outside the Settings rectangle and Play circle successfully opened the popover and started count-in, respectively; stopped playback afterward. Other simulators stayed closed, with their latest iOS build ready for the next testing session.

## Foldable inner-screen tablet layout and expanded lab — October 10, 2026

- Fit the tablet canvas into tablet windows at least 800 × 440 usable points, down to 80% scale. The Pixel Fold inner display now shows both necks, while its outer display and narrow tablet windows retain compact layouts. Existing full-size iPad/Android tablet geometry and phone shells are preserved. Insets, sliders and scrolling share the canvas transform.
- Reapply Android orientation policy on configuration changes and clear viewport measurements when switching physical display class. Verified live open → closed → open on Pixel Fold with the app process retained, correct tablet/phone layouts and no recurrence of the earlier black screen. Saved native captures in `docs/feature-polish/pixel-fold-{inner-tablet,outer-phone}.png`. Playback/popover continuity across folds remains a manual check.
- All 167 tests, web export and bundled Android/iOS Release builds pass. Refreshed six iOS simulators, the connected Samsung tablet and four Android AVDs. Samsung retains its fixed landscape request. See [the lab inventory and tooling limitations](docs/test-lab.md), including custom stock-Android phone profiles and pending iPhone Duo tooling.

## Android tablet landscape request and footer seam — October 10, 2026

- Reproduced the Samsung app reporting `SCREEN_ORIENTATION_UNSPECIFIED` in its maximized desktop window. The activity deliberately released the tablet lock whenever Android reported multi-window mode. Keep requesting fixed landscape for tablets in every window mode, using maximum display bounds for device identity; phones retain portrait. Keep the activity resizable and the existing window-based tablet/compact breakpoint and upright tablet gestures. Add the supported orientation-override opt-out without changing iPad configuration.
- Upgrade already generated Android activities as well as fresh prebuilds. Two regression tests exercise fresh generation, upgrading the previous multi-window policy, repeated prebuilds and manifest resizability/compatibility properties. All 165 tests pass, including existing compact-window and iPad/phone orientation checks.
- Reproduced a one-pixel blue hairline above the footer in Samsung's tall maximized window. Back the shared body/footer container with cream and paint the iPad's extra blue home-indicator band only at the bottom. Preserve all footer sizes and labels. Native updated Samsung, iPad and iPhone SE captures confirm the footer boundary and retained iPad home-bar placement: `docs/feature-polish/samsung-landscape-footer.png`, `docs/feature-polish/ipad-footer.png`, `docs/feature-polish/iphone-se-footer.png`.
- Bundled Android and iOS Release builds pass. Installed and launched the Samsung and all four iOS simulators with saved preferences retained; Pixel was disconnected. The Samsung now reports `SCREEN_ORIENTATION_LANDSCAPE` with `mLastReportedMultiWindowMode=true` and `RESIZE_MODE_RESIZEABLE`, and its full-screen landscape layout renders correctly. Lane physically turned the tablet upright/sideways and confirmed it stays locked. Existing automated resizing checks pass; interactive window resizing after this update remains a manual check. Samsung/Android desktop modes can override app orientation requests on other configurations.

Run these checks before releasing changes that affect layout, navigation, music data, or Expo dependencies.

## Active manual-test builds

Install and reopen the current bundled Release build on the available targets below after app changes; preserve each device's saved preferences. Lane expanded the lab on October 10 with small/standard iPads, a flagship-size Android phone, a Samsung-size phone, Pixel Tablet and Pixel Fold. All iOS simulators can use the universal app built in `/tmp/gna-bundled-ipad/Build/Products/Release-iphonesimulator/guitarnoteatlas.app`; Android uses `android/app/build/outputs/apk/release/app-release.apk`. See [test-lab setup and limitations](docs/test-lab.md).

| Target | Device identity | App |
| --- | --- | --- |
| iPhone Duo, iOS 27.1 | `B3B3E73F-B9E6-4F83-8EED-690D968EA85A` | `com.chrismcqueen.GuitarNoteAtlas` |
| iPhone 16, iOS 18.4 | `6FC22721-D615-459C-A2E9-D28CCFDE4B0A` | `com.chrismcqueen.GuitarNoteAtlas` |
| iPhone SE (3rd generation), iOS 18.4 | `581D67C8-78BA-4ADF-B81B-A25C055DFC9B` | `com.chrismcqueen.GuitarNoteAtlas` |
| iPhone 12, iOS 18.4 | `4C76C9C5-F0F8-4C5E-93D1-746FAF56C321` | `com.chrismcqueen.GuitarNoteAtlas` |
| iPad Pro 11-inch (M4), iOS 18.4 | `497648CB-7BFE-4972-BDE7-29C43C849A7A` | `com.chrismcqueen.GuitarNoteAtlas` |
| iPad mini (A17 Pro), iPadOS 26.5 | `476417BC-4369-48A1-A485-81AABB807F01` | `com.chrismcqueen.GuitarNoteAtlas` |
| iPad (A16), iPadOS 26.5 | `958D60F1-509A-47E5-96B7-C4532B05686C` | `com.chrismcqueen.GuitarNoteAtlas` |
| Pixel 11 Pro XL layout approximation, API 37.1 | AVD `GNA_Pixel_11_Pro_XL` | `dev.com.guitarnoteatlas` |
| Galaxy S26 layout approximation, stock Android API 37.1 | AVD `GNA_Galaxy_S26` | `dev.com.guitarnoteatlas` |
| Pixel Tablet, API 37.1 | AVD `Pixel_Tablet` | `dev.com.guitarnoteatlas` |
| Pixel Fold, API 37.1 | AVD `GNA_Pixel_Fold` | `dev.com.guitarnoteatlas` |
| Physical Pixel 4a, Android 13 | `08281JEC229228` | `dev.com.guitarnoteatlas` |
| Physical Samsung Galaxy Tab A11+, SM-X230 | `R5GL7221G8R` | `dev.com.guitarnoteatlas` |
| Physical Pixel 8, Android 17 | `3A301FDJH0044R` | `dev.com.guitarnoteatlas` |

Keep the iOS testing simulators available and refresh them alongside connected physical devices. Start Android emulators in small batches from Android Studio's Running Devices + or Device Manager; the host has 24 GB RAM and audio should be checked with only one emulator playing. An AVD name is stable; its `emulator-5554`-style adb serial can change between launches. Match it with `adb -s <serial> emu avd name` before installing. Other project simulators remain separate. Use the Xcode 27.1 RC developer directory and `/tmp/gna-bundled-duo` build for Duo, as described in the setup notes; that build also runs on the older iOS targets.

## Automated checks

```sh
npm test
npm run doctor
npm run export:web
```

## Manual matrix

| Target | Orientation | Checks | Current result |
| --- | --- | --- | --- |
| iPhone 16 Plus, iOS 18.4, Expo Go 57.0.9 | Landscape left and right | Launch, safe areas, fretboard, footer, menu, options, tutorial | Pass — 2026-09-30 |
| iPad Pro 11-inch (M4), iOS 18.4, Expo Go 57.0.9 | Landscape left and right | Launch, responsive layout, position zoom, position bars, footer, menu, options, tutorial | Pass — 2026-09-30 |
| Web export | Responsive landscape viewport | Bundle, launch, primary controls | Pass — 2026-09-30 |
| Android phone with display cutout | Landscape left and right | Launch, safe areas, fretboard, footer, menu, options, tutorial | Pixel 9 emulator launched — full manual review pending |
| Android tablet | Landscape left and right | Launch, responsive layout, position zoom, position bars, footer, menu, options, tutorial | Pixel Tablet emulator launched — full manual review pending |

## Regression checklist

- Rotate before launch and while the app is open.
- Confirm the Dynamic Island, notch, camera cutout, and system gesture area do not cover controls or notes.
- Exercise every key, scale, and fret through fret 16.
- Cycle all enharmonic footer buttons through flat, sharp, and deselected states.
- Verify Clear/Undo and All/Undo.
- Toggle scale degrees, bass mode, left-hand mode, upside-down mode, and anchor frets.
- Navigate the complete right- and left-handed tutorials and exit from several pages.
- On tablets, move the position window from the first through the last available fret and verify its full-neck highlight.
- Force-quit and relaunch to confirm saved state migration and persistence.


## Position practice player — October 6, 2026

- Automated: 61 tests pass, including every key/position in guitar and bass, grey notes below the root, enharmonic selections, missing-root fallback, loop turnarounds, one-time completion, four-click count-in timing, accompaniment-only playback, pause cancellation/resume, and overdue scheduler behavior.
- Production exports pass for iOS, Android, and web. Browser checks verify one yellow active note, compact play/pause plus visible settings, and the expandable controls. Phone overview and position layouts are checked at landscape sizes.
- Expo Doctor: 19/21 checks pass. Existing `android.edgeToEdgeEnabled` config-schema warning and newer Expo/asset/linking patch-version recommendations remain; no dependency versions were changed for this feature.
- Native simulator UI/listening checks remain pending because the Mac was locked during verification.

Before release, listen on bundled iOS and Android builds and the Expo Audio fallback. Check low bass/high guitar pitch shifting, clean turnarounds, long-running subdivision/drum synchronization, and stop/pause during loading. While playing, switch position/key/selected degrees, enter/leave mobile overview, mute notes, and change accompaniment. Verify the overview does not overwrite the saved Notes preference. Confirm settings scroll on short landscape phones and do not cover key/position navigation when collapsed. Check bass, left-hand, upside-down, and custom selections with no root; force-quit/relaunch to verify settings persistence.

### Audio regression follow-up — October 6, 2026

- User reported static during both notes and accompaniment after the position-player change. Restore the earlier renderer's natural percussion endings and source cleanup, retaining the new position sequence and octave shifting. Listening confirmation is still required; the specific cause of live-output static has not been established.
- Count-in and metronome now use a short tonal click rather than the noise-based hi-hat. The drum groove retains its cymbal sample.
- Master gain remains fixed at 0.8; guitar and percussion levels reserve headroom for the full mix, including overlapping cymbal tails. The manual Android emulators were at media volume 7/15 (phone) and 5/15 (tablet); both were raised to 11/15 without changing app behavior on physical devices.
- At that stage, all 63 automated tests and production exports for iOS, Android, and web passed. Native offline renders on iPhone 16 and Android match expected PCM at playback rates 0.5, 1, and 2 (RMS error below 0.000001, output peak below 1). This verifies decoding, pitch shifting, and envelopes; it does not verify real-time hardware output.
- Reloaded iPhone 16, iPad Pro, Pixel 9, and Pixel Tablet with the change. Metro and Android emulators run in independent user-session jobs for manual testing.
- Follow-up: tempo, subdivision and loop changes retain sounding/queued notes, applying changes to the next unscheduled event. The provider configures the running transport without pausing/restarting it. Stops, pauses and position changes use an independent 12 ms release gain. A native PCM test found `cancelAndHoldAtTime` on the existing envelope produced an abrupt amplitude drop (maximum error 0.5885); the independent release matches the expected fade within 0.0000001 on both platforms and ends in silence. Playback highlights again use React transitions.
- A six-second live iOS note/drum measurement recorded no clipped samples, peak amplitude 0.6486, and all audio events scheduled ahead of the clock. End-to-end listening confirmation remains required, especially rapid Play/Pause, tempo and subdivision changes.


### Shared clock and independent controls — October 6, 2026

- All 80 automated tests pass. Every supported subdivision uses the same 12-tick-per-beat timeline as click/drums. Ten-minute checks require identical timestamps where note subdivisions meet beats. Live tempo/subdivision changes, notes joining accompaniment, and tempo changes during count-in preserve their shared anchor.
- Production exports pass for iOS, Android, and web.
- Actual iPad Pro and Pixel Tablet provider/transport checks: Drums starts with notes disabled and the main button showing Play; Play adds notes without restarting the transport; switching to Click preserves notes; global Stop stops everything. Both recorded eight note/accompaniment events at identical timestamps and zero transport restarts during the control sequence. Android phone overview checks keep notes suppressed while accompaniment plays.
- Native guitar playback reuses the original samples. Pitch shifts and 12 ms attack / 35 ms release envelopes are prepared in PCM before scheduling; sources play at unity rate and finish naturally. A repeated Stop does not reset an already-running release to full volume. Development reload cleanup resets the audio transport so stale instances cannot survive Fast Refresh.
- Native offline renders on iPhone 16 and Android at octave rates 0.25, 0.5, 1 and 2 match prepared PCM within 0.00000004, start/end at zero, and peak at or below 0.686. These checks validate the sample data and native renderer; real-time listening remains pending for the reported artifacts.
- iPhone 16, iPad Pro, Pixel 9 and Pixel Tablet remain available for manual testing with a persistent Metro process. Test Play/Pause/Stop, independent Click/Drums, rapid tempo/subdivision changes, position changes, and a sustained mixed note/accompaniment run. Native timestamp equality does not establish that unsupported Expo Audio fallback output is sample-accurate.


### Restart from the beginning — October 6, 2026

- Main Stop now resets both native and fallback sequence progress, matching Stop / Reset. The next Play starts at the configured first note and includes the count-in when enabled. The main button label/icon now show Stop while playing.
- All 80 automated tests and iOS/Android/web exports pass. The cancellation regression now requires restarting at the first note after stopping.
- Actual iPad Pro and Pixel Tablet control checks progressed through several notes, pressed the main Stop button, verified index zero and stopped transport, then pressed Play and verified that the first scheduled guitar note matched the position's starting note. Both passed with no reported app error.


### Intermittent output investigation and idle driver — October 6, 2026

- Lane heard scratchy crackle through held scale notes. Removing extra simulators did not eliminate it. Only iPad Pro remains booted, with both Android emulator jobs stopped, at Lane's request.
- A native-decoded guitar sample exactly matches 1,052 points from its WAV on disk. Sampled real-time scale windows on iOS and Android match the scheduled prepared PCM within 0.00000004, including held notes. This verifies those captured windows, not the hardware output or every playback interval.
- A fixed scale WAV played through the iPad's standard file player with the audio-api context suspended. Lane initially heard two artifacts, then reported the same reference playing cleanly on its second and third replay. Intermittent host output trouble is a likely contributor; the specific cause remains unconfirmed. Mac output uses built-in speakers at 48 kHz, and the inspected host logs showed no explicit underrun/overload report.
- The app previously left its real-time output running after Stop. It now suspends the driver 50 ms after Stop so the short release can complete. Preparing playback cancels a pending suspension, waits for one already in progress, and resumes the context before scheduling. Live settings changes retain the running shared clock.
- All 84 tests and iOS/Android/web production exports pass. Actual iPad control checks verified running output during playback, suspended output and frozen clock after Stop, and running output after both normal and rapid restarts, with no app error.

### Select sounds, then Play — October 6, 2026

- Lane revised the controls: Click and Drums now select a mode without starting playback. Pressing the selected mode keeps it selected; Off disables accompaniment. Play starts the selected Notes/accompaniment combination, and Stop resets everything.
- All 84 tests and iOS/Android/web exports pass. Actual iPad checks verified that selecting Click/Drums stays stopped without loading, Notes-off Play starts accompaniment alone, live changes and repeated selection retain the running transport, Stop suspends output, and Notes-on Play starts notes and drums at an identical timestamp. All checks passed with no app error. Only iPad remains running for manual testing.


### Load audio behind the splash — October 6, 2026

- Mount the audio provider during startup and wait for fonts, saved global/practice settings, all 25 guitar samples and four percussion sounds, and the initial position PCM buffers before showing the app. Loading leaves the native output suspended; Play activates it and reuses the cached data. This runs even when the Audio Player option is disabled.
- All 86 automated tests pass, including suspended preload, cached first-Play reuse, and decoding failure/retry. Production exports pass for iOS, Android, and web.
- Actual cold iPad launch loaded all 29 sample buffers plus 21 prepared buffers before showing AppContent. Output remained suspended at clock zero with no playback or startup error.
- Injected delayed preloading kept the splash visible with AppContent absent; releasing the load opened the app while output stayed suspended. Injected failures in both native decoding and the fallback kept the splash visible with an error and Retry. After restoring loading and retrying, all 29 fallback player pools loaded and the app appeared with no error.
- Cold-restarted the iPad after the injected checks and confirmed its native transport again has all 29 samples loaded, output suspended at clock zero, and no startup error. Only iPad remains running for manual testing.


### Audio-clock note highlights — October 7, 2026

- Replace per-event wall-clock highlight timers with a single display-frame loop reading the native audio context clock. Use the exact scheduled source pitch/location, onset and prepared PCM duration. Delayed frames apply only the current state, rather than replaying old notes/counts. Sample endings clear the highlight; Stop cancels pending frames/events and invalidates callbacks from earlier runs.
- Remove React transitions from note/count updates so rendering is not intentionally deferred. The drawn location and MIDI pitch must both match the active note, preventing a stale guitar note from lighting a different bass pitch at the same coordinates.
- All 100 automated tests pass. New checks cover every subdivision at 240 BPM, a frozen audio clock while wall time advances, delayed frames skipping several notes, four-click count-in, early sample endings, old frame callbacks after Stop/restart, and position/tempo/mute changes at the audio boundary.
- Bundled Release builds pass for the physical Pixel 4a (Android 13, arm64) and iPad Pro simulator; web export passes. Installed and opened both updated builds past the splash. Pixel startup logs show no app crash/JS error, and its Audio Player preference persists. Both include the JavaScript and sounds locally.
- These tests verify the clock/state relationship. A screen can only update on available display frames; this installed audio API does not expose hardware output latency for route compensation. They do not establish sample-exact speaker/display synchronization or resolution of the reported crackling. Check through the Pixel's built-in speakers, then test fast subdivisions and live tempo/position/mute/Stop changes.

### Android position preview — October 7, 2026

- Reproduced stale dark fret/string clipping on the physical Pixel: dragging updated the white position window and notes while some dark lines remained at the previous position. Refresh the SVG clipping definition and its references whenever the window position or width changes, in both phone and tablet necks.
- Installed the updated bundled Release build on the Pixel 4a and verified held drags to high, middle, and low positions in both directions. Dark frets, strings, and anchor dots follow the selected window; the previous region dims correctly. Released the test gesture afterward.
- All 100 automated tests, Android/iOS bundled Release builds, and web export pass. Installed and opened the updated iPad simulator build; its overview shows the dark lines within the selected window. Android tablet visual testing remains pending.

### Settings-only audio popover — October 7, 2026

- Renamed the popover to “Audio Settings” and removed its Play/Stop and Stop / Reset buttons. The main-screen Play/Stop button remains the single playback control, with its existing reset behavior. Updated the instructions and removed unused popover playback styles/loading-label state.
- All 100 tests, web export, and bundled Android/iOS Release builds pass. Installed and opened both updated builds on the Pixel and iPad simulator. Visually checked the iPad popover: the title fits, settings remain visible, and neither playback button appears.
- Coverage follow-up: anchor the settings card to the same placement calculation as both main-screen buttons, with overhang around their bounds. Omit the underlying buttons while settings are open to prevent rounded-corner bleed and underlying taps. Browser checks at 844 × 390 and 1200 × 800 confirm both disappear while settings are open and return after closing; native iPad visual check confirms full coverage. All 100 tests, web export, and both bundled Release builds pass; updates installed on Pixel and iPad.

### Centered transport icons and count-in — October 7, 2026

- Replace font-glyph Play/Stop/loading symbols with centered vectors; use vector 1–4 numerals inside the same button during count-in. Both buttons inherit a shared 44-point height; Play is 44 × 44 with radius 22. Remove the settings countdown. Native count updates continue through the existing display-frame audio-clock loop, with upward beat numbering; the fallback applies the same numbering at its click dispatch.
- All 104 tests pass. Count-in regressions verify 1–4 at scheduled click onsets at 40/120/240 BPM, frozen audio clocks, delayed frames skipping stale numbers, clearing at the first note, and Stop/restart invalidating old count frames.
- Web export and bundled iOS/Android Release builds pass; installed both on iPad and Pixel. Phone browser measurements report both button heights as 44, Play width 44/radius 22, and zero horizontal/vertical offset between its vector canvas and button center. Browser and native iPad checks show the number in the button, followed by Stop; stopping restores Play. The settings countdown is absent. Display refresh and hardware output latency still bound absolute audible/visual synchronization.

### Compact Audio Settings labels — October 7, 2026

- Removed the bottom instructions and conditional overview/empty-selection/notes-off helper messages. Kept “Accompaniment” directly above Off/Click/Drums, with a compact gap. Actual playback errors still appear when present.
- All 104 tests, web export, and bundled Android/iOS Release builds pass. Native iPad visual check confirms the label order and shorter card without helper text.

### Audible tap tempo — October 7, 2026

- Tap Tempo's touch-down handler plays the existing cached metronome click on every press, including the first tap. Native playback uses an immediate one-shot on the existing audio context without starting/re-anchoring practice or changing count/highlight state. Idle output resumes for the click and suspends after it finishes; repeated taps extend that lifetime. Stop/close invalidate taps waiting for activation. The Expo Audio fallback uses the existing click player pool.
- All 108 tests, web export, and bundled iOS/Android Release builds pass. New regressions cover immediate cached-click scheduling, idle resume/suspend, repeated taps, unchanged active clock/count-in, and Stop during activation. Native iPad UI checks exercise first/repeated taps, retain tempo detection, and show no playback error; practice remains stopped afterward. Physical-device listening confirmation remains a manual check.

### Music-font subdivision notation — October 7, 2026

- Replace fraction labels with the already loaded Opus Text font's stemmed sixteenth, eighth, quarter, and half notes. Dotted values use its augmentation dot; the eighth-note triplet pairs the eighth note with its notation numeral 3. Keep readable note names in accessibility labels and all existing durations/order unchanged.
- Inspected the bundled font's actual glyphs with Core Text and verified half, dotted-half, eighth-triplet, and sixteenth rendering in the bundled native iPad settings card. Restored the previous half-note setting and left playback stopped.
- All 108 tests pass; web export and bundled Android/iOS Release builds pass. Installed and opened the updated builds on the physical Pixel 4a and iPad simulator. Android subdivision visual checks remain manual.

### Neck-style count-in digits — October 7, 2026

- Replace custom stroked numeral paths with the same DegreeLabel component and bundled Basic Manual font used inside neck note circles. Render at natural font proportions in the existing square icon canvas; per-digit positions center the actual ink bounds measured from the bundled font at size 24.
- Native iPad playback check shows the new count-in numeral centered in the circular button, matching neck digits. Stop resets the control to Play. Existing audio-clock count timing is unchanged.
- All 108 tests pass. Web export and Android/iOS bundled Release builds pass; updated builds installed and launched on the connected Pixel 4a and iPad simulator. Android count-in visual confirmation remains manual.

### Fixed Audio Settings header and body scrolling — October 7, 2026

- Keep the title/close row outside the ScrollView, non-shrinking and opaque. Allow only the settings body to shrink inside the screen-constrained card; preserve its natural content height when space is available. The body clips its scrolling contents below the header and accepts control taps while the tempo keyboard is open.
- At 667 × 320 in the browser, the body has 270 points of content in a 190-point viewport. Scrolling reaches Root start/Lowest note, while the close button stays exactly at x=16/y=54 before and after scrolling. At 1200 × 800 the body fits naturally at 270 points with no overflow.
- All 108 tests pass; web export and bundled Android/iOS Release builds pass. Installed/launched the iPad build and checked that its compact settings layout remains intact. The physical Pixel was disconnected during installation; its APK is built but device update/native short-phone verification remains pending.

### Fixed subdivision fractions and smaller glyphs — October 7, 2026

- Restore 1/16, 1/8T, 1/8, 1/8., 1/4, 1/4., 1/2, and 1/2. beside their notation symbols. Text occupies a fixed 42-point slot; the glyph canvas occupies a fixed 28-point slot. Reduce the note font from 30 to 18 points and keep its origin/baseline fixed at x=3/y=28. Place dots/triplet numerals separately so they never recenter the note.
- Browser checks cycle all eight values at 844 × 390. Every fraction slot stays at x=166/y=170 (42 × 22), and every glyph canvas stays at x=208/y=162 (28 × 38), with unchanged note origin/baseline. Bundled native iPad check confirms the smaller symbol and fraction pair; a clean relaunch was needed before the new display appeared.
- All 108 tests pass; web export and bundled Android/iOS Release builds pass. Installed and reopened the latest build on both the reconnected Pixel 4a and iPad simulator. Android subdivision visual confirmation remains manual.

### Stacked subdivisions, note grouping, and Android scroll sizing — October 7, 2026

- Stack each fraction above a 16-point music note in a fixed 74 × 42 slot. The label occupies 74 × 18 and the glyph canvas 30 × 24; dots and triplet numerals keep a separate fixed origin. Move Root start/Lowest note immediately below Notes/Loop/Count in, above Accompaniment.
- Clamp the settings card to the usable rotated native window, rather than Android's physical screen dimensions. Give the ScrollView an explicit viewport height, with Android nested scrolling enabled and eight points of bottom padding. Keep the 38-point header outside the scrolling body.
- At 667 × 320, the browser body contains 280 points in a 190-point viewport. Scrolling reaches the complete Off/Click/Drums row at offset 90, with the close button still at x=16/y=54. All eight fractions keep x=164/y=162 (74 × 18), and their glyph canvases keep x=186/y=180 (30 × 24).
- All 108 tests, web export, and bundled Android/iOS Release builds pass. Updated builds installed/launched on the physical Pixel 4a and iPad simulator. Pixel screenshot confirms stacked notation and the new grouping. Native Pixel swipe confirmation remains pending: the Android Studio mirror could be observed, but desktop UI automation could not reliably target its touch surface.

### Settings button optical height — October 7, 2026

- Reduce only the collapsed settings button from 44 to 40 points high, retaining its 38-point width and centered mixer icon. The trigger row vertically centers it beside the unchanged 44-point Play circle.
- At 844 × 390 in the browser, Play measures 44 × 44 at y=50 and Settings measures 38 × 40 at y=52. Both centerlines are y=72; the settings icon center exactly matches its button center (77, 72).
- Web export and bundled Android/iOS Release builds pass. The generated Android Studio Java 25 daemon override was moved out of the project to restore the existing Java 17 build. Updated bundled builds installed/launched on Pixel and iPad.

### Phone overview playback hint — October 7, 2026

- Add a small, two-line phone-only hint directly beneath Audio Settings: “Select a position to play notes. Full neck view plays accompaniment only.” Use the same phone/tablet breakpoint as playback. Keep the hint at the top of the scrolling body so the fixed header stays compact.
- Browser check at 844 × 390 confirms both lines fit without wrapping further. At 667 × 320 the full Off/Click/Drums row remains reachable by scrolling while the close button stays at y=54. The hint is absent at the 1200 × 800 tablet breakpoint.
- Web export and Android/iOS bundled Release builds pass; current builds installed/launched on Pixel and iPad.

### Accelerating hold controls — October 7, 2026

- Add hold-to-repeat to both subdivision arrows and share gradual acceleration with key, position and tempo buttons. Repeat begins after a 420 ms hold, then uses 150 ms intervals, 100 ms after one second of repeating, and 80 ms after 2.2 seconds. Every new hold starts slowly.
- Extract the repeat gesture/timer state into a shared controller. Release/cancellation cancels its timer; cancelled holds cannot suppress the next tap or respond to late long-press events. Disabled controls, closing audio settings and hook unmount cancel pending repeats. Tempo and subdivision actions stop at their limits.
- All 113 automated tests pass. New regressions cover a single short tap, progressive acceleration and speed cap, no extra step on release, reset cadence for a new hold, cancellation followed by a working tap, late long-press cancellation, and holding toward both subdivision endpoints.
- Browser UI checks confirm one-step subdivision taps, disabled shortest/longest arrows, and selecting back away from an endpoint. Web export and bundled Android/iOS Release builds pass; updated builds installed/launched on Pixel and iPad for manual hold-feel testing.

### Rotation-aware vertical-only Audio Settings scrolling — October 8, 2026

- The native root remains portrait while the canvas turns 90 degrees clockwise. Native page coordinates therefore map physical X to negative app Y and physical Y to app X. Replace native gesture recognition with an app-vertical-only PanResponder that explicitly drives the ScrollView's Y offset with X fixed at zero. Unrotated Android tablet windows use their ordinary Y axis; web retains ordinary vertical scrolling.
- Disable competing native and ScrollView pan recognition in native builds. Capture only drags over six points whose app-vertical movement dominates, preserving taps/holds on controls. Clamp the offset to the content extent and clamp again when the viewport height changes. Fit both content and viewport to 100% panel width, hide horizontal indicators, and disable bouncing.
- All 117 tests pass. New regressions cover rotated iOS/Android up/down gestures, app-horizontal rejection, top/bottom clamping, tap slop, unrotated tablet coordinates and fitting content.
- At 667 × 320 in the browser, viewport and content widths both measure 260 points; 312 points of content scroll through a 190-point body to reach the full Off/Click/Drums row. Header stays fixed. A native iPhone SE diagnostic confirms real content overflow of 62.75 points; automated desktop drags deliver touch-start/tap events but no touch moves, so they cannot establish native swipe success. Temporary diagnostics were removed and the temporary simulator shut down. Pixel manual swipe confirmation remains requested.
- Clean web export and Android/iOS bundled Release builds pass. Updated final builds installed/launched on the reconnected Pixel and iPad for manual testing.

### Audio Settings gutter, compact header, and centered phone heading — October 8, 2026

- Replace the platform overlay scroll indicator with a three-point thumb in the card’s existing right padding. Derive its size and position from viewport/content height and the same clamped scroll offset; omit it when content fits. Preserve the rotation-aware gesture mapping and full-width controls.
- Reduce the fixed header to 32 points plus a six-point gap; the close target retains three-point hit slop. Remove the tablet Tempo row’s additional top margin. The phone hint stays at the top of the body. At 1200 × 800, Tempo begins six points below the header; existing 38-point step buttons remain unchanged.
- Remove the Audio-mode left margin from the phone key heading. Center it in a full-width 88-point row with absolute key arrows and symmetric reserved side lanes. Fit font size/letter spacing to available width. At 667 × 320 its center stays x=333.5 with Audio both enabled and disabled; at 568 × 320 its center is x=284. The settings button ends at x=96 and the previous-key target starts at x=96, with no overlap.
- At 667 × 320, the 260-point-wide body holds 312 points of content in a 200-point viewport. It reaches Off/Click/Drums at offset 112 while the close button remains at y=54. The body ends at x=276 and the thumb occupies x=283–286, entirely outside the content.
- All 117 tests, web export, and final bundled Android/iOS Release builds pass. Updated iPad build installed and launched. Pixel installation currently waits for the device’s Play Protect security-check prompt; manual native swipe confirmation remains pending.

### Matching phone heading centerlines — October 8, 2026

- Replace the top scale title’s unequal left/right control margins with a symmetric inset based on the wider Menu/Options region plus its 12-point hit slop. Apply this on both Android and iOS, including uneven safe-area edges. Retain the existing font fitting and title clipping.
- Anchor the phone key-center text absolutely at 50% of the full-width row, offset by half its own width. Keep key arrows independent and preserve the existing symmetric safe-area treatment and Audio-mode-independent layout.
- At 844 × 390, both MAJOR SCALE and KEY CENTER - C text boxes measure at x=422 with Audio enabled and disabled. Browser screenshot confirms visible matching centerlines and clear navigation controls.
- All 117 tests, web export, and Android/iOS bundled Release builds pass. Refreshed iPad bundled build installed/launched. Latest Android APK is built; the physical Pixel continues to show the Play Protect security-check dialog blocking installation, so updated native phone alignment remains a manual check once dismissed.

### Overview-only hint and shared vertical step controls — October 8, 2026

- Read the current phone overview/position state for the Audio Settings hint. Display it only in full-neck overview; remove it and the extra margin before Tempo in a selected position. Tablets continue to omit the hint.
- Extract the existing tablet-key triangle pair into shared VerticalStepButtons with its original 44 × 30 targets and 28 × 24 arrows. Reuse the pair in Tempo and Subdivision, grouped together to the left of fixed value slots, preserving tap and accelerating-hold handlers. Disable controls at tempo/rate endpoints. Up increases tempo or selects a shorter/faster rate; down decreases tempo or selects a longer/slower rate.
- Browser checks at 667 × 320 verify the hint appears in overview, is absent after selecting a position, and returns on tapping back to the overview. Up changes Tempo 100 → 101 and dotted-half → half; down restores both values. The longest-rate arrow is disabled at its endpoint. At 1200 × 800, tablet key arrows still step C → C#/Db → C and the settings hint remains absent.
- Phone content and viewport widths remain 260 points. With the overview hint, 352 points of content scroll through a 200-point body to offset 152, reaching the complete Off/Click/Drums row with the header fixed. The indicator remains in the right gutter. A zoomed phone screenshot confirms the new controls and absence of the overview disclaimer.
- All 117 tests, web export, and Android/iOS bundled Release builds pass. Updated iPad build installed/launched; The earlier Pixel installation completed after its prompt cleared; installing this latest bundled update triggered a new Play Protect prompt and awaits dismissal. Hand occlusion and native swipe feel remain manual checks.

### Independent mixer volumes and centered audio controls — October 8, 2026

- Add separate persisted Notes/Accompaniment levels, clamped to 0–100% with 100% defaults for existing saved settings. Paired arrows step by 5% with shared accelerating holds and disabled endpoints. Count-in and Tap Tempo clicks use accompaniment volume.
- Route native guitar/percussion release gains to independent mixer buses, retaining the existing PCM and master mix. Mixer-only updates bypass playback preparation/reconfiguration and apply live 20 ms gain ramps; rapid updates continue from the interpolated current level. Initialize the buses from loaded settings before the first tap. The fallback scales each source and updates loaded players independently.
- Center the complete 88-point button group under Menu’s text center on phone/tablet. In phone overview, render its absolute controls inside the key row for exact shared vertical centering. Report that logical row position separately to anchor the global settings card. Use 44-point-wide key targets and symmetric space around the centered heading to preserve clearance.
- Use the theme’s grey border and uppercase TEMPO/SUBDIVISION/ACCOMPANIMENT labels. Give tempo text fields/labels/BPM matching 24-point line boxes without native font padding, centered with Tap and the paired arrows. Preserve fixed fraction/glyph slots.
- At 667 × 320, both audio buttons and key arrows share y=60.640625. The complete group spans x=65–153 with center x=109, matching Menu text x=109; the previous-key target starts at x=161. The settings body remains 260 points wide with no horizontal overflow; 492 points of content scroll through a 211-point viewport to offset 281, reaching accompaniment volume with its value ending at y=266.
- At 844 × 390, Tempo label, Tap, arrow-pair center, number, and BPM all measure y=169. Subdivision label, pair center, and stacked value all measure y=239. Browser checks verify Notes 100 → 95% independently of Accompaniment 100 → 90%, retention after reload, and restoration to defaults. Tablet settings show both controls and the grey border.
- All 122 tests, web export, and final Android/iOS bundled Release builds pass. New regressions cover default/clamped saved levels, independent note/percussion/click scaling, mixer-only versus musical changes, native source routing, unchanged clock/voice/cache state, and interpolated rapid ramps. Final builds installed/launched on physical Pixel and iPad simulator. Native listening/hold/scroll feel remains a manual check.

### Bass position band alignment — October 8, 2026

- Compared committed `StringView.m` and `FullStringView.m` at released reference `4113b24`. Both apply the 2.1 bass multiplier to the vertical inset before computing band height. The zoom renderer passed the unscaled inset, cutting bands short; the overview applied the old band's Y coordinate to a different fixed string origin, moving it below the upper string.
- Pass the adjusted zoom string inset. Translate overview bands with the current string origin while preserving the released 1.3 gap / 2.1 inset proportions and upper/lower overhang. Keep all horizontal fret coordinates unchanged.
- All 124 tests pass, including coverage of green/purple/yellow across phone/tablet spans and both string orientations. Browser checks at 1200 × 800 and 844 × 390 confirm full-neck and zoom alignment; yellow covers two strings, purple three and green four. Left-handed and upside-down checks pass. Screenshots are saved in `docs/pr-51/bass-highlights-tablet.png` and `docs/pr-51/bass-highlights-phone.png`.
- Web export and Android/iOS bundled Release builds pass. Updated builds installed/launched on physical Pixel and iPad simulator.

### Flat audio buttons and lighter border — October 8, 2026

- Remove all shadow properties and Android elevation from the shared main-screen audio trigger style. Change the Audio Settings card border to the existing light grey `#C8CCCF`.
- At 844 × 390, browser visual verification confirms flat Play/Settings buttons; computed Play shadow is `none`, and the popover border is `rgb(200, 204, 207)`. Web export and Android/iOS bundled Release builds pass. Updated builds installed/launched on Pixel and iPad simulator.

### Audio Settings header clearance — October 8, 2026

- Move the card anchor down six points and clamp it below the shared header bottom plus six points. Preserve the replacement of both main-screen audio buttons and recalculate the bounded scrolling body for the reduced height.
- Browser checks at 667 × 320 and 1200 × 800 show card tops at y=44 and y=57, respectively, six points below each header. Neither audio trigger is rendered while settings are open. Web export and Android/iOS bundled Release builds pass; iPad build installed/launched. Pixel update awaits its Play Protect prompt dismissal.

### Wider audio-button gap — October 8, 2026

- Increase the gap between the 44-point Play and 38-point Settings buttons from six to ten points. Use a shared 92-point group width for Menu centering and the phone key-arrow reserve.
- At 667 × 320, the group spans x=63–155 with center x=109; Play ends at x=107, Settings begins at x=117, and the previous-key target begins at x=163. Both buttons retain the same vertical center and eight points of key-arrow clearance. Visual checks at 844 × 390 pass. Web export and Android/iOS bundled Release builds pass. iPad installed/launched; latest Pixel installation awaits the existing Play Protect prompt.

### Audio-taper volume sliders — October 8, 2026

- Replace both volume arrow pairs with full-width, flat sliders: four-point tracks, 20-point circular thumbs, 44-point gesture targets, dB readouts and an exact Mute endpoint. Labels and values sit above the tracks.
- Use the continuous gain curve `position ** (log(0.1) / log(0.5))`: half travel is −20 dB, quarter travel is −40 dB, zero is silent and full travel is unity. Invert the curve for existing persisted linear gains so their audible levels remain unchanged. Keep the independent native 20 ms ramps and mixer-only update path.
- Map physical drag deltas through the same portrait-shell rotation as settings scrolling. Thumb grabs retain their position, track taps move to the selected level on release, vertical swipes can transfer to settings scrolling, and horizontal drags retain control. Provide native increment/decrement accessibility actions and web keyboard arrows/Home/End with slider value semantics.
- All 128 tests pass, including taper endpoints/midpoint, monotonicity, saved-level round trips, precise low levels, inset/clamped taps, rotated/unrotated horizontal gestures and vertical scroll direction. Web checks verify midpoint taps at −20 dB, independent accompaniment mute, keyboard adjustment, retention after reload and restoration to full volume. At 667 × 320, focusing the accompaniment slider scrolls it fully into view at y=240–284 while the header stays fixed; its 260-point width fits the body. Tablet screenshot saved in `docs/pr-51/tapered-volume-sliders.png`.
- Web export and Android/iOS bundled Release builds pass. Final builds installed/launched on physical Pixel and iPad simulator. Native slider drag/scroll feel and listening remain manual checks.

### Matching Notes section labels — October 8, 2026

- Add NOTES immediately above the note controls, using the same centered label styling and six-point control gap as ACCOMPANIMENT. Shorten the note slider's visual label to VOLUME; keep its Notes volume accessibility name.
- Tablet browser verification confirms the requested labels and grouping. Web export and Android/iOS bundled Release builds pass; updated builds installed/launched on Pixel and iPad simulator.

### Bold left-aligned audio section labels — October 8, 2026

- Set the shared NOTES/ACCOMPANIMENT label style to weight 700 and left alignment. Tablet browser checks confirm both start at x=16 with computed weight 700 and left alignment. Web export and Android/iOS bundled Release builds pass; refreshed builds installed/launched on Pixel and iPad simulator.

### Unified Audio Settings label typography — October 8, 2026

- Give TEMPO, SUBDIVISION, NOTES, ACCOMPANIMENT and both VOLUME labels one shared style: 14-point system font, weight 700, black, left aligned and a 24-point line height. Keep row sizing and section margins separate from typography.
- Tablet browser checks confirm identical computed font family, size, weight, color and alignment for all six labels. Compact-phone SUBDIVISION fits its 124-point slot without overflow. Web export and Android/iOS bundled Release builds pass; updated iPad installed/launched. Pixel update awaits its security-check prompt.

### Balanced accompaniment and numeric volumes — October 8, 2026

- Calibrate notes to 0.75, click to 0.85, kick to 0.8, snare to 0.75 and hi-hat to 0.16, with a shared 0.6 master gain. Apply the same constants to native PCM playback and fallback players. Note level stays consistent across accompaniment modes. No sample assets or clock scheduling changed.
- Actual bundled PCM regression checks place click/kick/snare peaks within 4 dB of every guitar sample. A conservative absolute-sample sum, including hi-hat tails from the previous beat and the maximum guitar amplitude, stays below 0.92 at every supported integer tempo (40–240 BPM). This verifies normal scheduled mix headroom; physical-device loudness and artifact listening remain manual checks.
- All 130 tests, web export, and Android/iOS bundled Release builds pass. Browser checks verify plain 0, 50 and 100 readouts, independent slider values, and a computed zero-width panel border. The musical taper and saved linear gains remain intact; half travel still gives −20 dB. Screenshot: `docs/pr-51/balanced-audio-settings.png`.
- Updated bundled builds installed and launched successfully on physical Pixel 4a and iPad Pro simulator.

### Subdivision within Notes — October 8, 2026

- Move Subdivision below Root start/Lowest note and directly above Notes Volume. Tempo remains above Notes because it controls the shared clock. Preserve the existing arrow controls and hold behavior while alternative control designs are discussed.
- Web export and Android/iOS bundled Release builds pass. Browser checks at 1200 × 800 verify Notes → note toggles → start mode → Subdivision → Notes Volume ordering. At 667 × 320 the relocated shorter-subdivision button changes dotted half to half; focusing Notes Volume scrolls its entire 44-point target into view (y=173–217, width=264). Screenshot: `docs/pr-51/notes-subdivision.png`.
- Refreshed bundled build installed/launched successfully on the iPad simulator.

### Fixed phone overview/zoom header — October 8, 2026

- Anchor the phone practice heading and key arrows to one 56-point row immediately beneath the blue bar. Move the audio pair into the existing fixed overlay for both views; remove measured overview-center state and the inline audio copy. The 44-point Play circle starts six points below the blue header; title, arrows and both audio buttons share its centerline. Preserve neck layout space independently of the header.
- Use the same screen-centered, 38-point text row for Key Center and zoomed position names. Zoom names use the empty key-arrow lanes to stay readable on smaller phones without moving their center.
- At 844 × 390, both views put Play at x=63/y=44 and the title center at x=422/y=66. At 667 × 320 the title center remains x=333.5/y=66, Play remains x=63/y=44, and the previous-key target is x=163/y=38/44×56 with eight points of clearance from Settings. At 568 × 320 both heading centers are x=284/y=66; the longest position title fits its 242-point slot (text width 237.23). At 844 × 390 that title fits its 430-point slot (text width 421.55).
- Settings still opens six points below the blue bar, hides both audio buttons, and closing restores Play to y=44. Screenshots: `docs/pr-51/phone-header-overview.png` and `docs/pr-51/phone-header-zoom.png`. All 130 tests, web export and final Android/iOS bundled Release builds pass. Updated iPad build installed/launched.

### Phone header spacing midpoint — October 8, 2026

- Lower the shared phone practice row by three points, halfway back from the previous six-point rise. Title, key arrows and audio controls move together in overview and zoom; keep the popover anchored to the actual blue-header bottom independently of this row offset.
- At 844 × 390 both titles center at x=422/y=69, and Play remains x=63/y=47 in both views. At 667 × 320 both titles center at x=333.5/y=69. The Play circle now leaves nine points below the blue bar; neck placement stays intact. Refreshed overview/zoom screenshots in `docs/pr-51/phone-header-overview.png` and `docs/pr-51/phone-header-zoom.png`. Web export and Android/iOS bundled Release builds pass.

### Always available Audio Player — October 8, 2026

- Always mount AudioTrigger and AudioPopover. Remove the Enable Audio Player menu item, switch handling, disabled startup default and provider effect that stopped/closed audio when the old preference was off. Legacy saved flags no longer control visibility or transport. Preserve audio settings, manual Play/Stop, splash preloading and existing clock/mixer behavior.
- Browser upgrade check: on the previous build, turn Audio Player off through Options and confirm both audio controls disappear. Reload the new build at the same origin; both controls return without toggling a preference. Options no longer contains an Audio Player item, and Audio Settings opens/closes normally. Screenshots: `docs/pr-51/always-audio-home.png` and `docs/pr-51/always-audio-options.png`.
- All 130 tests, web export and Android/iOS bundled Release builds pass. Updated builds installed/launched on physical Pixel 4a, iPhone 16 simulator and iPad Pro simulator.

### Samsung tablet Menu label — October 9, 2026

- Reproduced `MEN` / `U` wrapping on the physical SM-X230 tablet with its existing system font scale of 1.15 and density of 240 dpi. The Menu label had a fixed width but no single-line constraint or fitting behavior.
- Menu now stays on one line and fits its existing label width. The button hit area, label center, and audio-button alignment stay unchanged; the tablet's font-size preference remains untouched.
- All 130 tests pass. Android and iOS bundled Release builds succeed; the iPhone 16, iPhone SE and iPad simulators were refreshed. Native iPad screenshot confirms Menu remains on one line. The Pixel is disconnected. Samsung installation and launch succeeded after its Play Protect prompt was dismissed. Native before/after screenshots confirm Menu stays on one line at the same 1.15 system font scale, with its center unchanged above the audio controls; see `docs/pr-51/samsung-menu-before.png` and `docs/pr-51/samsung-menu-fixed.png`.

## Adaptive tablet windows and bass fingering — October 9, 2026

- All 138 tests pass, including upright tablet-window resizing, portrait phone/iPad shell parity, safe areas beneath Android captions/system bars, scaled gesture coordinates, footer width, tablet body allocation and finger-label clearance for four/six strings at tablet/compact sizes.
- Bundled Android arm64 Release and universal iOS simulator Release builds pass; web export passes. Samsung SM-X230 is Android 16/API 36.1, 1200 × 1920 at 240 dpi, with system font scale 1.15.
- Verified bass zoom on the physical Samsung in full-screen landscape and upright portrait desktop windows, including floating-window resizing. Finger labels remain below the fourth string and inside the canvas; the footer fits narrow windows and selection survives resizing. Full-screen proof is in `docs/pr-51/samsung-bass-adaptive.png`.
- The Samsung desktop window manager reports multi-window mode even for maximized windows and ignores app orientation requests. A full-screen view is usable after turning the device sideways; do not claim the application can force a lock when the window manager overrides it.
- Upright Android tablet settings use native vertical scrolling; rotated phone/iPad canvases retain the existing mapped scroll responder. Verify touch feel on the physical device, especially very small scaled windows.
- Refreshed Samsung, iPad Pro M4, iPhone 16 and iPhone SE bundled builds. Pixel was disconnected. iOS startup/layout smoke checks pass; this does not certify iPadOS 26 Windowed Apps, which remains disabled by the existing native full-screen configuration.
- Android Studio generated a local Java 25 daemon setting while opening its device mirror. The bundled build uses Java 17; the ignored local daemon setting was corrected to 17.
- Phone practice necks now fit the body below the fixed practice row and above the footer; small-window key headings shorten before clipping. Tests cover 568 × 320, iPhone SE-sized and modern phone-sized canvases.
- Final native captures confirm iPhone SE bass overview, iPhone 16 guitar overview and iPad guitar zoom clear navigation. Compact bass zoom in the small Samsung floating window keeps finger labels visible; see `docs/pr-51/samsung-bass-window.png`. Samsung settings open and fit horizontally, but mirror drags did not establish touch scrolling; a hands-on scroll check remains.

## Phone safe areas and footer glyph bounds — October 9, 2026

- Remove the hard-coded 59-point Menu and 84-point Options phone margins. Both controls now use actual reported safe areas, with equal 100-point phone targets. The audio pair follows Menu; the scale title reserves symmetric space for navigation and hit slop.
- At iPhone SE's 667-point width and zero side insets, Major Scale retains its 58-point Blackout font and intentional vertical crop. Native SE overview and zoom checks confirm the title stays centered, controls clear the practice heading, and the footer is fully visible.
- Replace the footer's fixed-height, downward-shifted native scale-degree text with the existing vector DegreeLabel renderer. Center digit ink inside separate single/stacked lanes; preserve the existing degree-selection handlers. Native SE checks confirm b2 selection/deselection and stacked accidental labels render without clipping. Footer container/buttons do not shrink into the neck layout.
- All 139 tests pass, including SE/Pixel/modern-iPhone navigation-safe-area cases. Web export and Android/iOS bundled Release builds pass. Updated builds installed/launched on physical Pixel 4a and Samsung Tab A11+, plus iPhone SE, iPhone 16 and iPad Pro simulators.
- Pixel native overview confirms edge spacing and complete footer labels; modern iPhone native capture retains notch/home-indicator clearance. Samsung capture confirms the updated compact floating window opens with its complete footer. Proof: `docs/pr-51/iphone-se-bounds-fixed.png` and `docs/pr-51/pixel-bounds-fixed.png`.

### Audio Settings left-edge gap

- Clamp the card's left position to at least six canvas points instead of zero, matching its minimum gap below the header. Preserve the existing Menu/audio anchor when it gives a larger inset.
- Android/iOS bundled Release builds pass; refreshed Samsung, Pixel and all three iOS simulators. Physical Samsung windowed/maximized and immersive full-screen checks confirm left clearance. Full-screen capture shows nine physical pixels (six points at 240 dpi) between both the left edge and header: `docs/pr-51/samsung-popover-left-gap.png`.

### Menu covers audio controls during transitions

- Keep AudioTrigger mounted when the scale menu opens. Put Menu/Header in a shared overlay above the independently rendered audio controls, retaining the Options drawer's matching viewport transform. Disable audio touch/accessibility targets while the menu is open; Audio Settings still replaces its trigger pair separately.
- All 139 tests and Android/iOS bundled Release builds pass. Refreshed physical Samsung/Pixel and SE/iPhone 16/iPad simulators. Native Samsung menu open/close and subsequent Audio Settings access work; SE Options still scales the header, neck and audio controls together.
- Recorded the native SE menu transition and decoded its closing frames. At 37.970 seconds the menu covers both controls; at 37.987 seconds only their lower edges are revealed; at 38.003 seconds the controls are fully revealed below the menu edge. Proof frame: `docs/pr-51/menu-closing-audio-cover.png`. This verifies actual animated occlusion rather than delayed show/hide timing.

### Android Menu/audio edge spacing

- Add 24 logical points beyond Android's reported left safe area, shared by the tablet Menu and phone navigation helpers. Audio controls and their anchored popover follow Menu; the phone heading reserves symmetric clearance while retaining its screen midpoint. iOS offsets are unchanged.
- All 140 tests pass, including Android edge clearance, Menu/audio alignment, title reservation and unchanged iOS navigation. Android arm64 and universal iOS simulator Release builds pass. Refreshed physical Samsung/Pixel and all three iOS simulators.
- Native Samsung tablet zoom and Pixel phone overview captures confirm the additional edge space and centered Menu/audio pair. Samsung Menu still covers the controls; Audio Settings opens at its shifted anchor on both Android devices and closes normally. Proof: `docs/pr-51/samsung-menu-spacing.png` and `docs/pr-51/pixel-menu-spacing.png`.

### Matching Android Options spacing

- Mirror Menu's visible center for the Android Options dots. Tablet Options uses a 55-point center offset matching Menu's label, while compact layouts use 50 points on each side. Clear the actual dots from right-side cutouts instead of adding the whole touch target beyond the inset; preserve iOS offsets.
- All 140 tests pass, including Pixel-style asymmetric safe areas and unusually large cutouts. Bundled Android/iOS Release builds pass; all five test devices are refreshed. Native captures confirm matching center distances on Samsung and Pixel: `docs/pr-51/samsung-menu-options-symmetry.png` and `docs/pr-51/pixel-menu-options-symmetry.png`.

### Matching Menu/Options on both platforms

- Apply the shared Menu/Options side inset to iOS as well as Android, including the tablet label-center correction. Keep the established Menu positions on SE, iPhone 12, iPhone 16 and iPad; mirror Options from the opposite edge. An unusually large right cutout moves both centers together, preserving symmetry and dot clearance.
- All 141 tests and Android/iOS bundled Release builds pass. Refreshed both physical Android devices and all four iOS simulators, including the newly added iPhone 12 (iOS 18.4, `4C76C9C5-F0F8-4C5E-93D1-746FAF56C321`).
- Native SE/iPhone 12/iPhone 16 overview and iPad zoom captures confirm matching center distances. iPhone 16 overview-to-zoom keeps navigation fixed; the moved Options target opens/closes its drawer correctly. Proof: `docs/pr-51/iphone12-menu-options-symmetry.png` and `docs/pr-51/ipad-menu-options-symmetry.png`.


### Android section-specific cutout clearance — October 9

- Added a local Android Expo module reporting window-relative cutout rectangles and visible system bars. Map them through the canvas transform before computing independent navigation, body, footer and overlay clearance; update on layout and foreground changes. The iOS fallback is unchanged.
- The Pixel reports a 136 × 136 physical-pixel corner rectangle (49.45 logical points), mapping to the lower-left footer in the clockwise portrait shell. Its normal centered footer already has 49.45 points of outer whitespace. Preserve full 100-point action buttons and shift the whole row only six points to retain the six-point camera gap. Do not trim Clear or move unrelated rows.
- All 147 tests pass. Regressions cover the Pixel transform/minimal shift, centered/opposite-corner and multiple cutouts, uncut/iOS fallbacks, scaled/letterboxed tablet windows, existing footer whitespace, right-side collisions and scaling only when required. Web export and bundled Android/iOS Release builds pass.
- Installed and launched on physical Pixel/Samsung and SE/iPhone 12/iPhone 16/iPad simulators. Pixel Clear/Undo restores the original scale; native capture confirms the reduced footer movement and normal Menu/audio/neck geometry. Settings remains anchored and ends above the reported camera rectangle; Android Studio mirror automation did not verify the scroll gesture, so native swipe feel remains a manual check. Samsung's full-screen tablet layout remains intact. The iPhone 12 capture is byte-identical to its approved pre-change capture.
- Proof: `docs/pr-51/pixel-cutout-clearance.png`. Screenshots do not render the physical camera hole; clearance is checked against Android's reported bounds.


### Position swipe leaving/re-entering the neck — October 9

- Both overview components now share one gesture handler. Anchor the first neck-local touch and use subsequent page-coordinate deltas, with the inverse canvas transform. Android can re-hit-test another native view outside the neck and change `locationX/Y`; those changing local coordinates no longer drive selection.
- Ignore points outside either axis while retaining the last target. Keep responder ownership for re-entry. Phone release commits the last valid preview; tablet live selection persists. Real responder termination retains the existing phone cancellation behavior. Use actual measured view bounds and keep SVG children out of touch targeting.
- All 150 tests pass. New regressions exercise all four exits, re-entry and continued movement in phone/tablet dimensions and both handedness modes; rotated/unrotated and scaled screen-coordinate movement with deliberately unrelated local coordinates; rendered-size hit testing, boundaries and invalid points. Web export and Android/iOS bundled Release builds pass.
- Updated and launched physical Pixel/Samsung and SE/iPhone 12/iPhone 16/iPad simulators. Native iPad tapping selects the expected position. Desktop mirror held-drag automation did not produce reliable movement, so full native leave/re-entry verification remains manual: hold on the neck, drag out above/below/left/right, move horizontally while outside, re-enter at a different fret, continue swiping, then release outside. Confirm the last valid highlight persists outside and mobile opens that position on release. Repeat on iOS/Android phones/tablets, including a scaled Android tablet window.


### Responsive title/audio row and neck clearance — October 9

- One shared layout now places phone/tablet audio controls and practice title, with phone key arrows on that same centerline. Header gaps grow gently within 6–18 points on phones and 12–26 on tablets. A separate 20-point minimum row-to-neck gap adds 12 points of breathing room over the initial responsive revision. Neck sizing reserves the row/gap/footer before distributing body space.
- All 153 tests pass. Regressions cover bounded gaps, short/large phone/tablet windows, safe areas, complete body budgets, bass/guitar finger-label bounds, and minimum control-to-neck clearance. Web export and Android/iOS bundled Release builds pass.
- Browser checks at phone/tablet and shortest supported sizes confirm fit. At 851 × 392, overview and zoom both measure Play at x=4.121/y=60.547 (43.994 square), Settings at x=58.115/y=62.539, and title at x=210.625/y=63.545 (430 × 37.998). Both neck containers begin at y=130.557, more than 26 points below the Play circle. No title/control movement between views.
- Refreshed and launched physical Pixel 4a/Samsung Tab A11+ plus iPhone SE/iPhone 12/iPhone 16/iPad Pro M4 simulators. Final native captures verify visible row-to-neck clearance, complete footers and safe areas on all six; Samsung checked in its maximized desktop window. Proof: `docs/pr-51/pixel-responsive-title-row.png` and `docs/pr-51/ipad-responsive-title-row.png`.


### Responsive splash artwork — October 9

- Replace the device-height-dependent neck viewBox and intrinsic nested sizing with a fixed composition filling a bottom-anchored 20%-height region. Uniform SVG slice scaling preserves circles, fills width, and crops the continuing neck at the bottom on phones/tablets. The title retains its existing upper-60% placement.
- Held-splash browser previews at 567 × 320, 851 × 393, 1000 × 550 and 1194 × 834 confirm full-width strings, round notes, and bottom cropping with no blue strip beneath the graphic. Preview-only startup holds were removed before native builds. Installed iPad launch-frame capture confirms the same composition; proof: `docs/pr-51/ipad-responsive-splash.png`.
- All 153 existing tests, production web export and Android/iOS bundled Release builds pass. Refreshed and launched SE/iPhone 12/iPhone 16/iPad simulators. Pixel/Samsung installation is waiting for their Play Protect security-check prompts to be dismissed. Audio/font/settings readiness and Retry behavior are unchanged.


### Splash safe areas, raised neck and bottom fade — October 9

- Expose the mapped native safe-area insets to the splash and calculate its title, neck and loading-error bounds independently. iOS reserves the larger side inset on both sides, clearing either cutout edge in the rotated native shell. Android uses actual cutout/visible-bar rectangles per artwork band; top/bottom bars and centered edge cameras reduce usable height. Add 12 points of side clearance.
- Raise the neck 3% of usable height (12–24 points) above the bottom safe area. Keep its 20%-height region and uniform cover scale. Render the blue opacity gradient inside the same SVG using explicit viewport coordinates, fading the lower half completely into the background; this also avoids separate-overlay sizing differences between web and native.
- All 157 tests pass. New regressions cover safe bounds and proportional layout across phone/tablet sizes, Pixel lower-corner camera clearance without moving its title, opposite-side cameras, visible horizontal bars, and centered top/bottom tablet cutouts.
- Production web export and bundled Android/iOS Release builds pass. Native launch captures verify the fade and clear title/artwork on iPhone 16, iPad and Samsung (maximized desktop window); the Pixel's region-specific camera clearance is also verified against its reported bounds. All six test devices received the safe-area/fade build. Proof: `docs/pr-51/iphone-safe-splash-fade.png`, `docs/pr-51/ipad-responsive-splash.png` and `docs/pr-51/samsung-safe-splash-fade.png`.


### Audio popover cutout priority — October 9

- Keep the entire Audio Settings card clear of safe areas before trying to cover its trigger buttons. iOS uses symmetric mapped side clearance plus top/bottom safe insets. Android evaluates the whole card against actual cutout and system-bar rectangles, including obstructions crossing its top edge. Prefer a sideways move preserving scroll height; use safe vertical placement or a shorter scrolling body where necessary.
- All 162 tests pass. New regressions cover either iOS notch edge, home-indicator clearance, an Android camera crossing the card header, lower-corner cameras, centered cameras, system bars, narrow safe widths and resized tablet/phone canvases.
- Production web export and bundled iOS/Android Release builds pass; all six test devices installed and launched successfully. Native iPhone 16 capture confirms the card clears the notch; Samsung windowed capture confirms the bounded fixed-header/scrolling-body layout. Proof: `docs/pr-51/iphone-cutout-safe-audio.png` and `docs/pr-51/samsung-cutout-safe-audio.png`.


### Restore native iPad landscape — October 9

- Restrict the rotated portrait shell to phones on both platforms. Use the native iPad identity for tablet detection, keeping its interface unrotated even if a tablet window is small. Restore iPad Landscape Right in Expo/native configuration; remove the global Expo startup mask so it cannot override the per-device orientation lists. Keep iPhone portrait and Android's existing phone/tablet orientation policy.
- Keep the iPad canvas full height with its blue footer reaching the screen bottom; do not reserve an extra home-indicator strip. Safe-area information remains available to the popover and splash. Unrotated iPad settings use native vertical scrolling and horizontal slider/neck/footer gestures.
- All 163 tests pass. Regression checks cover native iPad layout, smaller tablet windows, preserved phone rotation, native vertical scrolling/horizontal slider coordinates, full-height iPad canvas and retained safe-area insets. Expo config introspection confirms phone Portrait, iPad Landscape Right and no global startup mask.
- Final production web export and bundled iOS/Android Release builds pass. All six devices installed and launched successfully. Native iPad verification confirms Landscape Right, ordinary audio settings placement, full footer and blue extending to the screen bottom; proof: `docs/pr-51/ipad-native-landscape.png`. iPhones retain their portrait-native orientation masks and rotated interface.


### Released app identity and audio backdrop — October 9

- Read the released target's Info.plist to confirm its launcher name is Guitar Atlas, its iOS category is Music and its native status bar is hidden on phone/iPad. Match those settings while preserving the established Guitar Note Atlas welcome copy and restored icon artwork.
- Expo config introspection and the compiled iOS app confirm Guitar Atlas; APK badging confirms the same default and localized Android application labels. The production web page title also reads Guitar Atlas.
- Audio Settings uses the shared Options overlay color, black at 50% opacity. Browser measurements confirm identical underlying Clear bounds before/after opening, an undimmed card, and outside dismissal without changing key/position. Native iPad capture confirms full-screen dimming without shrinking: `docs/pr-51/ipad-audio-dark-backdrop.png`.
- All 163 tests, production web export and bundled iOS/Android Release builds pass. Installed and launched both physical Android devices and all four iOS simulators successfully.


### iPad blue footer behind the home indicator — October 9

- Refine the full-height iPad footer: keep blue extending to the screen bottom and raise its cream-to-blue horizontal edge and buttons above the actual mapped home-indicator inset. Reserve that height in the neck body budget and align the open scale menu with the raised footer. Keep the title/audio row at its existing position.
- This changes only native iPad footer content clearance; phone and Android layouts retain their existing geometry. The app canvas, popover and splash still use the full viewport.
- All 163 tests, production web export and bundled iOS/Android Release builds pass. Native iPad verification shows a continuous blue band behind the home indicator and complete footer labels: `docs/pr-51/ipad-blue-home-indicator.png`. The open scale menu ends at the raised footer; closing it restores the practice view. All six test devices installed and launched successfully.


### Tighter iPad home-indicator clearance — October 9

- Cap the blue home-indicator band at 18 points within the mapped bottom safe inset, counting the existing eight-point footer border toward that height. This lowers the buttons/cream edge while preserving a small visible gap above the home indicator and the full-height canvas. The neck body and scale-menu boundary use that same reduced reservation.
- All 163 tests and the bundled iOS Release build pass. Native iPad verification confirms the thinner band and clear buttons; proof: `docs/pr-51/ipad-blue-home-indicator.png`.


### Tablet footer label bottom spacing — October 9

- Reduce tablet footer buttons from 79 to 71 points, retaining the eight-point blue baseline. Preserve single-label baselines relative to each button's top; keep the first stacked label's top spacing and shorten the distance to its second lane by four points. Font sizes and mobile footer dimensions/baselines stay unchanged.
- Share the new tablet footer height with practice body budgets, cutout bands and the scale menu. Preserve the separate thin iPad home-indicator background band.
- All 163 tests, production web export and bundled iOS/Android Release builds pass. Native iPad and Samsung maximized-window verification confirm the reduced bottom gap and complete single/stacked labels; proof: `docs/pr-51/ipad-footer-label-spacing.png` and `docs/pr-51/samsung-footer-label-spacing.png`. All six test devices installed and launched successfully; iPhone 12 retains its mobile footer layout.
## Direct-cut Android fold transitions — October 10, 2026

- Set the app window's `ROTATION_ANIMATION_JUMPCUT` preference and fullscreen flag before requesting native orientation, including on the outgoing window before a fold. Keep the existing inner-tablet/outer-phone sizing and native orientation policy. No startup replay, splash delay or system animation-setting changes. Android documents the opaque/fullscreen requirement in [WindowManager.LayoutParams](https://developer.android.com/reference/android/view/WindowManager.LayoutParams#rotationAnimation).
- All 168 tests pass, including repeated plugin generation and upgrading previously generated activities. Bundled ARM64 Android Release build succeeds; iOS/web code is unchanged.
- Installed on the running Pixel Fold emulator. Verified close → open retains the same app process, outer portrait/inner landscape configurations, `rotAnim=JUMPCUT` and `FULLSCREEN` on both screens. Checked final native captures for the compact outer and two-neck inner layouts. Manufacturer-controlled display transitions can differ; perceived motion remains a device/manual check. Other simulators remain closed.

## Cover fold display handoffs — October 10, 2026

- The earlier direct-cut preference alone left intermediate React canvases visible. Recorded the incoming physical inner display: the old rotated canvas appeared first, followed by a small compact canvas, then the settled tablet view. Endpoint captures and window attributes did not expose this defect.
- Add a native app-blue cover with the existing outlined splash title. Hinge sensor changes start it early where available; display-class configuration changes start/refresh it before React receives the configuration. React acknowledges the current generation after 200 ms without viewport changes; native code checks the actual content bounds and waits two rendering frames before removing the cover. Older acknowledgements cannot dismiss a newer cover. A 1.5-second fallback releases it if a hinge moves without a display handoff or an acknowledgement never arrives. No global Android animation settings are changed.
- Keep the React provider tree mounted while waiting for portrait geometry. This avoids resetting preference/startup loading, practice position, the settings popover and the audio engine during a transient landscape-shaped phone window.
- Recorded both incoming physical displays during closing/opening on the bundled Pixel Fold emulator build. At the first captured frame and 100 ms the splash cover is visible; at 200 ms the final compact/tablet canvas is visible, without the earlier intermediate canvases. Contact sheet: `docs/feature-polish/pixel-fold-transition-cover.png` (cover-screen frames rotated for readability). Times are relative to recording start, not total transition duration.
- A second open → closed → open cycle retained process PID 12281, the selected 5th-string/pinky position, open Audio Settings and the same active AudioFlinger track 7/start timestamp throughout. The yellow note highlight resumed on the tablet. Playback was stopped and the popover closed after testing; Fold remains unfolded and upright. Physical foldable/OEM transitions still require device testing.
- All 169 tests, production web export and Android/iOS simulator Release builds pass. The bundled ARM64 Android release is installed on Fold. Samsung's latest install is waiting for its Play Protect prompt to be dismissed; closed simulators remain closed.

## Audio Settings typography and count-in indicator — October 10, 2026

- Return the Blackout heading to black. Center its measured ink bounds with a vector close ×. Match sublevel labels to the Options menu’s Proletarsk font at normal weight; NOTES and ACCOMPANIMENT remain bold. Move tempo/subdivision arrows eight points toward their fixed value slots, leaving more space beside Tap. Anchor fraction characters as well as music glyphs so suffixes and denominator changes cannot recenter the display.
- Track the pending count-in separately from playback/loading. The button remains blank until the audio-clock callback supplies 1, then shows 1–4 and Stop at playback onset. A clock-driven transport test verifies the blank interval before the first scheduled click and each subsequent indicator state.
- All 170 tests, production web export and bundled Android/iOS simulator Release builds pass. Checked the scrolling phone panel at 667 × 320 and complete tablet panel at 1600 × 900, including dotted subdivision and computed font weights. Native Fold verification confirms black/aligned heading, section weights, spacing and the first count indicator. Screenshot: `docs/feature-polish/audio-settings-polish.png`.
- Latest bundled Android build installed and launched successfully on both Fold and the physical Samsung; its earlier Play Protect installation wait is resolved. Playback stopped after testing. Other simulators remain intentionally closed; the latest iOS bundle is ready.

## Menu reveal below the header — October 10, 2026

- Wrap the animated scale menu in a stationary clipping viewport bounded by the shared header bottom and footer top. Translate the panel by its own available height, preserving the existing 200 ms easing and sliding coverage of the mounted audio buttons. Closed menu content is excluded from native accessibility.
- Browser phone/tablet verification confirms the clip starts at y=38/y=51, respectively, matching the header bottom. The open menu remains scrollable beneath the header, and closing reveals the audio controls.
- Recorded the native Fold cover-screen menu opening/closing. Sampled intermediate frames show the panel confined below the blue bar on both transitions; Menu, scale title and Options remain visible. Contact sheet: `docs/feature-polish/menu-header-reveal.png`.
- All 170 tests, production web export, bundled ARM64 Android Release and iOS simulator Release builds pass. Updated and launched the physical Samsung and Fold; closed iOS simulators remain closed.

### Menu bottom breathing room — October 10, 2026

- Add six points of bottom content padding after the final scale-menu section. Browser checks at the scroll limit confirm six-pixel content padding with the last row ending at y=261 above the y=267 footer boundary on a 667 × 320 phone, and y=815.18 above y=821 on a 1600 × 900 tablet (fractional row rasterization). Production web export and bundled Android/iOS simulator Release builds pass.

## Standalone splash transition and startup stalls (#45) — December 10, 2026

- Build types: local arm64 Android Release APKs (`assembleRelease`) on the physical Pixel 8, and iOS Release simulator builds (`-configuration Release -sdk iphonesimulator`) on the iPhone 17 simulator. No EAS, no Metro. Each platform was recorded at first launch after install (app data cleared, `adb install -r`; simulator reinstall), cold launch (force-stop, home, launch), and force quit while in the foreground followed by an immediate relaunch. Recording started before each launch. Every frame was checked for full-screen white frames and for the background colour sequence.
- Before (`main`, 7e5f7bd): both native splashes drew the Expo template `assets/splash.png` (grey grid and circles) in the centre of the blue surface. It was about 30 px on the Pixel and about 100 pt on iOS, visible until the custom splash replaced it. On iOS, a full-screen white frame (1–2 frames, about 16–33 ms) appeared between the launch screen and the custom splash in 6 of 9 launches. Android had no white frame in 3 launches. The background stayed `#3E69AF` from the native surface through the custom splash.
- Cause of the white frame: `SafeAreaProvider` rendered no children until native insets arrived. Its empty first frame let the native splash hide over the white root view.
- Fix: `assets/splash.png` is now a fully transparent PNG. The plugin always generates and references a centred splash image, and Android 12+ would show the launcher icon if none were set. `SafeAreaProvider` now receives `initialWindowMetrics`, so the first frame paints the custom splash. `app.json` and the custom splash artwork are unchanged. A config test checks that the native splash colour matches the theme blue and that the image is fully transparent; the test fails on the old placeholder.
- After: plain blue native surface with no centre image on both platforms. 0 white frames in 9 iOS launches and 5 Pixel launches. No layout jump of the splash art on the Pixel. In the iOS simulator, the system launch surface records as `#2F6AB5` and eases to `#3E6AAF` over about 0.25 s before the custom splash. This is unchanged by the fix and is a gradual shift, not a flash. Physical-device colour is unverified.
- Startup stalls: throwaway Release builds on the Pixel (reverted, not committed) made fonts never load, the audio settings read never resolve, or the saved `globalState` read never resolve. In all three, the bare splash was still showing at 45 s, with no message and no Retry. The existing audio Retry only covers audio loading (15 s native and 4 s fallback deadlines, unchanged).
- New: a font loading error now falls through to system fonts. If fonts, saved preferences or audio settings are still pending at 25 s, the splash shows "Startup is taking longer than expected." with a Continue button. Continue opens the app with default preferences when saved ones never arrived. While only audio is pending, its own timeouts and Retry still decide; no competing message is shown. Verified on the Pixel with a throwaway font and preference hang build: no message at 20 s, message and Continue by 28 s; Continue opened the practice screen with defaults (C major, welcome prompt). In that demo the fonts had actually loaded natively, so system-font rendering after a real font failure was not exercised. The Pixel was then reinstalled with the committed build.
- All 184 tests and the production web export pass. `npm run doctor` reports only the existing Expo SDK patch-version mismatches.
- Review follow-up: Continue now stops waiting only for fonts, saved preferences and audio settings. A stalled audio settings read is abandoned: audio loads with default settings, later changes are saved, and a late read no longer overwrites them. A late saved-preferences read no longer replaces the defaults that Continue applied. The splash stays up while audio is still loading, and its own Retry still appears if audio fails. A font stall now shows Continue even when audio has also failed. Covered by unit tests on the startup status rule (185 tests pass); not re-verified on a device.
- Not verified: a physical iPhone or iPad (simulator only), iPad and other Android devices, warm resume, screen-reader announcement of the stall message, and Dynamic Type at large sizes.
- Later change: native builds now embed the six fonts with the `expo-font` config plugin (iOS styles use PostScript names via `src/utils/font.js`), so the startup font wait and font stall apply only on web (`src/utils/useAppFonts.web.js`).

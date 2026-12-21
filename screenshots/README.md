# screenshots/

## What this folder is

This folder is visual proof that the app looks right on each test device.
Each device folder is a baseline. A later passing test replaces the baseline in place.
Git history keeps the old baselines.

## Structure

- The device folders are in `devices/`. There is one folder per device. The folder name is the device name only.
- A device folder has subfolders for each orientation or state, such as `landscape-left/` and `landscape-right/`.
- The Pixel Fold emulator has three state folders: `folded/`, `unfolded/` and `fold-cycle/`. Each one has the two orientation subfolders.
- The OS, runtime and Xcode versions are not in the folder names. They are in the device table in "Test evidence rules" below.

| Folder | Device |
| --- | --- |
| `pixel-8`, `pixel-4a`, `galaxy-tab-a11` | Physical Android devices |
| `pixel-2-emulator`, `pixel-tablet-emulator`, `pixel-fold-emulator` | Android emulators |
| `iphone-17e`, `iphone-18-pro-max`, `ipad-a16`, `iphone-duo` | iOS simulators |

## Contact sheets

`contact-landscape-left.png` and `contact-landscape-right.png` are overview grids.
Each grid shows every screenshot of that orientation, in step order. The PNG has no captions.

The `.html` version of each sheet adds more:
- a heading with the device, the orientation and the date;
- the file name under each thumbnail;
- a run log with timestamps at the end.

On the Pixel Fold emulator, the sheets are inside each state folder.

### Contact sheet list

- Pixel 8: [landscape left](devices/pixel-8/contact-landscape-left.png), [landscape right](devices/pixel-8/contact-landscape-right.png)
- Pixel 4a: [landscape left](devices/pixel-4a/contact-landscape-left.png), [landscape right](devices/pixel-4a/contact-landscape-right.png)
- Galaxy Tab A11: [landscape left](devices/galaxy-tab-a11/contact-landscape-left.png), [landscape right](devices/galaxy-tab-a11/contact-landscape-right.png)
- Pixel 2 emulator: [landscape left](devices/pixel-2-emulator/contact-landscape-left.png), [landscape right](devices/pixel-2-emulator/contact-landscape-right.png)
- Pixel Tablet emulator: [landscape left](devices/pixel-tablet-emulator/contact-landscape-left.png), [landscape right](devices/pixel-tablet-emulator/contact-landscape-right.png)
- Pixel Fold emulator, folded: [landscape left](devices/pixel-fold-emulator/folded/contact-landscape-left.png), [landscape right](devices/pixel-fold-emulator/folded/contact-landscape-right.png)
- Pixel Fold emulator, unfolded: [landscape left](devices/pixel-fold-emulator/unfolded/contact-landscape-left.png), [landscape right](devices/pixel-fold-emulator/unfolded/contact-landscape-right.png)
- Pixel Fold emulator, fold cycle: [landscape left](devices/pixel-fold-emulator/fold-cycle/contact-landscape-left.png), [landscape right](devices/pixel-fold-emulator/fold-cycle/contact-landscape-right.png)
- iPhone 17e: [landscape left](devices/iphone-17e/contact-landscape-left.png), [landscape right](devices/iphone-17e/contact-landscape-right.png)
- iPhone 18 Pro Max: [landscape left](devices/iphone-18-pro-max/contact-landscape-left.png), [landscape right](devices/iphone-18-pro-max/contact-landscape-right.png)
- iPad A16: [landscape left](devices/ipad-a16/contact-landscape-left.png), [landscape right](devices/ipad-a16/contact-landscape-right.png)
- iPhone Duo: [landscape left](devices/iphone-duo/contact-landscape-left.png), [landscape right](devices/iphone-duo/contact-landscape-right.png)

## Launch videos

- Each orientation folder has a `cold-launch.mp4`. It records the app from a cold start: the launch, the splash screen, and the main screen.
- `devices/iphone-duo/passive/cold-launch-cover.mp4` records a cold start on the Duo cover display.

## Finding shots

Some device folders have `finding-*.png` files at their top level.
These are proof shots for findings in [TESTING.md](TESTING.md).
They are `devices/pixel-8/finding-pixel8-key-center-clipped.png`, `devices/pixel-8/finding-phones-blank-scale-title-super-locrian-pixel8.png`, `devices/pixel-4a/finding-phones-blank-scale-title-super-locrian-pixel4a.png` and `devices/galaxy-tab-a11/finding-samsung-windowed-on-launch.png`.

## How to browse

1. Open a device folder.
2. Start with the contact sheet PNG for the orientation you want.
3. Then open single screenshots by step number. The number at the start of the file name is the step.

## Removed duplicates

Some duplicate frames and some black frames were removed on 2026-12-11.
A duplicate is a frame that is identical to the frame before it in the same sequence.
The step numbers of removed frames are missing. These numbering gaps are on purpose.
The contact sheets show the frames that remain.

## Test evidence rules

### Folder rule

- Test evidence lives in `screenshots/devices/`. Use one folder per device.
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
- For a reader's guide to this folder, see this file, `README.md`.

### Add a new device

1. Create `devices/<device>/` with the device-only name.
2. Add one row for it to the table above. Give its type, OS or runtime, Xcode version (iOS only), and pass date.
3. Add orientation or state subfolders, the contact sheet, and the launch video.

### Replace a baseline

- Treat each device folder as the current baseline. It holds one generation of screenshots.
- When a new pass proves a device looks right, delete that folder's old screenshots. Add the new ones with the same file names.
- Update the OS and pass date in the table.
- Git history keeps the old baselines. To compare, run `git log -- screenshots/devices/<device>` and `git diff <old> <new> -- screenshots/devices/<device>`.
- Do not keep older generations in the folder. Do not add `-old`, `-v2`, or dated copies.

### Findings and size

- Write bug findings in `TESTING.md` with a date and the OS version for each device. Link to the image paths in `screenshots/`.
- Before you commit, remove serial numbers, emails, tokens, and account names from images and text files.
- Keep each file under 50 MB. Leave out raw logs and runner output.
- Images in `screenshots/` are not bundled into the app. Expo bundles only imported assets.
- `.easignore` excludes `screenshots/` from EAS uploads. Keep that entry when you edit `.easignore`.

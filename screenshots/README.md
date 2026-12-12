# screenshots/

## What this folder is

This folder is visual proof that the app looks right on each test device.
Each device folder is a baseline. A later passing test replaces the baseline in place.
Git history keeps the old baselines.

## Structure

- There is one subfolder per device. The folder name is the device name only.
- A device folder has subfolders for each orientation or state, such as `landscape-left/` and `landscape-right/`.
- The Pixel Fold emulator has three state folders: `folded/`, `unfolded/` and `fold-cycle/`. Each one has the two orientation subfolders.
- The OS, runtime and Xcode versions are not in the folder names. They are in the device table in [AGENTS.md](../AGENTS.md).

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

- Pixel 8: [landscape left](pixel-8/contact-landscape-left.png), [landscape right](pixel-8/contact-landscape-right.png)
- Pixel 4a: [landscape left](pixel-4a/contact-landscape-left.png), [landscape right](pixel-4a/contact-landscape-right.png)
- Galaxy Tab A11: [landscape left](galaxy-tab-a11/contact-landscape-left.png), [landscape right](galaxy-tab-a11/contact-landscape-right.png)
- Pixel 2 emulator: [landscape left](pixel-2-emulator/contact-landscape-left.png), [landscape right](pixel-2-emulator/contact-landscape-right.png)
- Pixel Tablet emulator: [landscape left](pixel-tablet-emulator/contact-landscape-left.png), [landscape right](pixel-tablet-emulator/contact-landscape-right.png)
- Pixel Fold emulator, folded: [landscape left](pixel-fold-emulator/folded/contact-landscape-left.png), [landscape right](pixel-fold-emulator/folded/contact-landscape-right.png)
- Pixel Fold emulator, unfolded: [landscape left](pixel-fold-emulator/unfolded/contact-landscape-left.png), [landscape right](pixel-fold-emulator/unfolded/contact-landscape-right.png)
- Pixel Fold emulator, fold cycle: [landscape left](pixel-fold-emulator/fold-cycle/contact-landscape-left.png), [landscape right](pixel-fold-emulator/fold-cycle/contact-landscape-right.png)
- iPhone 17e: [landscape left](iphone-17e/contact-landscape-left.png), [landscape right](iphone-17e/contact-landscape-right.png)
- iPhone 18 Pro Max: [landscape left](iphone-18-pro-max/contact-landscape-left.png), [landscape right](iphone-18-pro-max/contact-landscape-right.png)
- iPad A16: [landscape left](ipad-a16/contact-landscape-left.png), [landscape right](ipad-a16/contact-landscape-right.png)
- iPhone Duo: [landscape left](iphone-duo/contact-landscape-left.png), [landscape right](iphone-duo/contact-landscape-right.png)

## Launch videos

- Each orientation folder has a `cold-launch.mp4`. It records the app from a cold start: the launch, the splash screen, and the main screen.
- `iphone-duo/passive/cold-launch-cover.mp4` records a cold start on the Duo cover display.

## Finding shots

Some device folders have `finding-*.png` files at their top level.
These are proof shots for findings in [TESTING.md](../TESTING.md).
They are `pixel-8/finding-pixel8-key-center-clipped.png`, `pixel-8/finding-phones-blank-scale-title-super-locrian-pixel8.png`, `pixel-4a/finding-phones-blank-scale-title-super-locrian-pixel4a.png` and `galaxy-tab-a11/finding-samsung-windowed-on-launch.png`.

## How to browse

1. Open a device folder.
2. Start with the contact sheet PNG for the orientation you want.
3. Then open single screenshots by step number. The number at the start of the file name is the step.

## Removed duplicates

Some duplicate frames and some black frames were removed on 2026-12-11.
A duplicate is a frame that is identical to the frame before it in the same sequence.
The step numbers of removed frames are missing. These numbering gaps are on purpose.
The contact sheets show the frames that remain.

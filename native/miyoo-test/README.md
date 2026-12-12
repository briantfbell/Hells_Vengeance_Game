# Miyoo Mini Plus hardware test

This standalone SDL 1.2 app targets the Miyoo Mini Plus at 640 × 480. It checks the title artwork, physical buttons, looping title music at 25%, and SD-card save/load. The campaign continues to launch through the repository's existing index.html. This test has its own executable, converted asset copies, configuration, and save directory.

## Install on Onion

1. Extract Hells-Vengeance-Miyoo-Test.zip on your PC.
2. Copy its App/HVTest folder into App on the Miyoo SD card. The resulting path should be /mnt/SDCARD/App/HVTest/launch.sh.
3. Reinsert the SD card and open Apps, then Hell's Vengeance Test.
4. The title artwork should fill the 640 × 480 display and the title music should play. Check the device's physical volume if it is silent.
5. Press A to open the input test. Every recognized button is shown on screen and receives a + after being tested.

This first package targets Onion's App launcher and the Miyoo firmware's SDL 1.2 runtime in /usr/miyoo/lib. Confirm your installed firmware and Onion version before the first hardware run. Physical video, audio, system-menu behavior, and SD persistence need verification on the actual device.

## Test controls

| Button | Test action |
| --- | --- |
| D-pad | Move the gold diamond, including held directions |
| A | Start the test, then increment the confirmation counter |
| B | Toggle title music |
| X | Save diamond position, confirmation count, and mute state |
| Y | Load the saved test state |
| Start | Open the exit menu |
| Hold B for one second | Open the exit menu using a face button |
| Select | Register the button in the input display |

In the exit menu, directions choose Resume or Exit test. A confirms and B returns. The system Menu key remains available to Onion; the app also handles it if the OS forwards it.

X and Y have diagnostic save/load actions in this test. The campaign's inventory and party bindings remain in the browser game.

## Save and reboot check

1. Move the diamond to a distinctive square and press A a few times.
2. Press X and confirm the Saved message appears.
3. Move again and press A again. Press Y and verify the previous position and count return.
4. Exit through the test's exit menu, launch it again, and press A. The checkpoint should be restored.
5. Shut down the device normally, start it again, relaunch, and confirm the checkpoint again.

The checkpoint is stored in App/HVTest/saves/checkpoint.txt. A valid previous checkpoint is retained as checkpoint.txt.bak. Saving writes and syncs a temporary file before replacing the active checkpoint. A corrupt active checkpoint can recover from the backup. Existing campaign saves use their original format and location.

## Report the first run

Record whether the title fills the display, every direction and face button responds, music is audible and loops cleanly, save/load and reboot recovery work, and exiting returns to Onion. Note any swapped labels or repeated presses. If the app fails to start or music is unavailable, copy App/HVTest/launch.log back to the PC and share it along with the firmware and Onion version.

## Rebuild

On Windows with WSL Ubuntu, FFmpeg, and an extracted Miyoo toolchain, run package.ps1. Its Toolchain parameter points to the Linux toolchain directory. Supply -Ffmpeg with the encoder executable path if it is outside PATH. It creates dist/App/HVTest and dist/Hells-Vengeance-Miyoo-Test.zip. build.sh compiles against the toolchain's SDL headers and links dynamically to the device runtime. Asset conversion uses the existing title-card.png, folken-pixel.ttf, and music/title.ogg.

The compiler and emulator live in a task-local WSL cache. Generated build files and SD-card packages are ignored by Git. This directory is independent of the browser's npm commands and HTML entry point.

## Sources

- Onion app package structure from https://github.com/OnionUI/Onion/tree/main/static/build/App/PackageManager
- Miyoo button key mapping from https://github.com/shauninman/MinUI/blob/main/workspace/miyoomini/platform/platform.h
- Toolchain v0.0.3 from https://github.com/shauninman/miyoomini-toolchain-buildroot/releases/tag/v0.0.3, as used by https://github.com/OnionUI/dev-miyoomini-toolchain

Title art, pixel font, and music are copied from this game's existing assets.

## Verification

The compiled ARM executable passed a QEMU run with dummy SDL video and audio drivers. Checks covered button key mapping, a running and muted PCM callback, save/load, recovery from a valid backup, rejection of corrupt saves without changing state, and both screens rendered at 640 × 480. The test-screen typography was visually inspected. check.sh reproduces the ARM checks using an extracted toolchain and qemu-arm executable. Hardware driver compatibility and audible output remain device checks.

## Display fix (test build 2)

The first physical run played audio and received input, but displayed diagonal
purple/gold streaks. Build 1 requested a 16-bit software display. Build 2 uses
Onion's 640 x 480, 32-bit hardware display setup and composes each frame in a
separate 32-bit surface before presenting it. This is a targeted fix for the
suspected firmware display-format mismatch; confirmation requires a hardware run.
The test header now says V2. launch.log records the SDL driver, display format,
row pitch, color masks, and available framebuffer metadata.

To update, merge App/HVTest onto the existing SD-card App/HVTest folder and
replace the supplied files. The package contains no saves folder, so existing
test checkpoints are retained. If the picture is still corrupt, send launch.log.

Reference: https://github.com/OnionUI/Onion/blob/main/src/common/utils/sdl_init.h

## Orientation fix (test build 3)

Brian confirmed build 2 displays cleanly, plays music, and passes the input test
on the actual Miyoo Mini Plus, but the complete image is upside down. Build 3
rotates the composed frame 180 degrees before presentation to compensate for
the stock panel orientation. Input bindings and logical coordinates are unchanged.
The input screen now says V3. ARM checks verify asymmetric pixel placement,
separate padded source/destination row strides, and rotated display corners.
Update by merging the packaged App/HVTest folder as before; test saves remain.
Final physical orientation still needs confirmation on the device.

#!/bin/sh
# Use temporary saves only. Every profile is independent of the user's SD card.
set -eu
cd "$(dirname "$0")"
toolchain=${1:?Expected the Miyoo toolchain directory}
emulator=${2:?Expected qemu-arm}
sh check.sh "$toolchain" "$emulator" "${3:-1}"
for check in ui story-ui effects-ui profile parity-ui enemy-labels; do
 sh "check-$check.sh" "$toolchain" "$emulator"
done

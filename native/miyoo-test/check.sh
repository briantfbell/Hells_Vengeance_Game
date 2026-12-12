#!/bin/sh
set -eu
base=$(CDPATH='' cd "$(dirname "$0")" && pwd)
cd "$base/dist/App/HVTest"
toolchain=${1:?Pass the extracted Miyoo toolchain directory}
emulator=${2:?Pass the qemu-arm executable}
test_saves=$(mktemp -d)
SDL_VIDEODRIVER=dummy SDL_AUDIODRIVER=dummy \
    "$emulator" -L "$toolchain/arm-linux-gnueabihf/libc" \
    -E LD_LIBRARY_PATH=/usr/lib ./hv-test --self-test "$test_saves"
cp "$test_saves/test-screen.bmp" "$base/build/test-screen.bmp"
cp "$test_saves/title-screen.bmp" "$base/build/title-screen.bmp"
echo "Test-only files: $test_saves"

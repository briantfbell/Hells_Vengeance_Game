#!/bin/sh
set -eu
cd "$(dirname "$0")"
toolchain=${1:?Pass the extracted Miyoo toolchain directory}
compiler="$toolchain/bin/arm-linux-gnueabihf-gcc"
sysroot="$toolchain/arm-linux-gnueabihf/libc"
mkdir -p build dist/App/HVTest
"$compiler" --sysroot="$sysroot" -std=c99 -O2 -Wall -Wextra -Werror \
    -mcpu=cortex-a7 -mfpu=neon-vfpv4 -mfloat-abi=hard \
    -I"$sysroot/usr/include" -o build/hv-test main.c -L"$sysroot/usr/lib" -lSDL
"$toolchain/bin/arm-linux-gnueabihf-strip" build/hv-test
cp build/hv-test dist/App/HVTest/hv-test
cp launch.sh config.json dist/App/HVTest/
chmod +x dist/App/HVTest/launch.sh dist/App/HVTest/hv-test
"$toolchain/bin/arm-linux-gnueabihf-readelf" -h build/hv-test | grep -E 'Class:|Machine:|Flags:'
"$toolchain/bin/arm-linux-gnueabihf-readelf" -d build/hv-test | grep NEEDED

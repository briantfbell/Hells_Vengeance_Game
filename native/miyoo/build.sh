#!/bin/sh
set -eu
cd "$(dirname "$0")"
toolchain=${1:-/home/brian/.cache/hells-vengeance/miyoomini-toolchain}
quickjs=${2:-${HV_NATIVE_CACHE:-/home/brian/.cache/hells-vengeance}/quickjs-2025-09-13}
compiler="$toolchain/bin/arm-linux-gnueabihf-gcc"
sysroot="$toolchain/arm-linux-gnueabihf/libc"
mkdir -p build/obj dist/App/HellsVengeance
flags="--sysroot=$sysroot -O2 -mcpu=cortex-a7 -mfpu=neon-vfpv4 -mfloat-abi=hard -D_GNU_SOURCE"
for unit in quickjs dtoa libregexp libunicode cutils; do
 if [ ! -f "build/obj/$unit.o" ]; then
  "$compiler" $flags -DCONFIG_VERSION='"2025-09-13"' -I"$quickjs" -c "$quickjs/$unit.c" -o "build/obj/$unit.o"
 fi
done
"$compiler" $flags -std=c99 -Wall -Wextra -Werror -Wno-misleading-indentation -isystem "$quickjs" -I"$sysroot/usr/include" -c main.c -o build/obj/main.o
"$compiler" $flags -std=c99 -Wall -Wextra -Werror -Wno-misleading-indentation -I"$sysroot/usr/include" -c audio.c -o build/obj/audio.o
"$compiler" $flags -o build/hv-campaign build/obj/main.o build/obj/audio.o build/obj/quickjs.o build/obj/dtoa.o build/obj/libregexp.o build/obj/libunicode.o build/obj/cutils.o -L"$sysroot/usr/lib" -lSDL -lm -Wl,-Bstatic -latomic -Wl,-Bdynamic
"$toolchain/bin/arm-linux-gnueabihf-strip" build/hv-campaign
cp build/hv-campaign dist/App/HellsVengeance/
cp runtime.js render.js dice-presentation.js quest-marker.js ambient-presentation.js smoke-effects.js spell-effects.js combat-interface.js player-interface.js art-parity.js journey-presentation.js storage-interface.js build/campaign.js launch.sh audio-env.sh config.json dist/App/HellsVengeance/
cp "$quickjs/LICENSE" dist/App/HellsVengeance/QUICKJS-LICENSE.txt
cp build/provenance.json dist/App/HellsVengeance/
chmod +x dist/App/HellsVengeance/launch.sh dist/App/HellsVengeance/hv-campaign
"$toolchain/bin/arm-linux-gnueabihf-readelf" -h build/hv-campaign | grep -E 'Class:|Machine:|Flags:'
"$toolchain/bin/arm-linux-gnueabihf-readelf" -d build/hv-campaign | grep NEEDED

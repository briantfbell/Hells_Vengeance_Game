#!/bin/sh
# Run after build.sh. No files are written to the staged game.
set -eu
cd "$(dirname "$0")"
toolchain=$(cd "$1" && pwd)
emulator=$2
quickjs=${3:-${HV_NATIVE_CACHE:-/home/brian/.cache/hells-vengeance}/quickjs-2025-09-13}
compiler="$toolchain/bin/arm-linux-gnueabihf-gcc"
sysroot="$toolchain/arm-linux-gnueabihf/libc"
flags="--sysroot=$sysroot -O2 -mcpu=cortex-a7 -mfpu=neon-vfpv4 -mfloat-abi=hard -D_GNU_SOURCE"
work=$(mktemp -d)
trap 'rm -rf -- "$work"' EXIT
"$compiler" $flags -std=c99 -Wall -Wextra -Werror -Wno-misleading-indentation -isystem "$quickjs" -I"$sysroot/usr/include" -c tests/sdl-focus.c -o "$work/focus.o"
"$compiler" $flags -o "$work/hv-focus" "$work/focus.o" build/obj/audio.o build/obj/quickjs.o build/obj/dtoa.o build/obj/libregexp.o build/obj/libunicode.o build/obj/cutils.o -L"$sysroot/usr/lib" -lSDL -lm -Wl,-Bstatic -latomic -Wl,-Bdynamic
ln -s "$PWD/dist/App/HellsVengeance/assets" "$work/assets"
mkdir "$work/saves"
cp dist/App/HellsVengeance/*.js "$work/"
cp tests/sdl-focus.js "$work/checks.js"
cp tests/fixtures/checkpoint-ui-v76.json "$work/saves/checkpoint.json"
cp tests/fixtures/checkpoint-v2.json "$work/saves/slot-1.json"
base=$PWD
cd "$work"
SDL_VIDEODRIVER=dummy SDL_AUDIODRIVER=dummy "$emulator" -L "$sysroot" -E LD_LIBRARY_PATH=/usr/lib ./hv-focus --self-test "$work/saves" >"$work/focus.log" 2>&1 || { cat "$work/focus.log"; exit 1; }
grep -F 'PASS SDL focus, slot overwrite, Menu and held-direction recovery' "$work/focus.log"
cmp "$base/tests/fixtures/checkpoint-v2.json" "$work/saves/slot-1.json"
for n in 0 1 2; do
  cmp "$work/saves/field-full-$n.bmp" "$work/saves/field-split-$n.bmp"
done
echo 'PASS SDL full and partial field poses across 181 cells'

# Run a second disposable profile with the same event shim and chapter helpers.
mkdir -p "$work/commands" "$base/build/field-checks"
cp "$base/tests/fixtures/checkpoint-chapter64-v66.json" "$work/commands/checkpoint.json"
cat "$base/tests/sdl-command.js" > "$work/checks.js"
sed 's/^runChecks()\.catch(/checkCommandQueue().then(()=>{globalThis.TestDone=true;}).catch(/' "$base/checks.js" >> "$work/checks.js"
grep -q '^checkCommandQueue().then' "$work/checks.js"
SDL_VIDEODRIVER=dummy SDL_AUDIODRIVER=dummy "$emulator" -L "$sysroot" -E LD_LIBRARY_PATH=/usr/lib ./hv-focus --self-test "$work/commands" >"$work/commands.log" 2>&1 || { cat "$work/commands.log"; exit 1; }
grep -F 'PASS queued A preserves the turn and all five charges' "$work/commands.log"
grep -F 'PASS SDL Phase confirmation spends exactly one charge' "$work/commands.log"
cp "$work/commands/phase-start.bmp" "$work/commands/phase-preview.bmp" "$base/build/field-checks/"

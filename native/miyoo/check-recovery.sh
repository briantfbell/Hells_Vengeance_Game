#!/bin/sh
# Use independent saves and audio files. Never touch the installed application.
set -eu
base=$(cd "$(dirname "$0")" && pwd)
toolchain=${1:?Expected Miyoo toolchain}
emulator=${2:?Expected qemu-arm}
sysroot="$toolchain/arm-linux-gnueabihf/libc"
compiler="$toolchain/bin/arm-linux-gnueabihf-gcc"
stage="$base/dist/App/HellsVengeance"
scratch=$(mktemp -d)
mkdir "$scratch/audio" "$scratch/app" "$scratch/saves"
export SDL_VIDEODRIVER=dummy SDL_AUDIODRIVER=dummy
run_arm() {
 "$emulator" -L "$sysroot" -E LD_LIBRARY_PATH=/usr/lib "$@"
}
# Link the same audio object used in the staged executable.
"$compiler" --sysroot="$sysroot" -O2 -mcpu=cortex-a7 -mfpu=neon-vfpv4 -mfloat-abi=hard \
 -D_GNU_SOURCE -std=c99 -Wall -Wextra -Werror -I"$sysroot/usr/include" \
 "$base/tests/audio-recovery.c" "$base/build/obj/audio.o" -L"$sysroot/usr/lib" -lSDL -lm \
 -o "$scratch/audio/probe"
(cd "$scratch/audio" && run_arm ./probe)

# This probe includes the mixer to check exact callback sample positions.
"$compiler" --sysroot="$sysroot" -O2 -mcpu=cortex-a7 -mfpu=neon-vfpv4 -mfloat-abi=hard \
 -D_GNU_SOURCE -std=c99 -Wall -Wextra -Werror -I"$sysroot/usr/include" \
 "$base/tests/audio-continuity.c" -L"$sysroot/usr/lib" -lSDL -lm \
 -o "$scratch/audio/continuity"
(cd "$stage" && run_arm "$scratch/audio/continuity")

# The test driver changes, the playable binary and all shipped data stay identical.
for file in "$stage"/*; do
 case "${file##*/}" in saves|checks.js) continue;; esac
 ln -s "$file" "$scratch/app/"
done
cp "$base/tests/fixtures/checkpoint-chapter13-v15.json" "$scratch/saves/checkpoint.json"
driver="$scratch/app/checks.js"
cat "$base/tests/dialogue-reload.js" > "$driver"
printf '\n' >> "$driver"
sed 's/^runChecks()\.catch(/runDialogueReloadChecks().then(()=>{globalThis.TestDone=true;}).catch(/' "$base/checks.js" >> "$driver"
grep -q '^runDialogueReloadChecks().then' "$driver"
(cd "$scratch/app" && run_arm ./hv-campaign --self-test "$scratch/saves")

# A separate late-game checkpoint exercises the real SELECT, D-pad and A flow.
mkdir -p "$scratch/field" "$base/build/field-checks"
cp "$base/tests/fixtures/checkpoint-chapter56-v58.json" "$scratch/field/checkpoint.json"
cat "$base/tests/field-returns.js" > "$driver"
printf '\n' >> "$driver"
sed 's/^runChecks()\.catch(/checkFieldReturns().then(()=>{globalThis.TestDone=true;}).catch(/' "$base/checks.js" >> "$driver"
grep -q '^checkFieldReturns().then' "$driver"
(cd "$scratch/app" && run_arm ./hv-campaign --self-test "$scratch/field")
cp "$scratch/field/"*.bmp "$base/build/field-checks/"

# Start from a pre-rally checkpoint with one HP. Play the default retry,
# then the optional rally and the original summit encounter.
mkdir "$scratch/rally"
cp "$base/tests/scenarios/fastness-summit-v88.json" "$scratch/rally/checkpoint.json"
cat "$base/tests/fastness-retry.js" > "$driver"
printf '\n' >> "$driver"
sed 's/^runChecks()\.catch(/checkFastnessRetry().then(()=>{globalThis.TestDone=true;}).catch(/' "$base/checks.js" >> "$driver"
grep -q '^checkFastnessRetry().then' "$driver"
(cd "$scratch/app" && run_arm ./hv-campaign --self-test "$scratch/rally")
cp "$scratch/rally/"rally-*.bmp "$base/build/field-checks/"

# Hold a live Chronicle line through the end of the gust on an isolated save.
mkdir "$scratch/senara"
cp "$base/tests/fixtures/checkpoint-chapter29-v31.json" "$scratch/senara/checkpoint.json"
cat "$base/tests/senara-wind.js" > "$driver"
printf '\n' >> "$driver"
sed 's/^runChecks()\.catch(/checkSenaraWind().then(()=>{globalThis.TestDone=true;}).catch(/' "$base/checks.js" >> "$driver"
grep -q '^checkSenaraWind().then' "$driver"
(cd "$scratch/app" && run_arm ./hv-campaign --self-test "$scratch/senara")
cp "$scratch/senara/"senara-wind-*.bmp "$base/build/field-checks/"

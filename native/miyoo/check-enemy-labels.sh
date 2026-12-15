#!/bin/sh
# Isolated source/presentation samples. No installed app or user saves are used.
set -eu
base=$(cd "$(dirname "$0")" && pwd)
toolchain=${1:?Expected toolchain}
emulator=${2:?Expected qemu-arm}
output="$base/build/enemy-label-ui-checks-v108"
temporary=$(mktemp -d)
app="$temporary/app"
saves="$temporary/saves"
mkdir -p "$output" "$app" "$saves"
printf '%s\n' "$temporary" > "$output/temporary.txt"
for file in hv-campaign runtime.js campaign.js render.js dice-presentation.js quest-marker.js ambient-presentation.js smoke-effects.js spell-effects.js combat-interface.js player-interface.js art-parity.js journey-presentation.js storage-interface.js; do
 cp "$base/dist/App/HellsVengeance/$file" "$app/$file"
done
ln -s "$base/dist/App/HellsVengeance/assets" "$app/assets"
for file in checks.js ui-checks.js story-ui-checks.js effects-ui-checks.js parity-ui-checks.js profile-checks.js; do
 cp "$base/$file" "$app/$file"
done
python3 - "$base" "$output/fixture-prefix.js" <<'PY'
import json,sys
from pathlib import Path
base=Path(sys.argv[1])
fixtures={'political':'checkpoint-chapter5-v7.json','fastness':'checkpoint-chapter14-v16.json','daggers':'checkpoint-chapter24-v26.json','glade':'checkpoint-chapter27-v29.json','farm':'checkpoint-chapter43-v45.json','nicolo':'checkpoint-chapter45-v47.json'}
bundle={key:json.loads((base/'tests/fixtures'/name).read_text(encoding='utf-8')) for key,name in fixtures.items()}
Path(sys.argv[2]).write_text('globalThis.NativeEnemyLabelFixtures='+json.dumps(bundle,separators=(',',':'))+';\n',encoding='utf-8')
PY
cat "$output/fixture-prefix.js" "$base/enemy-label-ui-checks.js" > "$app/parity-ui-checks.js"
cp "$base/tests/fixtures/checkpoint-chapter14-v16.json" "$saves/checkpoint.json"
for file in hv-campaign runtime.js campaign.js render.js dice-presentation.js quest-marker.js ambient-presentation.js smoke-effects.js spell-effects.js combat-interface.js player-interface.js art-parity.js journey-presentation.js storage-interface.js; do
 sha256sum "$app/$file"
done > "$output/runtime-file-hashes.txt"
sha256sum "$app/parity-ui-checks.js" > "$output/helper-file-hashes.txt"
sha256sum "$base/enemy-label-ui-checks.js" "$output/fixture-prefix.js" > "$output/helper-source-hashes.txt"
if (cd "$app"; SDL_VIDEODRIVER=dummy SDL_AUDIODRIVER=dummy "$emulator" -L "$toolchain/arm-linux-gnueabihf/libc" -E LD_LIBRARY_PATH=/usr/lib -E HV_PARITY_UI_AUDIT=1 ./hv-campaign --self-test "$saves") > "$output/run.log" 2>&1; then :; else
 tail -n 40 "$output/run.log"
 exit 1
fi
if ! grep -F 'PASS NATIVE ENEMY LABELS V108' "$output/run.log" >/dev/null; then
 echo 'Incomplete ARM enemy-label audit.'
 tail -n 40 "$output/run.log"
 exit 1
fi
for file in "$saves/"enemy-labels-*.bmp "$saves/"*.json "$saves/"*.bak; do
 if [ -f "$file" ]; then cp "$file" "$output/"; fi
done
printf 'PASS fresh ARM enemy-labels/run\n' > "$output/PASSED.txt"
echo 'PASS fresh ARM enemy-labels/run'

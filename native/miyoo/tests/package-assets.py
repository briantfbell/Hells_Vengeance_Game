"""Check the baked install set and exercise the packager in isolation."""
import json
from pathlib import Path
import runpy
import struct
from tempfile import TemporaryDirectory

BASE = Path(__file__).resolve().parents[1]
select = runpy.run_path(str(BASE / 'package-onion.py'))['assets_for_install']


def reject(directory, names):
    try:
        list(select(directory, names))
    except ValueError:
        return
    raise AssertionError(f'Accepted invalid inputs {names}')


with TemporaryDirectory(prefix='hv-assets-') as tmp:
    root = Path(tmp)
    (root / 'sfx').mkdir()
    valid = ['town.bmp', 'sfx/steps.wav', 'lamp.bin']
    for relative in valid + ['retired.bmp', 'old.wav', 'sfx/old.wav', 'save.json']:
        (root / relative).write_bytes(b'test')
    if list(select(root, valid)) != [root / f for f in valid]:
        raise AssertionError('Stale asset included or required asset dropped')
    for bad in (None, [], {}, [False], ['../town.bmp'], ['save.json'], ['sfx//steps.wav'],
                ['sub/town.bmp'], ['sfx\\steps.wav'], valid + ['TOWN.BMP'], valid + ['town.bmp']):
        reject(root, bad)
    (root / valid[1]).unlink()
    reject(root, valid)
    (root / valid[1]).touch()
    reject(root, valid)
    link = root / 'alias.bmp'
    try:
        link.symlink_to(root / valid[0])
    except OSError:
        print('Symlinks unavailable on this host')
    else:
        reject(root, [link.name])

names = json.loads((BASE / 'build/provenance.json').read_bytes())['installAssets']
files = list(select(BASE / 'dist/App/HellsVengeance/assets', names))
with (BASE / 'dist/App/HellsVengeance/assets/combat.bmp').open('rb') as backdrop:
    header = backdrop.read(30)
    if header[:2] != b'BM' or struct.unpack_from('<iiHH', header, 18) != (640, 368, 1, 24):
        raise AssertionError('Expected 640 x 368 RGB24 combat art above the dock')
print(f'PASS {len(files)} declared assets, stale files excluded, invalid or missing inputs rejected')

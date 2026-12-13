"""Stage a clean game-only Onion update, or verify a downloaded one against its inputs."""
import hashlib
import json
import re
import struct
import sys
from pathlib import Path
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED

ROOT = Path(__file__).resolve().parent
PREFIX = 'App/HellsVengeance/'
DEFAULT = ROOT / 'dist/Hells-Vengeance-Miyoo-UI-v101.zip'
RUNTIME = """hv-campaign runtime.js campaign.js render.js dice-presentation.js quest-marker.js
ambient-presentation.js smoke-effects.js spell-effects.js combat-interface.js player-interface.js
art-parity.js journey-presentation.js storage-interface.js launch.sh audio-env.sh config.json
icon.png QUICKJS-LICENSE.txt provenance.json""".split()


def check_asset_paths(names):
    if not isinstance(names, list) or not names or not all(isinstance(s, str) for s in names):
        raise ValueError("Invalid asset list")
    if len(names) != len({s.casefold() for s in names}):
        raise ValueError("Empty or duplicate asset list")
    for name in names:
        if not re.fullmatch(r'(?:sfx/)?[A-Za-z0-9_-]+\.(?:bin|bmp|wav)', name):
            raise ValueError(f"Unexpected asset path {name}")


def assets_for_install(directory, names):
    check_asset_paths(names)
    if directory.is_symlink():
        raise ValueError("Unexpected asset directory link")
    for name in names:
        asset = directory / name
        if (not asset.is_file() or asset.is_symlink() or asset.parent.is_symlink()
                or not asset.stat().st_size):
            raise ValueError(f"Missing or invalid game asset {name}")
        yield asset


def inputs():
    app = ROOT / 'dist' / PREFIX
    files = {'INSTALL.txt': ROOT / 'README.md', 'BUILD-HISTORY.md': ROOT / 'BUILD-HISTORY.md'}
    for filename in RUNTIME:
        files[PREFIX + filename] = app / filename
    names = json.loads((app / 'provenance.json').read_bytes())['installAssets']
    for asset in assets_for_install(app / 'assets', names):
        files[PREFIX + asset.relative_to(app).as_posix()] = asset
    return files


def verify(path, files=None):
    digest = hashlib.sha256(path.read_bytes()).hexdigest()
    with ZipFile(path) as archive:
        names = archive.namelist()
        if len(names) != len(set(n.casefold() for n in names)):
            raise ValueError('Duplicate paths')
        required = {'INSTALL.txt', 'BUILD-HISTORY.md'} | {PREFIX + f for f in RUNTIME}
        required |= {PREFIX + 'assets/' + f for f in ['title.bmp', 'font.bmp', 'combatants.bmp', 'title.wav']}
        if not required.issubset(names):
            raise ValueError(f'Missing {required.difference(names)}')
        if files is not None and set(names) != set(files):
            raise ValueError('Unexpected archive membership')
        # Only the original published v77 archive predates the asset list.
        listed = json.loads(archive.read(PREFIX + 'provenance.json')).get('installAssets')
        if listed is not None or digest != 'ce13d99bbf32419fe76c0d70a701c6b919bf0ff7ba9ea1a159f676ddbf861a80':
            check_asset_paths(listed)
            actual = sorted(n.removeprefix(PREFIX + 'assets/') for n in names
                            if n.startswith(PREFIX + 'assets/'))
            if sorted(listed) != actual:
                raise ValueError('Archive assets do not match the build manifest')
        for name in names:
            if name not in required and not (name.startswith(PREFIX + 'assets/')
                                             and name.endswith(('.bmp', '.bin', '.wav'))):
                raise ValueError(f'Unapproved path {name}')
            if ('\\' in name or ':' in name or any(part.lower() in ('', '..', '.', 'saves')
                                                  for part in name.split('/'))):
                raise ValueError(f'Unsafe path {name}')
            info = archive.getinfo(name)
            if (info.external_attr >> 16) & 0o170000 != 0o100000:
                raise ValueError(f'Expected regular file {name}')
            if name in (PREFIX + 'launch.sh', PREFIX + 'hv-campaign') and not (info.external_attr >> 16 & 0o111):
                raise ValueError(f'Missing execute bit {name}')
            data = archive.read(name)  # also verifies CRC
            if not data or (files is not None and data != files[name].read_bytes()):
                raise ValueError(f'Content mismatch {name}')
            if name.endswith('.sh') and b'\r' in data:
                raise ValueError(f'Non-Unix script {name}')
        elf = archive.read(PREFIX + 'hv-campaign')
        if (elf[:6] != b'\x7fELF\x01\x01' or struct.unpack_from('<H', elf, 18)[0] != 40
                or not struct.unpack_from('<I', elf, 36)[0] & 0x400):
            raise ValueError('Expected an ARM ELF32 hard-float executable')
        print(f'Verified {len(names)} files, ARM hard-float, all CRCs and install paths')
    print(digest, path.name)
    return digest


if __name__ == '__main__':
    if len(sys.argv) == 2:
        verify(Path(sys.argv[1]))
    elif len(sys.argv) == 1:
        files = inputs()
        with ZipFile(DEFAULT, 'x', compression=ZIP_DEFLATED) as archive:
            for name, source in files.items():
                # Keep Linux launch permissions when packaging under Windows.
                info = ZipInfo.from_file(source, name)
                info.create_system = 3
                executable = name.endswith('.sh') or name == PREFIX + 'hv-campaign'
                info.external_attr = (0o100755 if executable else 0o100644) << 16
                archive.writestr(info, source.read_bytes(), compress_type=ZIP_DEFLATED)
        digest = verify(DEFAULT, files)
        DEFAULT.with_suffix('.zip.sha256').write_text(f'{digest}  {DEFAULT.name}\n', encoding='ascii')
    else:
        sys.exit('Provide one ZIP to verify, or no arguments to build a new ZIP.')

"""Build or verify the portable PC ZIP from one Git commit, including local art studios."""
import argparse
import hashlib
import json
import re
import subprocess
from pathlib import Path
from zipfile import ZIP_STORED, ZipFile, ZipInfo

ROOT = Path(__file__).resolve().parents[1]
GIT = ['git', '--no-replace-objects', '-C', str(ROOT)]
PREFIX = 'Hells-Vengeance-PC/'
NAME = 'Hells-Vengeance-PC-v101.zip'
PAGES = {'index.html', 'PLAY-ON-PC.txt', 'Party Sprite Studio.html', 'Map Layer Studio.html',
         'Longacre Art Studio.html', 'Combat Animation Studio.html', 'Political Movement Art Studio.html'}


def git(*args):
    return subprocess.check_output([*GIT, *args])


def manifest(commit):
    files, seen = {}, set()
    for record in git('ls-tree', '-rz', commit, '--', 'art-test', *sorted(PAGES)).split(b'\0'):
        if not record:
            continue
        entry, raw = record.split(b'\t', 1)
        mode, kind, oid = entry.split()
        name = raw.decode('utf-8')
        if mode not in (b'100644', b'100755') or kind != b'blob' or name.casefold() in seen:
            raise ValueError(f'Unexpected type or duplicate: {name}')
        if name not in PAGES:
            if (not re.fullmatch(r'art-test/(?:[A-Za-z0-9_-]+/)*[A-Za-z0-9_-]+\.(?:css|js|json|ogg|png|ttf|webp)', name)
                    or re.search(r'/(?:saves?|configs?|settings|profiles?|checkpoints?|con|aux|prn|nul|com\d|lpt\d)[/.]', name, re.I)
                    or re.search(r'/(?:hells-bubbies|saves?|slots?|config|settings|profile|checkpoint)[_-].*\.json$', name, re.I)):
                raise ValueError(f'Unexpected desktop asset: {name}')
        files[name] = oid
        seen.add(name.casefold())
    missing = (PAGES | {'art-test/chapter-engine.js', 'art-test/folken-pixel.ttf'}) - files.keys()
    if missing:
        raise ValueError(f'Missing tracked files: {sorted(missing)}')
    return {PREFIX + name: files[name] for name in sorted(files)}


def blobs(files):
    # Read one object at a time, independent of the worktree and line-ending settings.
    with subprocess.Popen([*GIT, 'cat-file', '--batch'], stdin=subprocess.PIPE, stdout=subprocess.PIPE) as proc:
        for name, oid in files.items():
            proc.stdin.write(oid + b'\n')
            proc.stdin.flush()
            found, kind, size = proc.stdout.readline().split()
            data = proc.stdout.read(int(size))
            if found != oid or kind != b'blob' or not data or len(data) != int(size) or proc.stdout.read(1) != b'\n':
                raise ValueError(f'Invalid Git object for {name}')
            if name.endswith('.json'):
                meta = json.loads(data)
                if isinstance(meta, dict) and ('checkpoint' in meta or {'scene', 'quest'} <= meta.keys()
                                               or {'muted', 'music', 'effects'} <= meta.keys()):
                    raise ValueError(f'Player data in {name}')
            yield name, data
        proc.stdin.close()
        if proc.wait():
            raise ValueError('Git object read failed')


def build(path, files):
    # Fixed ZIP metadata and stored media give identical bytes on Windows and Linux.
    with ZipFile(path, 'x') as archive:
        for name, data in blobs(files):
            info = ZipInfo(name)
            info.create_system = 3
            info.external_attr = 0o100644 << 16
            archive.writestr(info, data, compress_type=ZIP_STORED)


def verify(path, files):
    with ZipFile(path) as archive:
        if archive.namelist() != list(files) or archive.comment:
            raise ValueError('Unexpected paths, order, duplicates or missing entries')
        for name, data in blobs(files):
            info = archive.getinfo(name)
            if (info.orig_filename != name or info.external_attr != 0o100644 << 16
                    or info.date_time != (1980, 1, 1, 0, 0, 0) or info.create_system != 3
                    or info.compress_type != ZIP_STORED or info.file_size != len(data) or info.compress_size != len(data)
                    or info.extra or info.comment or archive.read(info) != data):
                raise ValueError(f'Archive differs from Git: {name}')
    digest = hashlib.sha256()
    with path.open('rb') as stream:
        for chunk in iter(lambda: stream.read(1024 * 1024), b''):
            digest.update(chunk)
    return digest.hexdigest()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--ref', default='HEAD', help='Git tag or commit (default HEAD)')
    mode = parser.add_mutually_exclusive_group(required=True)
    mode.add_argument('--out-dir', type=Path, help='write a new ZIP and SHA-256 file')
    mode.add_argument('--verify', type=Path, help='compare an existing ZIP with --ref')
    args = parser.parse_args()
    commit = git('rev-parse', '--verify', '--end-of-options', args.ref + '^{commit}').decode().strip()
    files = manifest(commit)
    path = args.verify or args.out_dir / NAME
    sidecar = path.with_suffix('.zip.sha256')
    if args.out_dir:
        args.out_dir.mkdir(parents=True, exist_ok=True)
        if sidecar.exists():
            raise FileExistsError(sidecar)
        build(path, files)
    checksum = verify(path, files) + '  ' + path.name + '\n'
    if args.out_dir:
        with sidecar.open('x', encoding='ascii', newline='\n') as out:
            out.write(checksum)
    elif sidecar.exists() and sidecar.read_text(encoding='ascii') != checksum:
        raise ValueError('SHA-256 file does not match')
    print(f'Verified {len(files)} files, {path.stat().st_size} bytes, commit {commit}')
    print(checksum, end='')


if __name__ == '__main__':
    main()

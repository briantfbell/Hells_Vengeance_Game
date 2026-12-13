"""Run with Python 3.10 or newer to check the portable PC package safeguards."""
import hashlib
import importlib.util
from pathlib import Path
import subprocess
import sys
from tempfile import TemporaryDirectory
from warnings import catch_warnings, simplefilter
from zipfile import ZipFile, ZipInfo

script = Path(__file__).resolve().parents[1] / 'scripts' / 'package-pc.py'
spec = importlib.util.spec_from_file_location('package_pc', script)
pc = importlib.util.module_from_spec(spec)
sys.dont_write_bytecode = True
spec.loader.exec_module(pc)
passed = []


def rejects(label, action):
    try:
        action()
    except (ValueError, FileExistsError) as exc:
        print(label, str(exc)[:95])
        passed.append(label)
    else:
        raise AssertionError(label)


with TemporaryDirectory(prefix='hv-pc-faults-') as folder:
    root = Path(folder)
    pc.GIT = ['git','--no-replace-objects','-C',str(root),'-c','core.ignorecase=false']
    pc.git('init', '-q')
    def add(name, data, mode='100644'):
        oid = subprocess.check_output([*pc.GIT, 'hash-object','-w','--stdin'], input=data).strip().decode()
        pc.git('update-index','--add','--cacheinfo',mode,oid,name)

    for name in [*pc.PAGES,'art-test/chapter-engine.js','art-test/folken-pixel.ttf','art-test/music/test.ogg','art-test/future.png']:
        add(name,b'test')
    add('art-test/source.json',b'{"sprite": []}')
    add('save.json',b'{"checkpoint":1}')
    add('docs/config.json',b'{"config":1}')
    base = pc.git('write-tree').strip().decode()
    files = pc.manifest(base)
    assert pc.PREFIX+'art-test/future.png' in files
    assert not any(name.endswith('save.json') or name.endswith('config.json') for name in files)
    path=root/'correct.zip'
    pc.build(path,files)
    assert pc.verify(path,files) == hashlib.sha256(path.read_bytes()).hexdigest()
    rejects('do not overwrite', lambda:pc.build(path,files))
    for name,mode in [('art-test/hidden.link','120000'),('art-test/link.png','120000'),('art-test/Config.json','100644'),
                      ('art-test/saves/slot1.json','100644'),('art-test/hells-bubbies-boat.json','100644'),
                      ('art-test/slot-1.json','100644'),('art-test/CHAPTER-ENGINE.js','100644')]:
        pc.git('read-tree',base)
        add(name,b'{}',mode)
        rejects(name,lambda:pc.manifest(pc.git('write-tree').strip().decode()))
    pc.git('read-tree',base)
    regular = pc.git('ls-tree','-rz',base,'--','art-test',*sorted(pc.PAGES))
    helper = pc.git
    pc.git = lambda *unused:regular.replace(b'art-test/future.png',b'art-test/COM1.png')
    rejects('reserved device name',lambda:pc.manifest(base))
    pc.git = helper
    pc.git('update-index','--force-remove','--','PLAY-ON-PC.txt')
    rejects('missing instructions',lambda:pc.manifest(pc.git('write-tree').strip().decode()))
    for n,body in enumerate([b'{"scene":"street","quest":{}}',b'{"checkpoint":{}}',b'{"muted":true,"music":50,"effects":10}']):
        pc.git('read-tree',base)
        add('art-test/ordinary.json',body)
        rejects('disguised player record '+str(n),lambda:list(pc.blobs(pc.manifest(pc.git('write-tree').strip().decode()))))
    for n,key in enumerate(['extra','duplicate','links','changed','missing','reordered','time']):
        bad=root/(str(n)+'.zip')
        with ZipFile(path) as old, ZipFile(bad,'x') as out, catch_warnings():
            simplefilter('ignore')
            entries=old.infolist()
            if key=='missing':entries.pop()
            if key=='reordered':entries.reverse()
            for i,e in enumerate(entries):
                data=old.read(e)
                if i==0:
                    if key=='links':e.external_attr=0o120777<<16
                    if key=='changed':data=b'edit'
                    if key=='time':e.date_time=(2026,1,1,0,0,0)
                out.writestr(e,data)
            if key=='extra':out.writestr(pc.PREFIX+'saves/slot.json',b'{}')
            if key=='duplicate':out.writestr(entries[-1],b'test')
        rejects('archive '+key,lambda:pc.verify(bad,files))
print('PASS',len(passed),'rejection checks')

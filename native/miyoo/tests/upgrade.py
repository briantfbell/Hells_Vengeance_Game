"""Run a game-only merge in a temporary tree. No mounted SD card is needed."""
from hashlib import sha256
from pathlib import Path
import runpy
import sys
from tempfile import TemporaryDirectory
from zipfile import ZipFile

BASE = Path(__file__).resolve().parents[1]
PACK = runpy.run_path(str(BASE / "package-onion.py"))
APP = PACK["PREFIX"]
FIXTURES = BASE / "tests" / "fixtures"


def merge(archive, root):
    for name in archive.namelist():
        if name.startswith(APP):
            archive.extract(name, root)


def upgrade(candidate, previous=None):
    # The original v76 Windows ZIP predates Unix metadata. Only accept its
    # exact published bytes. Every newer input must pass all modern checks.
    if previous and sha256(previous.read_bytes()).hexdigest() != (
            "1143aadf063782fd3d2a4971120377ec3587cfb5f3d70b90b94045e578418a55"):
        PACK["verify"](previous)
    digest = PACK["verify"](candidate)
    checksum = candidate.with_suffix(".zip.sha256").read_text(encoding="ascii").split()
    if checksum != [digest, candidate.name]:
        raise ValueError("Checksum or filename mismatch")
    with TemporaryDirectory(prefix="hv-merge-") as tmp, ZipFile(candidate) as update:
        root = Path(tmp)
        if previous:
            with ZipFile(previous) as old:
                merge(old, root)
        keep = {
            ".tmp_update/startup/hells-vengeance.sh": b"installed selector",
            ".tmp_update/config.json": b"Onion settings",
            "Themes/Custom/skin/extra/bootScreen.png": b"active theme",
            "App/Other/config.json": b"unrelated app",
            APP + "saves/preferences.json": b'{"version":1,"musicPercent":35}',
            APP + "saves/preferences.json.bak": b'{"version":1,"musicPercent":60}',
            APP + "saves/quick-dice.json": b"true",
            APP + "saves/quick-dice.json.bak": b"false",
            APP + "saves/previous-campaign.json": (FIXTURES / "checkpoint-v2.json").read_bytes(),
            APP + "saves/previous-campaign.json.bak": b"earlier campaign",
        }
        for i, name in enumerate(["checkpoint"] + ["slot-" + str(n) for n in range(1, 5)]):
            path = APP + "saves/" + name + ".json"
            keep[path] = (FIXTURES / f"checkpoint-ui-v{76-i}.json").read_bytes()
            keep[path + ".bak"] = (FIXTURES / f"checkpoint-ui-v{71-i}.json").read_bytes() \
                if i < 3 else (FIXTURES / "checkpoint-v2.json").read_bytes()
        for name, data in keep.items():
            dest = root / name
            dest.parent.mkdir(parents=True, exist_ok=True)
            dest.write_bytes(data)
        before = {p.relative_to(root).as_posix() for p in root.rglob("*") if p.is_file()}
        merge(update, root)
        installed = {name for name in update.namelist() if name.startswith(APP)}
        after = {p.relative_to(root).as_posix() for p in root.rglob("*") if p.is_file()}
        if before | installed != after:
            raise ValueError("Unexpected files added or removed")
        for name, data in keep.items():
            if (root / name).read_bytes() != data:
                raise ValueError("Changed protected file " + name)
        for name in installed:
            if (root / name).read_bytes() != update.read(name):
                raise ValueError("Incorrect installed bytes for " + name)
        print(f"Verified {len(installed)} installed files and {len(keep)} protected files")


if __name__ == "__main__":
    if len(sys.argv) not in (2, 3):
        sys.exit("Use upgrade.py UPDATE.zip [PREVIOUS.zip]")
    upgrade(*map(Path, sys.argv[1:]))

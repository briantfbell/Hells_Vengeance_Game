# Portable PC release

Players can follow [PLAY-ON-PC.txt](../PLAY-ON-PC.txt). These build steps require a Git checkout and Python 3.10 or newer. Use a new output directory outside the source tree.

```sh
python tests/pc-package.py
python scripts/package-pc.py --ref HEAD --out-dir ../pc-build
python scripts/package-pc.py --ref HEAD --verify ../pc-build/Hells-Vengeance-PC-v108.zip
```

Use the same commit in both commands. For a release, substitute its full Git commit or tag for HEAD. The builder reads Git objects directly. It excludes local changes and untracked files, sorts paths and writes fixed timestamps and permissions. Existing outputs are protected. After an interrupted build, use a fresh directory and publish only a fully verified ZIP with its SHA-256 file.

The archive has one Hells-Vengeance-PC folder containing the six HTML pages, the playing guide and all tracked art-test files. The audio and pictures are already compressed. Storing them as-is keeps ZIP output identical across compression-library versions. The verifier checks every path, file type, size and byte against the selected Git commit, then checks the adjacent checksum when supplied.

The [negative tests](../tests/pc-package.py) exercise missing instructions, unsupported file types, reserved names, duplicate paths, symlinks, player data and modified ZIPs. Inspect newly introduced assets before release. The filename and JSON checks only recognize known data shapes.

## Release check

1. Extract into a new folder and launch index.html offline in a clean browser profile. Start the campaign, select a lead and reach Kintargo.
2. Export a test party from an earlier folder. Import it in the new folder, verify the party and location, then reopen the page and Continue. Use disposable test saves throughout.
3. Check the handheld preview and all five studios. Run the desktop campaign and replay audits on the same source revision.
4. Compare [offline lighting](offline-v101/README.md) at the title, the Kintargo quay and a colored battle. Check Reduced motion, too.
5. Use Show paths on the street and tab to Restart chapter. Walk to the Silver Star and press Enter. Check that the field came back into view and the party entered the shop. Also check direct button activation before moving.
6. Download the public ZIP and checksum into another directory. Repeat verification against the same commit and compare its SHA-256 with the tested copy.

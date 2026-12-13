# Saving after the final banquet

The game returns to the main menu after the final checkpoint succeeds. If storage stays unavailable, you remain aboard with the party intact. Pause offers **Save checkpoint**. If a request to leave cannot save, **Cancel** is selected first.

| Earlier result after one failed write | Corrected result after the same failure |
| --- | --- |
| ![An incorrect scene error remained on the boat after the retry succeeded](banquet-recovery/before.png) | ![The main menu offers Continue after the retry succeeds](banquet-recovery/after.png) |

## Verification

A Windows QuickJS and SDL preview used a private save folder and injected file-open errors. The run started at the pre-banquet checkpoint earned by completing the scouting and planning scenes from the Chapter 65 fixture.

- A single out-of-space error interrupted the first temporary file. The ordinary end-of-scene attempt succeeded, leaving the completed banquet in the primary file and the pre-banquet party in the backup. **Continue** reopened the completed boat with the same health, equipment, potions and ability uses.
- With persistent storage-full or read-denied errors, the game stayed aboard, reported the failed save and preserved the original primary and backup files byte for byte. A request to leave still opened the confirmation below.
- A separate read failure on boot offered a retry. At the title, an unreadable checkpoint left the player in the menu. If the first save of a new game failed, the previous campaign survived. With no previous save, the player could choose a lead again.

![Cancel is selected when leaving would discard unsaved progress](banquet-recovery/unsaved.png)

After native campaign preparation, run `node --test native/miyoo/tests/chapter66.test.cjs native/miyoo/tests/exit-recovery.test.cjs native/miyoo/tests/storage-interface.test.cjs`. These checks simulate storage failures. Actual SD-card removal and power loss on a physical handheld remain untested.

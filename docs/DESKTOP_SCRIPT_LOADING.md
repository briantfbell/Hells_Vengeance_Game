# Desktop startup and recovery

Keep the complete **art-test** folder beside **index.html**. When replacing an offline copy, extract the whole ZIP together. If you move to another folder or server address, export your save from the old copy first. Clearing browser data can erase local saves.

If a script fails to load, the game names the first missing file. Restore the full folder or reconnect, then choose **Reload game**. If only the title artwork is unavailable, choose **Retry loading** to request the image again on the same page.

| Earlier behavior | After the fix |
| --- | --- |
| ![Continue stopped on an empty street when Edge reused an older script](script-loading/stale-before.png) | ![The same Continue shows the party, objective and marker after walking right](script-loading/stale-after.png) |
| ![A missing engine left Gathering the party on screen indefinitely](script-loading/missing-before.png) | ![The game identifies chapter-engine.js and offers Reload game](script-loading/missing-after.png) |

## Stale cache check

The bundled local server asks browsers to skip caching. A private test host on Windows simulated a static site with a partial update. Headless Edge first opened one version, then reopened the same address with handheld layout after a version change. The host allowed just one of the 103 scripts to stay fresh for ten minutes. Browser transfer sizes and server requests confirmed that Edge reused that script and fetched the other 102.

The v96 engine called `executionPose`. The v97 chapter supplied `fieldPose` instead. Mixing those two files in either direction stopped the first street frame after **Continue**, even though the affected staging occurs in Chapter 6. The current chapter accepts either name. The current engine also accepts the older chapter, which lacks the newer gate and mounted staging flags.

With the revised engine or chapter, all eight combinations with v96 and v97 passed in both update directions. The party moved right, the next frame rendered and the stored checkpoint stayed intact. Both older-script cases also passed at Dusk in the Square, and both partial offline copies resumed in Kintargo. These checks cover the specific staging interface. Other files should still come from one complete release.

## Missing files

Eight separate script failures recovered with Enter, a click or a tap after the file was restored. A completely missing art folder also recovered at 640 × 480, 1366 × 768 and 390 × 820. With only the title image missing, the local file and HTTP checks retried the image, continued the saved game and walked without reloading the document. No browser caches or campaign save formats changed.

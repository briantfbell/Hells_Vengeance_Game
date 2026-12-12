# Fallen adversaries

Balisse folds his wings over his shoulder. Vokadus falls back against his cloak.
The manticore rests its face on one forepaw with the wings folded.
Fex lies beside his book. Viona and the champion retain their different
armor, shield, cape and polearm. See [the source references and generation
prompt](FALLEN_POSES.json) for the new transparent atlas.

## Field

Each row shows the same position at game resolution. The first two columns
replay Miyoo draw commands using the earlier and current baked poses, holding
party positions and scenery constant. The third uses the desktop field renderer
with the corresponding campaign state. These are software captures.

![Before and after on Miyoo alongside the desktop result](fallen-adversaries-field.png)

The manticore is still airborne when the fort party has driven it off.
On a normal throw the descent starts at 420 ms and finishes at 860 ms.
It stays down during the Chronicle and the transition into the keep search.
Reduced motion goes straight to the landing. Both editions share this timing
in `FortArc.npcs`. The quest flag still changes after the Chronicle.

## Combat

These are individual Miyoo combat draws at their recorded opacity on a plain
background so the silhouettes are easy to compare. The new combat poses all use
170/255 opacity. Field poses retain full opacity.

![Before and after in combat](fallen-adversaries-combat.png)

Two rows of three 128-pixel cells replace the separate rotated rows in
Chapters 30 and 47 and cover four additional enemies. The three affected
24-bit BMP files together use 184,266 fewer bytes. Field poses reuse their
original cells. The combat label solver measures the shared rows directly.

## Checks

Run `node --test tests/fallen-adversaries.test.cjs` from the repository root,
then from `native/miyoo` after regenerating and preparing the assets.
The tests check source rectangles, standing and fallen selections, opacity,
anchors, label bounds, baked margins and both throw modes. The full route
observer recorded 74 battle starts. Across that run, rotated enemy combat
draws fell from two to zero. Rotated field figures fell from 19 distinct IDs
in 22 scene and ID combinations to 13 IDs in 16 combinations. These counts
cover the observed route only.

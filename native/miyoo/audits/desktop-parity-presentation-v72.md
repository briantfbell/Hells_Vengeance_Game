# Desktop presentation parity audit - native v72

Audit date: 2026-11-26. Scope: new desktop-to-native gaps and improvement opportunities. Previously discussed panels, text styling, portraits, current J'Mal artwork, startup/main/pause layout, battery, music levels, dice, quest markers, actor/coffin layering, execution pikes, walking, world water/lamps/ambient and grease/fire/smoke revisions are excluded from the findings below. No production code, generated campaign, asset, ZIP, SD card, source branch or release was changed.

## Coverage and method

The source AST census in [build/desktop-parity-audit-v72/presentation/module-hook-census.json](native/miyoo/build/desktop-parity-audit-v72/presentation/module-hook-census.json) covers all **70 complete source IIFE modules**, **34 read-only presentation getters** and **153 public presentation-hook export entries**. Each source module is present verbatim after removing only those getters. This proves source inclusion, not visual equivalence.

The audit additionally inspected the replaced chapter-engine renderer, `combat-art.js`, `presentation-polish.js` and its CSS, `sprite-clean-rects.js`, `scene-layers.js`, the native draw dispatch, atlas recipes/baking and the active native helper APIs. Generic `mapImage`, `effects`, `drawWater`, `effect`, `drawActor` and `drawSupport` dispatch was traced, alongside bespoke early-chapter props/poses, Tannery/Bath/Pursuit, sermon/Compact, mounted sequences, church support/rituals, Fort/Court, Dinyar, Molthune and Ilnius hooks. Internal draw helpers reached through their parent `effects()` are not falsely classified as omitted merely because the native renderer never names them directly. Several special renderers are deliberately represented by baked metadata instead of invoking the browser Canvas function, such as Fastness undead tint, Tathlum patrols and scene/cell/frame crops.

New checks use the actual source controller driver from retained checkpoints, plus one fresh new-game opening. They record real draw calls and unchanged source state in isolated Node sessions. They do not use the game's real saves. Parent audit evidence supplies continuous full-campaign scene/encounter coverage. No new ARM build or physical-device test is claimed by this audit; the retained v72 ARM checks establish only their documented scenarios.

## Confirmed new parity gaps

### P2 - The open Longacre gate replaces the entire map instead of the source's gateway patch

Desktop source: [art-test/scene-layers.js:59](art-test/scene-layers.js:59) through line 63. When `map.openGatePatch` is true, the desktop draws `art.longacre_jail`, clips a ten-point gateway polygon, then draws the open-gate image only inside that polygon. [art-test/political-movement.js:7](art-test/political-movement.js:7) installs this mode on **gate_watch, escape_jail and gramel_gate**.

Native: [native/miyoo/prepare-assets.ps1:35](native/miyoo/prepare-assets.ps1:35) bakes the complete selected image directly. All three [build/assets.json](native/miyoo/build/assets.json) descriptors retain `openGatePatch:true`, but the bake and native backdrop never implement it. [native/miyoo/render.js:270](native/miyoo/render.js:270) loads that full baked image.

Proof: [presentation/open-gate-composite.json](native/miyoo/build/desktop-parity-audit-v72/presentation/open-gate-composite.json) compares the shipped gate BMPs against the closed-jail base outside a deliberately enlarged gateway bounding box `(160..240,65..165)`. Each has **247,619 changed pixels outside that box**, including **32,104 courtyard pixels** far from the door. The source composite would leave those outside pixels at the closed-jail base. This is a scene-art composition discrepancy, distinct from the previously fixed UI title-bar/map-offset issue.

Reproduce: follow the original gate-watch, jailbreak escape or Bo arrest route; compare the courtyard/building composition with the desktop. Restore the source polygon composite during asset preparation and include both source files, polygon and layer metadata in its cache recipe. No collision/story change is needed.

### P2 - Church assault weapons function correctly but their source combat artwork is absent

Desktop: [art-test/church-assault.js:149](art-test/church-assault.js:149) through line 151 equips Freya's naginata, Jason's lucerne hammer and J'Mal's kukri. [art-test/combat-art.js:9](art-test/combat-art.js:9) through line 12 selects `CHURCH_WEAPON_FRAMES` from [art-test/church-cast.js:16](art-test/church-cast.js:16) for those equipped weapons. The existing `church-weapons-packed-v1.png` contains all three correct source attack sets, including current J'Mal's red skin, black hair and leather armor.

Native: [native/miyoo/church-assets.cjs:3](native/miyoo/church-assets.cjs:3) through line 24 includes the cast but never bakes the weapon sheet. [native/miyoo/render.js:91](native/miyoo/render.js:91) through line 118 chooses generic party attack rows, with special handling only for scimitar, plate and enlarged-hall Freya. There is no ordinary church-loadout model selection.

Proof: from the actual Chapter Six checkpoint, normal inputs execute churchArcRoad, missingRemains, followChurchTracks, breachChurch and entryFight. All three source weapons are equipped. `art['church-weapons-packed-v1.png']` is absent; three actual attack animations still select generic `actions` rows J'Mal=1, Freya=0 and Jason=3. [presentation/church-loadout-and-fallen.json](native/miyoo/build/desktop-parity-audit-v72/presentation/church-loadout-and-fallen.json) retains all draw calls and no runtime errors.

Reproduce: attack normally in the church entry/hall/sanctuary. Preserve the existing damage/cost/equipment mechanics; add the source weapon model bank and select it for non-casting actions, retaining later plate and current-character artwork priorities. This is a distinct equipped-weapon appearance gap, not a reopening of the old J'Mal skin/armor correction.

### P2 - Freya's enlarged combat appearance disappears for the latter two church fights

Desktop: [art-test/church-assault.js:334](art-test/church-assault.js:334) through line 336 casts Enlarge Person. [art-test/chapter-engine.js:212](art-test/chapter-engine.js:212) keeps Freya at height **130** in church_hall, church_sanctuary and church_allamar. Normal source characters are 108/116 high depending on active selection.

Native: [native/miyoo/render.js:46](native/miyoo/render.js:46) uses height **145 only for church_hall**, and [render.js:114](native/miyoo/render.js:114) selects the enlarged atlas only for that fight. The other two fights return to the ordinary 110-pixel model.

Proof: the unchanged full `runChapterSevenChecks()` controller route captures height **145 -> 110 -> 110**, while the naginata remains equipped throughout. See [presentation/enlarge-person.json](native/miyoo/build/desktop-parity-audit-v72/presentation/enlarge-person.json). The source spell dialogue and fight mechanics still run; this is **visual staging**, not evidence that Enlarge Person's mechanics were removed.

Keep a consistent native enlargement across the same three source fight kinds. Native scaling need not literally copy desktop 130; its enlarged condition and weapon choice should match the recorded source event.

### P2 - Fallen-body presentation is lost in native fallback paths

Two related manifestations are confirmed.

1. **Viggo disappears immediately after temple victory.** Desktop [art-test/chapter-engine.js:856](art-test/chapter-engine.js:856) explicitly keeps `{id:'viggo',x:312,y:136,hp:0}` on the map after victory; [chapter-engine.js:785](art-test/chapter-engine.js:785) handles the prone body. Native [native/miyoo/render.js:277](native/miyoo/render.js:277) through line 282 adds Viggo only while `!quest.victory`. A fresh normal opening stopped by the test observer at the actual victory snapshot has `scene='temple'`, `quest.victory=true` and only the five party actors. The corpse is absent while the player takes the scimitar and plants the false evidence. See [presentation/viggo-victory.json](native/miyoo/build/desktop-parity-audit-v72/presentation/viggo-victory.json).
2. **Many ordinary defeated enemies become a small placeholder bar.** Desktop [chapter-engine.js:256](art-test/chapter-engine.js:256) draws the original combat model at reduced opacity when HP is zero. Native [render.js:73](native/miyoo/render.js:73) through line 86 substitutes a **48x4 brown bar** if the model lacks a special prone/down-idle recipe. An actual church-entry attack kills one acolyte while three remain at 18HP; the fallen acolyte has no prone recipe and therefore takes this fallback. The full draw/state evidence is in [presentation/church-loadout-and-fallen.json](native/miyoo/build/desktop-parity-audit-v72/presentation/church-loadout-and-fallen.json).

Reuse source fallen/faded artwork for fallback enemies and retain the source post-victory Viggo body. Keep existing bespoke fallen/hidden/summoned models as explicit exceptions. No change to deaths, HP or collision is required.

### P2/P3 - Riley's supplementary captive appearance is not injected

Desktop [art-test/presentation-polish.js:12](art-test/presentation-polish.js:12) through line 19 defines seven possible captive locations. [art-test/chapter-engine.js:857](art-test/chapter-engine.js:857) through line 858 appends the live Riley actor only when the active story NPC list does not already contain him. Native [native/miyoo/render.js:720](native/miyoo/render.js:720) constructs its actor list from party, campaignNPCs and townsfolk, without this supplementary actor injection.

This is one cross-agent feature with the story audit's missing optional Riley banter. It does **not** mean Riley is absent from all seven locations; modules that already return a Riley NPC retain him. Restore the supplementary actor and interaction together, preserving `rileyCaptured`, `rileyQuestioned`, `jailbreakHeard` and chapter-seven gates. The story report owns the detailed controller/content repro.

### P3 - Authored animation overlays on illustrated journeys are absent

Desktop [art-test/presentation-polish.js:98](art-test/presentation-polish.js:98) through line 115 contains **17 illustration-specific light/water layouts**. `setJourneyEffects` at line 117 builds them for every illustrated journey ([chapter-engine.js:79](art-test/chapter-engine.js:79)). [art-test/presentation-polish.css:145](art-test/presentation-polish.css:145) through line 184 supplies flickering warm/violet light and water-shimmer animation, masked over the illustration, with reduced-motion rules at line 185.

Native [native/miyoo/render.js:470](native/miyoo/render.js:470) through line 478 draws a static illustration and panel. None of the source layout metadata or equivalent overlay functions are present in the native pipeline. A valid native illustrated journey with `transition-kintargo-safehouse-v1.png` produces **identical draw calls after one second**; see [presentation/journey-animation.json](native/miyoo/build/desktop-parity-audit-v72/presentation/journey-animation.json). The authored illustration and text remain present. This is separate from the already fixed gameplay ocean/lamp animation and does not request changing the approved transition panel layout.

Restore only the authored overlay patches using existing assets and bounded native drawing, while preserving the current layout and source reduced-motion behavior. There is no need for regenerated art or paid services.

### P3 - Source sprite-clean rectangles are not applied when baking atlases

Desktop [art-test/presentation-polish.js:4](art-test/presentation-polish.js:4) applies `SPRITE_CLEAN_RECTS` before scaling selected frames. The corrections are defined in [art-test/sprite-clean-rects.js:1](art-test/sprite-clean-rects.js:1). Native [native/miyoo/prepare-assets.ps1:42](native/miyoo/prepare-assets.ps1:42) through line 55 crops/scales the original image without the cleanup mask, and no generator loads that metadata.

The recipe census finds **29 matching frame recipes**, not 29 visible defects. A nearest-neighbor source-to-target inspection confirms **nine retained target pixels** within the source's intended cleanup rectangles in four atlases: actions, chapter-4-world, chapter-4-combat and chapter-7-combat. Example: the generic Jason windup `actions.bmp(55,510)` is RGB(23,11,14), from source `(151,1084)` inside the authored clear rectangle. See [presentation/uncleaned-crops.json](native/miyoo/build/desktop-parity-audit-v72/presentation/uncleaned-crops.json) and [presentation/clean-rect-pixels.json](native/miyoo/build/desktop-parity-audit-v72/presentation/clean-rect-pixels.json). These are small stray-pixel artifacts, not missing character bodies.

Apply the existing masks before scaling and include their content/hash in the asset cache recipe, avoiding a stale cache when cleanup data changes.

## Other small source differences, lower priority

- The source Silver Star bell/loop/frayed-cut rope overlay ([art-test/chapter-engine.js:346](art-test/chapter-engine.js:346)) is represented by a single short/long vertical line in [native/miyoo/render.js:295](native/miyoo/render.js:295). This keeps interaction functionality but loses the authored bell clue/detail. Restore it as bounded primitive art if desired.
- Source watch/night blue tint is absent: [art-test/political-movement.js:58](art-test/political-movement.js:58) paints the solo-watch dimming, and [chapter-engine.js:883](art-test/chapter-engine.js:883) additionally tints church_watch/execution_square. Native `drawPoliticalProps` emits the watch label but no tint, and its ambient helper covers only the previously discussed street/briefing/burned-shop effects. These are static atmosphere differences, not new story or lighting-device bugs.
- Desktop quiet combat bands/ready-pose micro-movement and target framing are handled differently by the native renderer. The combat audit owns selection/reduced-motion/weaponless-render findings. Do not count every intentional coordinate/font/layout simplification as lost source content.

## Improvements beyond the individual fixes

1. Add a source-derived **visual state coverage table** to the existing scene/encounter coverage: equipped weapon, unarmed, enlarged, dead/faded, source NPC supplementation, map composite and illustrated journey overlay. A completed story or matching source hash must not automatically mark these states as verified.
2. Keep a small named desktop/native screenshot gallery at 640x480 for those states, backed by actual controller triggers and a few meaningful pixel/layer assertions. This would have caught the church equipment and gate composite differences while ordinary progression remained green.
3. Profile the final renderer on the physical Miyoo using representative four-/twelve-enemy effects and long scripted scenes. Record frame-time percentiles/input latency and peak asset loads before choosing further visual embellishments. QEMU and bounded source inspection do not measure physical-device responsiveness.

## Reproduction entry points

Run from `C:/Users/Brian/Desktop/Files/Claude/Toby_PF_Game/github-game`:

```powershell
node native/miyoo/build/desktop-parity-audit-v72/presentation/census.cjs
node native/miyoo/build/desktop-parity-audit-v72/presentation/probe.cjs
node native/miyoo/build/desktop-parity-audit-v72/presentation/extra-probes.cjs
```

`census.cjs` writes the 70-module/153-hook inventory. `probe.cjs` runs the normal church entry and three equipped attacks, observes an actual first enemy defeat, then compares a valid illustrated journey's draw calls over time. `extra-probes.cjs` follows the complete actual church chapter, records all three enlarged battle contexts, plays a fresh opening to the exact temple-victory snapshot (test observer stops there), and compares the three shipped open-gate BMPs outside the source gate region. These isolated test sessions do not alter source/runtime/real checkpoints or the release ZIP. The clean-rectangle pixel JSON is additional direct asset inspection evidence; it is not a claim of device screenshot validation.

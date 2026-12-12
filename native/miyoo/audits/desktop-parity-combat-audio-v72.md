# Desktop parity audit: combat, audio, controls and runtime - Miyoo v72

Audit date: 2026-11-26. Scope is new desktop omissions and useful handheld improvements, excluding the presentation fixes Brian already requested in this chat. This is an audit, not a new build or a production patch. No source generation, source pushes, SD-card operations, purchases, resets or paid services were performed.

The ordinary release's passed regression suite does not prove all desktop UI and animation hooks were carried across: many mechanics are copied verbatim while rendering and menus are rebuilt. The findings below were checked against both sides and, where practical, through normal controller helpers from retained actual ARM checkpoints. No new save corruption, progression blocker, unauthorized spell use or control crash was found in this sub-audit.

## Confirmed omissions

### CA-1 (P2): Selected-command explanations are missing from combat details

Desktop `commandSummary` explains the selected attack's damage dice, hit bonus and AC comparison; skills explain extra damage/conditions/drain; Guard explains +4 AC, halved damage and duration; consumables show healing and costs. `selectedCombatCommand` supplies these rows to the desktop handheld's combat-command view. Native SELECT opens a generic details overlay containing the latest log/die, enemy intentions and initiative, with no selected-command information. The party page lists names and remaining skill uses, not these rules. The player can select a skill whose behavior they cannot inspect at the point of decision.

Desktop evidence: `art-test/chapter-engine.js:513` (`commandSummary`), `:540` (`selectedCombatCommand`); `art-test/handheld-ui.js:58` through `:71` (Selected command / Combat help). Native evidence: `native/miyoo/render.js:529` (`details` rows); `runtime.js:1151` (SELECT always opens generic details).

Reproduction: enter the actual Chapter Seven church-entry battle, wait for the first party turn, highlight Attack or another command and press SELECT. The fresh probe captures the whole rendered frame (47 text calls, including underlying battle labels); its overlay shows the previous story die, enemy intentions and initiative rather than the highlighted attack's damage or rules. `commandSummary` and `selectedCombatCommand` are not compiled into the native game.

Suggested repair: provide a first SELECT page for the selected command, followed by enemy intentions/order/history pages, using the same authoritative stats and source command descriptions. Preserve the existing useful tactical details.

### CA-2 (P2): D-pad navigation does not match the displayed combat grid

Native command positions use two columns, but `combatKey` treats Up and Left identically as index -1, and Down and Right as index +1. Down from the upper-left Attack moves horizontally to the upper-right Skill, rather than down to Guard. Desktop `handleCombatKey` maps rows/columns to the displayed grid and skips disabled commands. Native also permits focus on unavailable commands and gives a notice only after confirmation.

Desktop evidence: `art-test/chapter-engine.js:580` through `:597`. Native evidence: `native/miyoo/runtime.js:950` through `:954`, and `render.js:409` through `:421`.

Fresh normal-input result: in the actual church-entry battle, J'Mal's five commands are Attack, Sneak Attack, Guard, Potion, Smoke bomb. D-pad Down from index 0 produces index 1; the displayed row below is index 2. Up returns to index 0. No resources or turns were consumed by this probe.

Suggested repair: use the displayed two-column geometry, wrap consistently over a short last row, and identify/skip unavailable actions. This is separate from the main-menu navigation already fixed.

### CA-3 (P2): Reese and Kuribu arrows are replaced by melee-slash effects

Desktop `renderAction` has a shared flight path for Reese, Kuribu and Ilnius Sylvestra: a shaft, arrowhead and fletching fly from the archer to the selected target during phases .38-.72. The native renderer ports that branch only for Ilnius Sylvestra. Reese and Kuribu fall through to the generic curved melee line. Reese's release-frame timing also differs: desktop changes from frame 1 to 2 at .38; native keeps frame 1 until .62.

Desktop evidence: `art-test/chapter-engine.js:242` (three-archer projectile), `art-test/combat-art.js:10` (Reese .38 release). Native evidence: `native/miyoo/render.js:107` (generic .62), `:128` (`drawIlniusArrow`), `:148` (Ilnius-only guard), `:179` through `:209` (generic slash).

Fresh normal-input result: the full original Chapter Seven audit records real Reese and Kuribu attack animations at .45-.68 phase. Both emit a generic Native.line slash. Evaluating the exact desktop branch for the same actor IDs at .5 phase emits three projectile fillRects plus translate/rotate. The original chapter still completes and its damage rules are unchanged. Evidence includes actor, target, phase and actual native drawing calls.

Suggested repair: generalize the existing bounded arrow helper for all three archer origins and retain Reese's authored .38 release threshold; preserve the Ilnius-specific negative origin offset.

### CA-4 (P2): El Guapo looks armed during the explicitly unarmed Pezzack ambush

The source deliberately exposes an Unarmed strike with 1D3+2 damage at Pezzack, and desktop `drawCombatIdle` immediately routes an unarmed actor to `drawActor` using the ordinary walking sprite rather than armed combat/attack art. Native commands and actual damage follow the unarmed rule, but `drawCombatActor` has no matching unarmed branch and selects the normal armed combatants/actions atlas.

Desktop evidence: `art-test/next-chapter.js:13`, `:214`, `:275`; `art-test/chapter-engine.js:256`. Native evidence: `native/miyoo/render.js:58` through `:124`; `runtime.js:932` correctly filters the weapon skill.

Fresh normal-input result: starting with the actual opening checkpoint, following voyage, instrument sale, blade disguise, rest and the original ambush produces battle `western_star_pezzack_ambush`. `unarmedWeapon('guapo')` is `{name:'Unarmed',move:'Unarmed strike',dmg:[1,3,2]}`, but drawing Guapo emits `combatants` rather than the source's walking sprite. This is a visual story contradiction, not incorrect combat damage.

Suggested repair: use the original unarmed rendering branch for idle/action and retain the generic impact without a sword slash. Do not change the existing unarmed mechanics.

### CA-5 (P3): Revoked Jason magic remains as a dead combat command

After the original public-discharge event, source `Inventory.skill` reduces Jason's spell uses to zero, `paintBattle` removes his Skill action, and `performActionImpl` rejects spell/mend/maximize. Native correctly hides Mend and Maximize and the shared action guard still prevents casting; it does not remove the default Skill row. The player sees Burning Hands [0] despite permanent story revocation.

Desktop evidence: `art-test/chapter-engine.js:607` and `:634`; `art-test/egorian-discharge.js:84` through `:92`. Native evidence: `native/miyoo/runtime.js:912` through `:932`. Existing `tests/chapter36.test.cjs:6` asserts only absence of Mend/Maximize, so it misses the Skill row.

Fresh normal-input result: from the actual Chapter 47 checkpoint, enter the Belde liberation battle and wait for Jason's normal turn. The command list includes Burning Hands [0]. Selecting it reports No uses remaining. Turn 2, HP 37 and uses 0 remain unchanged, with no animation. The full original Chapter 48 then completes normally. This is misleading UI, not a spell cheat or a softlock.

Suggested repair: apply the same source story gate to native command availability, including any future source restoration semantics rather than inferring them from zero charges.

## Separate improvement opportunities

These are not failures of the already-discussed compact panels, music default/volume, portraits, quest markers or recent effects.

- **Combat decision cues:** desktop has actor corner brackets/hover diamond, NOW/NEXT initiative and two recent log entries. Native uses highlighted name rows, an active-party heading and a fixed order list in SELECT; `log` retains only the newest message. Add an actor-level target cue and a compact Next readout, plus a short inspectable history. These preserve information currently spread across pages and help distinguish tightly grouped enemies. Desktop refs: `chapter-engine.js:268` (target brackets), `:464` (NOW/NEXT), `:500` (history). Native refs: `render.js:348` through `:433`, `runtime.js:90`. Current intent previews are present in SELECT and must not be described as absent.
- **Effects control and retained preferences:** desktop has a separate Effects 0/25/50/75/100 control and localStorage persistence; native effects are fixed full-strength and preferences are session-only. A small separate settings file could provide persistent preferences and independent effects control without touching campaign saves. This is an additional desktop capability, not a request to revisit the already-approved music default or range. Desktop refs: `game-audio.js:4`, `:58`, `handheld-ui.js:80`; native refs: `runtime.js:40`, `:981`, `audio.c:39`. The Miyoo hardware volume control already controls the total output.
- **Optional reduced-motion setting:** native declares `reduce.matches=false` with no player toggle. A component probe manually setting it true still changes Reese's idle frame after .53 seconds; the desktop phase helper would hold frame 0. Existing reduced tests cover particular effects, not all combat idles. If this comfort option is exposed, audit every idle/backdrop/action branch before advertising it. This is a component/accessibility gap, not evidence that a current user-selectable setting is broken. Desktop refs: `presentation-polish.js:5`, `combat-art.js:5`; native refs: `runtime.js:11`, `render.js:91` through `:99`.
- **Diagnostic version metadata:** `launch.sh:7` prints native opening build 4, and `config.json:1` calls the app a Kintargo opening hardware review. Bring these descriptions in line with the full campaign/build 72 so launch logs and Onion app metadata identify the installed version clearly.

## Positive coverage and adaptations

- All 18 inspected combat/mechanic functions are embedded verbatim: startBattle, activeUnit, livingEnemy, hitTarget, combatAC, potionRefusal, unarmedWeapon, combatOutcome, performActionImpl, finishBellflowerBoarding, advanceInitiative, enemyStrike, initiativeDefeat, damage, storyRoll, animateAction, actionPose and planEnemyRound. This covers action costs, hits/damage, refusal/undead behavior, AI plans, turn progression and the principal victory/defeat routing. Verbatim presence is structural evidence; the normal-input probes above add runtime evidence for the audited cases.
- The seven authored desktop OGG cue names all have packaged native PCM equivalents. All 14 source-derived fallback cues are present, totaling 21 valid, non-silent 22,050 Hz mono signed-16 WAVs. Each of the nine actual packaged sound-effect WAVs byte-matches PCM generated from the current desktop GameAudio.effect tone plans. No missing authored music track or effect kind was found. Native score variation and the generic ambient fallback follow the desktop scheduler. PCM/synth adaptation is not a claim of waveform-identical browser WebAudio timbre.
- Audio gain/loop/mixer, missing-device reporting, bounded score/effect buffers and four finite effect voices are implemented. No new unsupported audio format, missing cue, unbounded voice allocation or faulty resource write was found by reading audio.c and the immutable package data. Device audibility and latency were not measured.
- No confirmed held-A carry-through auto-confirm bug was found: main.c:223 dispatches only physical keydown edges with its own held bitset; say, closeDialogue, setScene and openOverlay clear native movement state. Browser GameInput's neutral re-arming is implemented differently, but its main accidental-confirm protection has a native equivalent. A low-priority difference remains: desktop world B tap emits Escape/pause, whereas native B tap does nothing and Start pauses. The native controls document Start, so this can remain a deliberate mapping decision rather than being called a critical bug.
- The 640x480 horizontal combat formation, bounded atlases, 30fps host cap, lack of browser pointer/numeric-key shortcuts and direct SDL audio are hardware/interface adaptations. Physical frame-rate comparisons are outside this code/Node audit.

## Evidence and verification limits

Frozen reproducible probe: `native/miyoo/build/desktop-parity-audit-v72/combat-audio/probe.cjs`. Run with Node from the repository or any working directory; it writes only its adjacent `probes.json`. The probe passed twice after the audio extension. It follows original Chapter Two/Seven/Forty-Eight interactions, runs the original chapter drivers for Seven/Forty-Eight, samples real action phases, confirms unchanged resource/turn results for rejected Jason magic, and checks all packaged audio data. The reduced-motion check is explicitly a component probe; the desktop arrow reference is the exact source rendering function in an isolated drawing recorder. This evidence does not claim new physical Miyoo screenshots or physical-device performance measurements.

Production/runtime/assets/build ZIPs, campaign fixtures and SD cards were not modified. Only this audit report and the evidence script/JSON under its dedicated build directory were written. No new build or release is appropriate for this audit-only request.

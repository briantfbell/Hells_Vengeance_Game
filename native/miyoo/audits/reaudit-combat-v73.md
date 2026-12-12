# Fresh combat, audio and comfort audit - Miyoo v73

Audit date: November 26, 2026. This is an audit of the current released v73 runtime against the desktop source. Runtime, assets, tests, packages, real saves, desktop files and GitHub releases were not changed. Only this report and dedicated evidence under `build/reaudit-v73/combat` were written.

The v73 combat command rules, geometric navigation, arrows, equipment art, source resource guards and separate persisted audio controls remain present. No new combat progression blocker, resource bypass, invalid targeting crash or missing audio cue was reproduced. The findings below describe a remaining comfort-setting defect and two practical feedback improvements. They do not re-report the repaired v72 findings.

## RC1 - P2: Reduced motion still animates dice, initiative, healing and armored Freya attacks

The player-facing Reduced motion preference is saved and correctly read, but several native rendering paths bypass it. This now affects an available setting, rather than the old v72 internal flag with no player control.

Reproduced with a strictly valid saved preference `{version:1,music:50,effects:100,reduced:true}`, actual Chapter Six / Chapter Twenty-One checkpoints, and ordinary chapter interactions/controller actions:

- In the church initiative reveal, between ages .033 and .233 seconds, displayed dice change faces and positions while the stored order remains identical. The native reveal always computes rolling faces, slide and bounce. Desktop disables initiative row animation under its reduced-motion media rule.
- A real party Attack rolls the stored result `[1]`. At ages .033 and .200 seconds its visible face changes from 2 to 9 and the die moves from `(29,388)` to `(28,384)`. Native rolling/total durations remain .52 / 1.05 seconds with Reduced motion On. Desktop suppresses the face-cycling timer and uses 80 ms rolling plus 120 ms result display.
- A real combat Potion advances the healing atlas through frames 3, 6 and 7 during its reduced 120 ms action. Desktop uses a fixed frame 3 with reduced opacity.
- Freya's actual solo duel against the two Egorian bodyguards uses her plate artwork. Her reduced-motion Attack still changes from frame 1 to frame 2. Desktop's plate model receives a constant `.55` animation phase, retaining frame 1.

Fresh ARM confirmation: root ran the isolated [reduced-native.js](native/miyoo/build/reaudit-v73/combat/reduced-native.js) override against the existing actual ARM executable under QEMU, using the real Chapter Six fixture and a valid persisted Reduced motion On file. The run exited zero and recorded `CONFIRMED NATIVE REDUCED MOTION STILL ANIMATES` in [reduced.log](native/miyoo/build/reaudit-v73/root/arm/reduced/reduced.log). Four fresh native BMPs retain both initiative frames and both real Attack roll frames. The attack requests and captures confirm face 2 at `(29,388)` followed by face 9 at `(28,384)`, while the authoritative result remains D20 `[1]`, modifier +8, total 9. Stored initiative order, all campaign fields during rendering and the saved preferences file remain unchanged. `runtime-hashes.txt`, `preferences.json` and `PASSED.txt` are adjacent to the log. Actual native metrics remain within the allocation caps, with no runtime/bridge errors. This confirms the two common-path manifestations on ARM; healing and plate-frame observations above remain Node source/controller evidence.

Native evidence: [roll timing](native/miyoo/runtime.js:144), [dice pose](native/miyoo/dice-presentation.js:2), [initiative motion](native/miyoo/render.js:318), [healing frame selection](native/miyoo/render.js:156), [plate frame selection](native/miyoo/render.js:70). Desktop evidence: [static dice and short waits](art-test/chapter-engine.js:33), [reduced action phase](art-test/combat-art.js:5), [fixed healing effect](art-test/combat-art.js:17), [initiative CSS](index.html:138).

Suggested repair: apply one reduced-motion presentation policy to native dice/reveal/action paths, retaining stored results and original impact/resource timing. Hold result faces without bounce/slide; use the source reduced roll waits and static healing/plate poses. Audit other exceptional actor/effect branches, particularly `extra.attackFrames`, after the common paths. Keep normal-motion dice and combat presentation as approved. Add controller-level reduced-motion coverage, rather than only component tests for individual new effects.

This does not mean all motion suppression is broken: v73 source-weapon/archer helpers, generic idle selection, ambient particles and illustrated overlays already have explicit reduced paths. Nor does it assert that reduced motion must eliminate ordinary player-controlled walking.

## RC2 - P3: Spent combat actions look available after the grid correctly skips them

On J'Mal's real first church-entry turn, use Smoke bomb, then Guard through the remaining party turns to his next turn. `quest.smokeUsed` is true and `NativeCombatUI.available('smoke')` is false. Twenty actual D-pad moves never focus Smoke, as intended. Its rendered label nevertheless remains exactly the same `  Smoke bomb`, gold `#f2dba9`, at the same coordinates before and after use. There is no `[0]` count or unavailable styling. Other depleted rows retain the ordinary label color, although their numeric zero provides a partial cue.

The player sees the command but the cursor jumps past it without a visible reason. This is a feedback issue; the source resource guard and new navigation work correctly. Desktop explicitly dims disabled combat buttons to .4 opacity.

Evidence: [Smoke row](native/miyoo/runtime.js:944), [availability](native/miyoo/combat-interface.js:7), [all command labels use the normal label style](native/miyoo/render.js:411), [desktop disabled styling](index.html:86).

Suggested improvement: use the existing muted text style for unavailable rows and show a source-accurate remaining count for Smoke. Preserve the current grid and skip behavior. An unobtrusive `Spent` label would also explain why a row cannot be selected.

## RC3 - P3: Current enemy intentions are pushed behind combat history

v73's new history is useful, but it precedes all current enemy intentions and initiative in the single paginated SELECT view. A real church-entry Round Two after Smoke plus Guards produces three details pages. Page One contains the selected command and old actions. The four current enemy plans begin near the bottom of Page Two; initiative begins on Page Three. The latest log is also repeated outside the bounded recent-history section before the plans.

This is not an absence of tactical information. It is an access-cost regression: as history fills, the player must page past prior actions to inspect the current opponent plans. The source desktop keeps its enemy-intentions panel directly available in combat. The real probe measured one page turn in this case; no larger page-count claim is needed to establish the ordering problem.

Evidence: [history before live intentions](native/miyoo/render.js:533), [bounded recent history](native/miyoo/combat-interface.js:81). Exact rendered pages and preview strings are retained as `findings.intentPaging` in the evidence JSON.

Suggested improvement: keep the selected command first, then current enemy plans and turn order, with action history afterward. A separate history tab or direct shortcut could preserve all twelve messages without making current tactical information harder to reach. Avoid removing the existing Next cue, useful command rules or the history itself.

## Audio and input checks

- The fresh private-session preference path applies saved music/effects/reduced values correctly. Actual Start → Y controls cycle music `Off,25,50,75,100,Off`; changing Effects independently to Off leaves music unchanged. Controller-written silent values survive a new private session.
- All nine packaged sound-effect WAVs still byte-match PCM derived from the current desktop tone plans. All seven authored score cues and fourteen source-derived fallback cues remain valid, non-silent 22,050 Hz mono signed-16 PCM. No missing track or effect kind was found.
- The source combat functions still own hit rolls, guard, damage, healing, skill/gift costs, target refusal and initiative. The spent-action probe confirms actual resource use and navigation restrictions. The reduced-motion probes preserve authoritative stored roll/order values and produced no runtime errors.
- The native host dispatches physical keydown edges through its held bitset. A new held-A accidental-confirm bug was not reproduced by this review. Modal overlays freeze game time; audio buses remain separate from campaign state.
- Root's fresh complete suites and release/native checks are separate evidence. This focused sub-audit did not repeat full campaign or shared ARM runners, regenerate sources, or manufacture new device timing claims.

## Other experience improvements to consider

These are optional improvements, not confirmed source omissions:

1. Bring thin HP bars and a clearer low-HP cue into the existing combat badge area. The native numeric HP is present and correct, but the source desktop bars make the six-person party easier to scan. Preserve space for artwork and the compact command panel.
2. Expose the existing native audio test more clearly when Effects is Off; “Playing test chime” currently describes a queued effect that correctly remains silent at zero effects gain. A short “Effects are Off” status can distinguish a preference from an unavailable audio device.
3. Profile frame time, input-to-frame latency and scene/score loading on the physical Miyoo before adding further effects. The 30 fps host cap, finite atlas/voice counts and passed allocation checks do not measure sustained responsiveness. Track worst-frame time, cold/warm map loads and interaction latency, then optimize the measured bottleneck.
4. Consider a separate optional fast-combat/fast-roll preference after reduced motion is made consistent. It should shorten waits without hiding the stored roll result or modifying RNG and turn rules. Normal-motion pacing is an explicit design choice, not an audit failure.

## Reproduction and limits

Run [probe.cjs](native/miyoo/build/reaudit-v73/combat/probe.cjs) with Node. It performs 31 focused assertions and writes only adjacent `results.json`; `probe.log` records its successful run. Evidence includes actual source-controller routes, command visual calls before/after resource use, reduced frames and timing, every SELECT page and all audio data checks. Profiles and their saves remain inside the Node harness, in memory.

The focused Node probes establish requested values/frame selections and controller logic. Root additionally confirmed reduced initiative and real Attack dice on the actual ARM executable under QEMU, retaining four fresh native screenshots and runtime hashes as described in RC1. Healing/plate details and the two feedback findings remain Node/source evidence. Neither layer measures physical Miyoo screen fluency, speaker audibility, audio latency or power-cycle behavior. Source references distinguish intended desktop reduced behavior from hardware adaptations. No critical combat failure was found within the audited cases; all possible choices, rare death permutations and device conditions are not exhaustively enumerated.

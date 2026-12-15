# Physical combat in v108

[Watch 11 before-and-after comparisons](attacks.mp4) · 16 seconds · silent

The left panel shows the v107 behavior. The right panel isolates the physical combat changes. Both panels use the same actors, targets, outcomes and animation phases. Each example uses the original art and renderer with a staged encounter. The desktop capture uses Edge. The handheld capture uses the native QuickJS and SDL code compiled on Windows. Physical Miyoo timing and battery use still need hardware testing.

## Facing and follow-through

El Guapo used to extend his rapier off the right edge on the handheld. He now steps above the neighboring party member, turns around his planted foot and thrusts toward Viggo. The native renderer mirrors only the requested frame from the existing sprite sheet.

![Before, El Guapo points to the right edge. After, he faces Viggo to the left.](rapier.png)

A single action clock now drives the windup, extension, contact and return. Freya’s Challenge holds the attack pose across the damage cue. The crossing cuts and critical sparks follow her sweep.

![Freya still has her blade extended when the two cuts meet on Viggo.](challenge.png)

## What to look for

- Jason swings the Lucerne hammer over J’Mal’s shoulder. J’Mal’s own Sneak Attack crosses two short cuts. Reese’s Silent Sentry leaves a cold trail and splinters at contact.
- The manticore’s spines fan out from the tail and converge on the target. A dire bear rakes with three claws.
- A miss gives the target time to step aside. Guard shows a shield and a smaller recoil. On defeat the actor settles into the existing encounter-specific pose.

The video samples each animation at approximately 30 steps per second, then displays the samples at 20 frames per second with brief holds at the ends. It crops the lower UI so the two battlefields can be read side by side. The game retains the original action durations and the 62% damage cue.

## Verification

Run `node --test tests/physical-action.test.cjs` from the repository root. For the handheld tests, run `node generate.cjs` and then `node --test tests/physical-action.test.cjs tests/enemy-label-layout.test.cjs` from `native/miyoo`.

The checks cover party abilities and equipment, enemy intents across three rounds, mirrored poses, unobscured labels, guard, dodge, critical hits, landing and reduced motion. The enemy sweep evaluated 1,164 physical-effect samples across the 70 nonparty stat entries. The busiest sampled physical effect used 60 native drawing calls before the shared impact sparks. The checks also reject any use of campaign randomness during these animations.

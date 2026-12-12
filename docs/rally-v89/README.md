# One HP at Valor’s Fastness

One of the [campaign pressure](../../scripts/campaign-pressure.cjs) runs reached Oppian with Freya at 1/44 HP. Everyone else was down. Potions, Mending and all limited attacks were spent. Retry loaded the same state. Even the backup on the gallery had the same wounds. There is no rest or return path before the fight.

**Rally and retry** now appears after a defeat in the ten linked Supply and Fastness encounters when the saved party has less than a quarter of its combined maximum HP. It brings each active companion up to at least 25% of maximum, rounded up. Higher values stay intact. Inventory, equipment, spent uses, progression and the opponents remain unchanged.

**Retry the encounter** is still the default. You can keep the precise challenge and try again. The story and first attempt are unchanged. Rally takes effect in the field. The next normal save keeps the new health. The game adds no save fields.

| Desktop before | Desktop after |
| --- | --- |
| ![The old two choices and stale enemy plans](old.png) | ![An explicit third option and a clear field](offer.png) |

| Windows SDL preview | Rematch |
| --- | --- |
| ![Five down, only Freya left](before.png) | ![Six eligible party members](after.png) |
| ![D-pad selection after defeat](choice.png) | ![The rescue still awaits](parapet.png) |

## Why a quarter

Starting at the Chapter 13 cave rest, seed 3927 with the skills policy generated the [old summit checkpoint](../../native/miyoo/tests/scenarios/fastness-summit-v88.json). Each cell below represents 2,000 new initiative and attack sequences from that checkpoint. There are no guarantees about any individual attempt.

| Health on return | Wins targeting Oppian first | Wins targeting the Archon first |
| --- | ---: | ---: |
| Original | 0 | 0 |
| At least a quarter | 1,943 | 1,986 |
| At least a third | 1,996 | 2,000 |

The smaller aid still allows a loss and leaves room for target selection. In the unassisted sample the party could lose before the player made a decision. The test covers a specific end-of-route crisis. It does not estimate the win rate for a typical party.

## Verification

* On a total of 210 HP, the 52 HP checkpoint offered help and the 53 HP checkpoint did not. Tests cover an unrelated defeat, another scene, a missing save and the end of the arc.
* Edge and native controller simulations loaded the same depleted party. With roll seed 2, ordinary Retry lost before the first decision. After selecting Rally, 24 ordinary attacks won. Both editions reloaded at the rescue with 11/9/0/0/9/8 HP and no replenished supplies. The desktop no longer leaves enemy plans over the defeat dialogue.
* [SDL check](../../native/miyoo/tests/fastness-retry.js) loads the same save, loses twice, checks both choices and plays through the full-strength rematch. The probe uses private files and no player data. The ARM workflow now runs it in the packaged game as well.

# Molthune · Chapters 63 and 64

## The Remorhaz Slope

The lid used to disappear between the walking sprites. During the ambush the company stood across Violetta’s route to the hut. On takeoff she rose directly over Freya.

The carrier now holds the coffin in front until it reaches the snow. The company steps aside during the existing 2.2-second ambush, watching her run to the hut before returning to formation. The gold diamond sits at the actual ward crossing. The launch starts from the original spots. Violetta banks clear as the company ascends, following the original 950 ms rise and fade. Her initial overlap with the leader can still be visible for a fraction of a second. The bank changes the picture only. Moving her waiting spot would have changed which tiles were walkable.

![Coffin in transit, Violetta crossing the slope and the party in flight](coffin93.png)

## The two departures

The old desktop renderer kept drawing opaque contact shadows below the fading figures. The result was four floating bars of shadow over the snow and a dark smudge where Draymus had left for Nidal. Both departures now use the same airborne treatment as the handheld. Actors standing on the ground keep their shadows.

![Desktop departures before and after, alongside the Windows SDL preview](air93.png)

## Verification

- Paired 35 SDL captures from the Chapter 62 checkpoint. The 25 changed frames cover the carry, ambush and flight. The ten other frames, final checkpoint and backup matched byte for byte. Peak SDL assets remained 8,916,962 bytes.
- Checked 64 seeded ambush approaches and 42 takeoff formations from valid interaction tiles. At 20 ms intervals from 980 through 2,060 ms in the escape, the closest party member was over 32 pixels from Violetta’s feet. From 190 through 770 ms of the launch, the minimum was over 28 pixels. These measurements cover the sampled formations.
- Compared the desktop shadow fix in 13 departure frames against the earlier staging pass. All changed pixels lay within the moving contact shadows. Eight grounded comparisons matched exactly.
- Both patches together passed 306 desktop tests, 501 native tests and all 747 frame checks in the isolated copy. Screenshots use the desktop canvas renderer and Windows SDL preview. No physical handheld timing was measured.

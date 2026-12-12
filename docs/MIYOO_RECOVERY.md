# Miyoo checkpoints, pause and exit

## Leaving the game

**Main menu** and **Exit to Root Menu** try to save a playable exploration state. If the write fails, **Cancel** is selected. Press **A** or **B** to return to Pause with your progress intact. You can try **Save checkpoint** again. To leave despite the failure, move down and confirm the choice to leave without saving. During a battle, dialogue or unfinished scene, the existing restriction on saving still applies.

![Exit prompt with Cancel selected after a checkpoint write failure](miyoo-recovery/exit-failed.png)

When SDL reports loss of input focus or application activity during gameplay, the game releases held movement, pauses and tries a normal checkpoint. A tile in progress saves at its last completed position. Existing overlays stay open. Boot and character selection keep their own controls. A mouse-only focus event has no effect.

A platform quit requests a safe checkpoint and returns to Onion even if the write fails. A sudden power loss or forced process termination may deliver no event. The battery readout uses Onion's cached information and never controls saving.

## Loading a checkpoint during dialogue

The native game now clears the campaign's dialogue and travel flags when replacing a session. It discards old timers and ignores input continuations from the abandoned session. This fixes a case where the mine encounter accepted target selection after loading a checkpoint but never carried out the attack.

To reproduce with the chapter 13 fixture, enter the Kantaria mines and win the fight. While the Chronicle still says “The defenders fall”, press **START**, **Down**, **Down**, **A**. Approach the fight again, confirm initiative and choose **Guard**. The action must resolve and advance initiative.

## Verification

After preparing the native campaign, run `node --test native/miyoo/tests/dialogue-reload.test.cjs native/miyoo/tests/exit-recovery.test.cjs`. The button replay also runs in the staged executable through `runDialogueReloadChecks()` in `native/miyoo/tests/dialogue-reload.js`. Start with a private copy of `checkpoint-chapter13-v15.json`.

The Windows SDL preview reproduced the rejected command before the fix and accepted it afterwards. The Node checks cover defeat, same-frame dismissals and reloads, late callbacks, repeated loads, new-game briefing and failed writes. Separate SDL event tests used temporary directories, dummy audio and video, and a deliberately unwritable checkpoint temporary path. The screenshot comes from that preview. Battery fixtures covered 7%, 0%, charging with no percentage and malformed input. A physical suspend and resume on a Miyoo has not been tested.

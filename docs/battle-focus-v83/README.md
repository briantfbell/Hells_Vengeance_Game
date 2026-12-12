# See who a command will affect

In the old Armory frame, Freya is healthy and the cursor still marks Dent. Pressing A on Potion would actually suggest Draymus at 9/30 HP. A similar mismatch in the Church put the native brackets on an enemy. These comparison frames use controlled injuries to make the error reproducible. The browser and Windows SDL host each replay the same fight and party within their pair.

| Before | After |
| --- | --- |
| ![Browser says Freya and marks Dent](cue-prior-potion.png) | ![Auto and the potion card show Draymus](cue3-potion.png) |
| ![Native targets an acolyte](before-native.png) | ![Native highlights Draymus in green](after-native.png) |

The cursor, footing, card and command details now use the same proposed recipient as the healing action. A valid injured selection takes priority. Otherwise the game offers the lowest eligible HP fraction. Opening the target list commits that suggestion to the cursor. Browsing never spends stock or advances a turn. The player can still inspect a full or injured ally and see why a potion cannot be used.

| Guard marks the acting party member | Inspecting a full-health ally |
| --- | --- |
| ![Green guard cursor clear of the forecasts](cue3-guard.png) | ![The leftmost party member remains visible](cue3-unavailable.png) |

In the Church replay without forced injuries, nobody needed healing. The native preview [reports that directly](full-native.png). A new SDL check visits this command before exercising the full-health refusal. The browser sweep covered 2,101 previews at each of six sizes, including a 320-pixel viewport. The hostile, friendly, smoke, guard, phase, scripted and busy cases also have direct checks.

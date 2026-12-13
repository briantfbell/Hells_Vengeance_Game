# Quick dice

Quick dice is off by default. Turn it on for shorter combat rolls. Each face and total still appears before the next action. A quick D20 lands with two taps. Damage and healing dice keep their deeper sound. Turn Quick dice off at any time for a slower roll.

- On desktop, open **Settings** at the title or press **P** during play and choose **Audio & dice**. Select **Quick dice** to switch it on or off.
- On Miyoo, press **START**, then **Y** for **Settings & Saves**. Press **Up** twice to reach **Quick dice**. Change it with **A**, **Left** or **Right**. **B** returns to the pause menu.

| Desktop settings | Miyoo settings |
| --- | --- |
| ![Quick dice enabled on the title screen](quick-dice/desktop-settings.png) | ![Quick dice selected after saving with music off](quick-dice/miyoo-settings.png) |

The change applies to the next ordinary combat roll. Initiative, fixed outcomes, scripted scenes and rolls outside combat keep their existing timing. Reduced motion takes priority. When an enemy strikes, the result appears on contact and stays visible through the follow-through. The next turn still waits for the full animation. This saves 220 ms per ordinary enemy hit or miss with Quick dice enabled.

## Timing and verification

Each cell gives the tumble time followed by the time the result stays on screen, in milliseconds. Rendering can add a frame.

| Edition | Default | Quick D20 | Quick damage or healing | Reduced motion |
| --- | ---: | ---: | ---: | ---: |
| Desktop | 420 + 330 | 160 + 330 | 260 + 330 | 80 + 120 |
| Miyoo | 520 + 530 | 160 + 330 | 260 + 330 | 80 + 120 |

Run `node --test tests/quick-dice.test.cjs native/miyoo/tests/quick-dice.test.cjs` from the repository root after preparing the native campaign. The native test uses the chapter 13 fixture and seed 48285 for the chapter 14 and 15 button replay. At 30 Hz the replay took 765.37 simulated seconds at default speed, 594.90 with the previous Quick dice and 553.17 with the shorter rolls. All three runs had the same 384 rolls, party health, both checkpoint files and 1,557 sound calls. Only the ordinary Quick D20 uses the shorter cue. The Miyoo screenshot comes from the Windows SDL preview.

## Reading the result

| Before | After |
| --- | --- |
| ![Old Armory text still showing the previous blow](quick-dice/old-contact.png) | ![Damage to J’Mal and the matching enemy action](quick-dice/contact.png) |
| ![The list of statues covered MISS](quick-dice/old-miss.png) | ![The missed attack appears over J’Mal](quick-dice/miss.png) |

The Armory captures are from the Windows SDL preview. The original contact check found all 367 animated enemy results visible for at least 233 ms. In the five-enemy Armory sequence, the Windows SDL simulation took 12.29 seconds with the previous Quick dice and 10.89 with the shorter rolls. Edge took 11.90 and 10.75 seconds respectively. All 12 dice results stayed visible for at least 330 ms in both previews.

The St. Ilnius captures are from Edge. Floating results move down only for party members under the enemy list. A normal, unhurried battle benefits from this change too.

## Storage and rollback

Desktop stores the option in `hells-bubbies-quick-dice-v1`. The native game writes a single boolean to `saves/quick-dice.json` and keeps the last valid version in `quick-dice.json.bak`. A missing or unreadable value with no usable backup defaults to off. If saving fails, the change applies only for the current session.

Quick dice leaves campaign saves, exported saves and existing audio and motion preferences untouched. Keep the entire `saves` directory when switching native versions. Older builds ignore the separate file, so the setting is available again after returning to a build that supports it.

[Armory and St. Ilnius timings with an audio comparison](quick-v98/README.md)

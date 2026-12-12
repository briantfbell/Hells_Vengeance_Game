# Quick dice

Quick dice is off by default. Turn it on for shorter combat rolls. Each face and total still appears before the next action. The die sound and result chime follow the animation. Turn it off again at any time for a longer look at each result.

- On desktop, open **Settings** at the title or press **P** during play and choose **Audio & dice**. Select **Quick dice** to switch it on or off.
- On Miyoo, press **START**, then **Y** for **Settings & Saves**. Press **Up** twice to reach **Quick dice**. Change it with **A**, **Left** or **Right**. **B** returns to the pause menu.

| Desktop settings | Miyoo settings |
| --- | --- |
| ![Quick dice enabled on the title screen](quick-dice/desktop-settings.png) | ![Quick dice selected after saving with music off](quick-dice/miyoo-settings.png) |

The change applies to the next ordinary combat roll. Initiative, fixed outcomes, scripted scenes and rolls outside combat keep their existing timing. Reduced motion takes priority. Attack animations, damage timing and control locks are unchanged.

## Timing and verification

Each cell gives the tumble time followed by the time the result stays on screen, in milliseconds. Rendering can add a frame.

| Edition | Default | Quick dice | Reduced motion |
| --- | ---: | ---: | ---: |
| Desktop | 420 + 330 | 300 + 330 | 80 + 120 |
| Miyoo | 520 + 530 | 300 + 330 | 80 + 120 |

Run `node --test tests/quick-dice.test.cjs native/miyoo/tests/quick-dice.test.cjs` from the repository root after preparing the native campaign. The native test uses the chapter 13 fixture and seed 48285 for the chapter 14 and 15 button replay. The initial 30 Hz simulation took 765.5 seconds at default speed and 605.7 with Quick dice. The 383 rolls, sound order, party health and both checkpoint files matched. These are simulated game times. The Miyoo screenshot comes from the Windows SDL preview.

## Storage and rollback

Desktop stores the option in `hells-bubbies-quick-dice-v1`. The native game writes a single boolean to `saves/quick-dice.json` and keeps the last valid version in `quick-dice.json.bak`. A missing or unreadable value with no usable backup defaults to off. If saving fails, the change applies only for the current session.

Quick dice leaves campaign saves, exported saves and existing audio and motion preferences untouched. Keep the entire `saves` directory when switching native versions. Older builds ignore the separate file, so the setting is available again after returning to a build that supports it.

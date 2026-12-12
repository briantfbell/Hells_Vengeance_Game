# Reading a crowded battle

The browser now follows the handheld’s separation of health numbers and bars. Every gauge has its own row. An exclamation mark identifies a standing actor at one quarter health or below. A character who is down has a word in place of the bar. Scripted conditions such as HIDDEN and BLINDED take the place of health in both the badge and the target list.

| Browser v81 | Revised browser |
| --- | --- |
| ![Five enemies and a wounded party in the Armory](old-armory-target.png) | ![Freya at three HP, J’Mal targeting Dent and Jason down](armory-target.png) |
| ![Dent’s counterattack with the old selector](old-armory-contact.png) | ![Larger damage and history rows during the attack](armory-contact.png) |
| ![Five archons at the fountain](old-ilnius-miss.png) | ![The same miss with a clearer turn order](ilnius-miss.png) |
| ![Jason’s commands](old-armory-ready.png) | ![Jason can choose an action again](armory-ready.png) |

The top pair uses deliberately low health to check the thresholds. The other three pairs are from controller play with Quick dice. All are 640×480 Edge captures. Each pair used the same encounter state and seed. The action results, party HP, last dice result and next eligible character matched for both fights.

## What the timing check caught

J’Mal took Dent from 19 to 7 HP. In v81 the disabled selector still showed 19 for 284 ms in a frame-by-frame playback. The selector had caught up by Dent’s counterattack, shown above. During an action the new layout leaves HP to the live badges and gives the outcome the width of the screen. The selector becomes visible again when the player gets control.

## Text and navigation checks

- Tested 74 encounter lineups for two rounds each. The longest target name was substituted to stress the available space. At each of six window sizes, 686 lines included the acting character, next turn and enemy plans. Previously Fex’s Ritual lightning clipped El Guapo at every size. No line overflowed in the revised pass. At 640×480 the smallest fitted line went from 6.72 to 8.35 pixels and the ordinary size rose from 8 to 10.
- The six windows were 320×240, 390×844, 640×480, 812×375, 960×720 and 1536×864. Each passed 2,101 command and target previews. The player can still choose targets by controller, keyboard and pointer, cancel a choice and review a blocked potion.
- The native combat controls and dice rules are unchanged. The [v80 ARM frames](../../native/miyoo/audits/ui-v80.md) show the handheld’s separate layout.

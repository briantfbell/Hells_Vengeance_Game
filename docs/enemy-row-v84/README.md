# Above the helmets

With four or five enemies in a row, each HP bar used to cut across a face. The Armory also abbreviated Dent and Bo to “De.” and “Bo.” The new row fits both names and all three numbered Rangers. The target card still gives the full name, HP, armor class and plan.

| Windows SDL before | Windows SDL after |
| --- | --- |
| ![Dent’s eyes behind the first gauge](armory-before.png) | ![Dent selected, with Bo and three Rangers beside him](armory-after.png) |
| ![Acolytes behind their labels](church-before.png) | ![Fourth acolyte selected at one HP](church-after.png) |

## Campaign check

The earlier whole-campaign geometry test sampled side labels only. Including the crowded fights found 602 of 734 samples where a reserved label area overlapped at least one opaque sprite pixel. The highest visible pixel during recoil was on row 47. The new bar sits on rows 41 to 43. When health is critical, the end marks extend through row 44. Text stays at the original pixel size.

The expanded test checks all 74 battle starts including the wagon escort’s change from four to three opponents. It covered 3,638 sampled frames, including 3,392 animation samples, and 10,267 label-to-enemy associations. Each label stayed closest to its own enemy with clear space around actors and support art. No labels were missing. Arego’s script still hides enemy HP.

The comparison used the Windows SDL host and disposable copies of the chapter 6 and 7 checkpoints. The Church sample sets the selected opponent to one HP to exercise the critical marker. The campaign check uses the original controller route with no changes to HP, formation or input.

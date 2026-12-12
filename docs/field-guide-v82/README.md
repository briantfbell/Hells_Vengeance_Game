# Finding the party and its next stop

Press **SELECT** during free exploration on the Miyoo. In the browser use **F1**, the controller’s **Select**, or **Menu → Current quest**. Press the shortcut again to resume. In combat it still opens details.

The turquoise mark is your party. A gold diamond points to the current task. Numbers match the listed actions when several are available. A short line connects a displaced marker to its location if you stand on the same tile. The handheld compass gives a screen direction. It cannot tell you whether a wall, a pier or a guard is in the way.

| Previous view | Current quest |
| --- | --- |
| ![Old handheld controls at the quay](old.png) | ![Brado’s three favors numbered on the handheld quay](quay.png) |
| ![Old browser quest at the quay](old-browser.png) | ![The same three stops in the browser](new-browser.png) |

| Miyoo field guide | Further along the campaign |
| --- | --- |
| ![The street and the Silver Star](street.png) | ![Party standing at the Dinyar dispatch](dispatch.png) |
| ![Nidal with the other party’s location](nidal.png) | ![The original last toast](boat.png) |
| ![Companion party in browser handheld mode](split.png) | ![Late planning and journal controls in the desktop browser](invite.png) |

The desktop and handheld use the loaded scene artwork. No map sheets were added. Only the objectives visible on the field are eligible. Neither edition exposes a hidden route. The recorded ending has no new task.

## Checks

- The Windows SDL preview used the native C renderer and QuickJS scripts at 640×480. These are host captures. The ARM workflow independently exercises the guide through the button bridge and checks the composed framebuffer. It compares 62,742 unmarked pixels with the street bitmap averaged in 2×2 blocks, and checks both pins at their field coordinates.
- In 1,775 native controller states, 1,746 had a single marker, 25 had two, three had three and one was the completed banquet. All 180 backdrop files measured 640×400. There was no clipped text or change in the serialized checkpoint after opening and closing. Separate tests cover all 73 historical save fixtures, removal of the visited berth at Westcrown, the Tathlum journal and the planning maps.
- The first prototype still animated the whole world beneath the paused panel. Retaining the loaded background and location header cut the median time for 90 guide renders at the party boat from 305.5 ms to 36 ms over four batches. The quay fell from 128 ms to 46.5 ms. The same seven-scene Windows preview tracked 5,338,174 peak asset bytes in both builds. These timings describe a desktop test without physical input, SD access or display refresh.
- Browser checks covered 496 section starts at four stage widths in both layouts. All 3,968 layout probes passed with placeholder backdrops. The illustrated screens above used the original game artwork. Controller, keyboard, touch layout, menu, planning, journal and combat routes were checked separately.

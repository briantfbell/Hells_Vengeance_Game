# Field controls in the browser

The direction buttons used to sit below the save and replay tools. On a 390 × 844 touch screen the buttons began 754 pixels down the page. They now start immediately below the field at 293 pixels. Names, levels and HP have separate lines. On wider screens the replay field, list and Go button share a row.

| Original portrait page | Revised portrait page |
| --- | --- |
| ![Kintargo with the touch buttons below the replay tools](pc-390-before.png) | ![Direction buttons beside Interact just below the field](pc-390-after.png) |

![Desktop roster and controls](toolbar-1366-0.png)

[Six-person layout with long options and both restore buttons](toolbar-1366-1.png) uses synthetic values to check the available space.

## Checks

* Edge with simulated touch and keyboard passed both complete flows. These include conversation, leader changes, walking, paths, replay search and return, save export, import, restore, retry and resume.
* Twenty viewport sizes in two roster configurations passed the bounds checks. Buttons and form fields are at least 44 CSS pixels tall. All 496 replay labels fit the measured select widths, including an allowance for the arrow.
* The field stayed at its original size. Applying the stylesheet to a frozen frame left all field pixels unchanged at 390, 1366 and 1920 pixels in both browser modes. The three handheld browser screenshots also matched as whole files.
* The normal document grows by 132 pixels on desktop and 251 pixels in the portrait example. On a short laptop display the field still fills the first screen. Scroll down for the extra controls. Native SDL uses its own menus.

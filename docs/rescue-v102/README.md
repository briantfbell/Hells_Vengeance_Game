# Cimri’s rescue outfit

In Chapter 8, Cimri now keeps her olive sash and charcoal leggings from the duel until Jason treats her at Ash House. She keeps her original face and unconscious pose. Her earlier appearance at Longacre Jail in Chapter 6 is unchanged.

![Longacre Jail on Windows SDL and Ash House on desktop Canvas](Rescue-detail.png)

At both the jail handoff and Ash House, matching captures from each renderer differed by exactly 119 clothing pixels. Her face, outline and the entire frame after she stands again were unchanged. Tests also checked that the overlay remains inside the original silhouette and appears only in the two intended scenes.

The Windows SDL preview drew the fabric with one extra 64 × 64 transparent layer, using 12,288 bytes in memory and 12,342 bytes on disk. The chapter peak stayed at 8,565,356 bytes across both motion settings. Adding the page sound brought both replays to 8,569,678 bytes. Physical hardware was not measured.

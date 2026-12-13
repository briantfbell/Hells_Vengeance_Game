# Fewer reads between lines

The party’s portrait sheet used to leave memory whenever another speaker took the floor. A conversation alternating between party members and witnesses could load the same sheet several times. Freya’s later armor and Jason’s later walking outfit also reloaded on both sides of a travel card.

The three sheets now follow the walking party between maps. Each loads on first use. Combat and title screens release them. Other dialogue portraits retain their previous lifetime. The first party portrait sheet can also stay through the briefing.

| Windows SDL route | Before | After | Fewer bytes requested |
| --- | ---: | ---: | ---: |
| Party portrait loads | 321 | 65 | 39,335,424 |
| Freya’s plate walking sheet | 101 | 34 | 13,176,354 |
| Jason’s later outfit | 88 | 22 | 10,546,668 |
| All BMP loads | 2,407 | 2,018 | 63,058,446 |

Both 66-chapter runs loaded the same 418 distinct BMPs. All 649 captured frames and both final save files matched byte for byte. The three sheets can keep up to 498 KiB of extra picture data between uses. Both routes peaked at 10,650,096 bytes of tracked assets, plus three framebuffers at 3,686,400 bytes. These counts exclude QuickJS, SDL and OS overhead.

The totals count successful BMP loads times the corresponding file sizes. The filesystem may satisfy them from cache. Actual card traffic and time saved on the handheld remain unmeasured. The native opening check requires a single party portrait load between character selection and the hidden temple.

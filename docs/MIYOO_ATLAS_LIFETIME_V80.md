# Miyoo sprite loading in v80

| Sprite sheet | Before | After | Fewer BMP requests by file size |
| --- | ---: | ---: | ---: |
| Defeated enemies | 2,295 loads | 6 loads | 644 MiB |
| Walking party | 321 loads | 76 loads | 322 MiB |

The first comparison starts with the left-facing Reese fix already in place. Each row measures one change over the same campaign. Actual SD-card traffic depends on the OS cache.

## What changed

The renderer mistook `fallen-adversaries` for field art and reopened it on 946 consecutive frames during the Fex rematch. The generated manifest now assigns lifetimes using enemy and prone-pose metadata, with explicit entries for special sheets such as Reese’s bow. Median host render time in that window fell from 1.57 to 1.27 ms. Full-route median frame time stayed at 1.31 ms for this change.

Keeping `walking` across direct map changes alone saved ten loads. Most travel passes through cards. Only this sheet now survives across field maps and cards, at a cost of up to 1,376,256 extra bytes during travel or planning. In 96 alternating street, temple and journey transitions, it loaded 12 times. Entering combat, selection, title or briefing returned to the same asset totals as before.

## Verification

Instrumented Windows SDL 1.2.15 previews used QuickJS, dummy drivers and the 30 Hz self-test step. Each 66-chapter pass rendered 125,406 frames. All 649 screenshots and both checkpoint files matched byte for byte, as did the sequence of music changes. Each run requested 10,778 effects.

Peak tracked assets plus framebuffers stayed at 13,772,896 bytes. The largest chapter-boundary total was 10,396,896 bytes. Only the Chapter 64 boundary retained extra art, staying below 8 MiB combined. QuickJS reached 8,247,293 bytes at the largest chapter boundary. Both budgets are independently capped at 16 MiB. One and 100 party-boat restores alternating with boot returned to the same 4,757,989 JS bytes after collection.

After asset generation, run `node --test native/miyoo/tests/atlas-scopes.test.cjs`. The final SDL checks verified shared travel art and its release during Chapter 1 combat, three left-facing Reese loads in Chapter 12 and two fallen-pose loads in Chapter 31. The last check reproduced 2,064 opens before the fix with the Chapter 30 fixture. Strict Cortex-A7 compilation passed. Physical handheld frame time, RAM use and SD-card latency remain unmeasured.

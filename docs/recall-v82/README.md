# Arego and the Bellflower recall

The closing gate and the escape from Fort Arego both used the 445 ms battle spell. When the gate finished closing after 1,050 ms there was no final sound. On the Bellflower barge the last dialogue chime played, then Jason’s one-second party glow ran without a spell cue.

The gate now falls through a short descending phrase and ends in a separate latch at the moment the seal commits. Reloading while the gate is closing cancels that latch. Corrine’s rising fifth leads to Hotel Barato. Jason’s phrase starts lower, rises more slowly and turns back as the glow peaks. Reduced motion omits the gate wind-up and uses the shorter departure sound for both transfers. The existing 80 ms Arego waits and immediate reduced-motion recall are unchanged. No extra timers, per-frame triggers, idle sounds or dialogue edits.

## Listening pairs

Each pair plays the gate, the escape and Jason’s Word of Recall, in that order.

| Files in pairs | Capture |
| --- | --- |
| web-before.wav, web-after.wav | Real replay entries 265, 266 and 370, local file playback in headless Edge, full motion |
| web-before-reduced.wav, web-after-reduced.wav | Same inputs with reduced motion |
| before-listen.wav, after-listen.wav | SDL 1.2 mixer with a fixed reading pace and the game’s cue timing, default levels |
| Files ending in -small.wav | Listening proxy with 300 Hz high-pass and 6.1 kHz low-pass filters |
| gate-draw.wav, gate-seal.wav, fold.wav, recall.wav | Individual 22,050 Hz mono signed 16-bit WAV files from the native generator |

The browser capture used the game’s own buffer sources and gain nodes, tapped before output with a silent AudioWorklet. The joined excerpts have an 8 ms edge fade and 150 ms silence between scenes. Some early headless captures skipped worklet blocks under load. All files retained here have contiguous worklet frame indices. No loudness normalization. These measurements do not characterize the physical Miyoo speaker.

## Checks

- 113 focused Node tests passed. The new regressions cover story order, cancellation, reload, muted and zero-level effects, separate volume controls and byte-accurate browser-to-native synthesis.
- The Windows SDL/QuickJS preview played Chapters 35 and 53 using the actual button bridge, full and reduced. Each chapter reached byte-identical checkpoints in both modes. The gate latch coincided with the first line describing the closed gate. The hotel and Migos Street cards followed the escape and recall effects by 600 and 1,032 ms, including frame rounding. With reduced motion the cards followed by 100 and 0 ms. Both Cortex-A7 objects compiled with warnings treated as errors.
- In Edge the two full-motion journey cards followed their sounds by 580 and 1,001 ms. With reduced motion they followed by 78 and 0 ms. The maximum absolute sample in the six candidate excerpts was 0.258, about −11.8 dBFS.
- A 66-chapter input replay produced identical key timings, cue changes, logged story events, active checkpoint and backup. The SDL callback replay used all 10,763 sound effects in that trace at four different offsets into a 1,024-frame buffer. With music at 50% and then 100%, effects at 100%, no samples clipped and no non-chime voices were interrupted. Worst absolute samples were 17,826 and 25,397 out of 32,768, unchanged from baseline.
- The four new effects add 101,344 bytes of WAV files, 101,168 bytes of native PCM if all are cached and 202,336 bytes of browser float samples. Each stays below the existing 30,000-byte per-effect guard. Node synthesis on this Windows host took 0.69–1.45 ms per cue at the median over 100 uncached renders. Native playback uses pre-rendered samples. The 22 generated music cues still occupy 10,454,432 bytes under the 10 MiB limit. All original generated tracks and fourteen prior effects matched their existing audio exactly.

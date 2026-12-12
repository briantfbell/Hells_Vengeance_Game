# Native frame timing and checkpoint recovery

## Windows SDL preview after v77

The instrumented Win64 host used SDL 1.2 dummy video and audio, QuickJS, the same v77 assets, the 16 MiB JS limit and the original interrupt and frame guards. A private replay resumed the chapter 13 fixture with seed 48285 and ran the chapter 14 and 15 button checks, including ten battles. Each run rendered 19,744 frames at the self-test's fixed simulation step. Timings measure work from event polling through presentation, before sleeping.

| Build | Median ms | P95 ms | P99 ms | Mean ms |
| --- | ---: | ---: | ---: | ---: |
| v77 | 1.73 | 5.65 | 18.22 | 2.63 |
| Native background and checkpoint changes | 1.32 | 5.23 | 18.05 | 2.25 |
| Plus combat label optimization | 1.30 | 3.00 | 4.70 | 1.68 |

All 37 BMPs, the active checkpoint and its backup matched byte for byte. Each replay loaded 173 BMPs, synced 44 checkpoints and played 1,667 effects. A separate timing probe traced 658 expensive layout calls of at least 10 ms to changing label positions in five three-enemy encounters.

Converting the opaque background to the screen format once per scene reduced median background time from 0.442 to 0.018 ms. The source BMP is released after conversion and remains available as a fallback if conversion fails. Peak tracked asset memory rose from 8,383,014 to 8,690,214 bytes. Framebuffers stayed at 3,686,400 bytes. QuickJS reported 6,066,000 bytes at exit with both improvements, up from 5,807,451. These counters exclude process overhead.

A separate run used the normal 33 ms frame limiter through the mine battle, pause, resume and exit. The updated build rendered 1,478 frames with a median interval of 34.03 ms and P99 of 34.88 ms. P99 work fell from 20.31 to 7.59 ms. Startup took 70 ms and shutdown 47 ms. The audio callback ran 1,084 times. The final save matched v77. Physical display pacing, SD-card latency, sleep and speaker output still need a handheld check.

## Checkpoint compatibility

The active save now uses the same bounded reads and atomic replacement as the four manual slots. Previously, an embedded zero byte could make a damaged checkpoint look like a valid JSON prefix and displace the recovery backup. Paths and save versions are unchanged.

Run `node ../../../tests/checkpoint-io.cjs /absolute/path/to/hv-campaign` from the staged app directory. For emulation, put the emulator and its options before the executable. The test uses temporary saves and checks corrupt-file fallback, the 64 KiB boundary, backup preservation, fresh-process reload and version 1 migration from slot 4. The five existing profile phases also passed in independent preview processes, including two successive backup recoveries and a silent restart.

# Saving a long campaign

Of 579 quest values in the final checkpoint, 570 are booleans. Before v88 the validator searched up to 54 chapter definitions for each one, followed by an array scan. A single save can validate the new data twice and also check the previous file.

v88 checks a boolean against a set of known flag names first. Registering another chapter discards the set. No values or validation results are retained. Counters, choices, roster changes, prerequisite flags, inventory and equipment still pass through the original checks.

## Windows measurements

Median milliseconds with QuickJS and SDL on Windows x64. Three fresh processes per fixture and variant each ran six batches of twelve checks and six forced checkpoints. Forced saves include validation, the temporary file write and backup rotation. These timings use the host disk with a stub for directory sync. They cannot predict physical SD card write times.

| Chapter | Validate v87 | Validate trial | Save v87 | Save trial |
| --- | ---: | ---: | ---: | ---: |
| 3 | 0.490 | 0.234 | 2.790 | 2.109 |
| 13 | 1.173 | 0.289 | 5.262 | 2.267 |
| 32 | 1.951 | 0.382 | 7.575 | 2.534 |
| 58 | 2.967 | 0.481 | 10.707 | 2.885 |
| 66 | 3.420 | 0.550 | 12.239 | 3.232 |

The cost was 45,524 extra bytes retained after garbage collection. The QuickJS limit remains 16 MiB. No additional artwork or music stays in memory.

## What stayed the same

* A pair of isolated 66-chapter previews recorded all 753 checkpoint writes. All 5,793,416 bytes matched. The 110 repeated writes still refresh backups as before. The save format and frequency are unchanged.
* Two pairs of full replays matched on 649 screen checksums, reads, audio requests, and the final primary and backup files. These runs compare the individual validator change with v87. Other changes in v88 intentionally alter screenshots.
* Comparing the integrated code with v87 on 7,376 distinct payloads produced identical decisions, including all 65 distinct historical fixtures. Both accepted 230 inputs. The rest covered inherited or unknown names, missing flags, changed types, inverted state, invalid counters, truncated data and the 65,536-character boundary.
* [Regression tests](../native/miyoo/tests/checkpoint-flags.test.cjs) check the boolean shortcut, counters, malformed properties and late registration. The original save, exit and recovery tests still pass.

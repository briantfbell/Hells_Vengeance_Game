# Buffered dialogue confirmation on the native port

At b160094, the native SDL loop drains key events before its tick, QuickJS job pump and render. The C held-key mask suppresses repeated keydowns as designed. A queue containing two separate A taps (down, up, down, up) across a stalled frame can reveal a question's responses and commit the first one before it appears. In the opening temple that answered Viggo immediately. In Skadi's hall it committed the wrong answer and forced a repeat.

The runtime patch permits A on a response after a frame without an overlay. Revealing responses, changing the D-pad selection or advancing a response page resets readiness. A queued press during these updates cannot skip or confirm the new page. B still revisits the question. There is no elapsed-time lock, extra confirmation prompt, input remapping or save format change. Ordinary narrative pages are unchanged.

## Tests

The new regression failed against the archived runtime. All 132 targeted native tests passed in the private copy. The existing response-page rendering test now advances a 1/30 second tick before each rendered frame to match the host loop. The new regression covers double A, D-pad plus A, four queued presses on a long response, Settings and Pause exit, and an intentional final confirmation.

Two Win64 SDL 1.2 runs per version used QuickJS, dummy display and audio drivers and an isolated test-save directory. A QA-only hook injects SDL events into the host's existing event queue. Both original and candidate ran in the same instrumented executable. No input filtering changes were made in C. Each tape batch starts on a different test frame. The harness injects queued actions deterministically and cannot establish their frequency on a physical handheld.

| Check | Outcome |
|---|---|
| Temple question, two queued A taps | Original Freya reply, candidate response 1 of 3 |
| Chapter 61 first Skadi question, same taps | Original failed answer, candidate response 1 of 3 |
| Repeated keydowns without release | One Start, one D-pad change, one A reveal |
| Settings opened during a journey and focus lost | Journey page and game clock stayed frozen |
| Save-slot load during dialogue | Locked, same response after returning |
| Closing Settings and Pause with queued A | Response preserved |
| Load checkpoint from Pause | Old dialogue cancelled and active saved bytes unchanged |
| Skadi retry after reload | Correct response 2 and all three rounds completed |

## Reproduce from this folder

Run ./verify.ps1 in a fresh PowerShell process. It reruns the baseline failure check, the targeted native tests and four SDL captures using synthetic data. The Win64 preview can be rebuilt with ./build-preview.ps1 using the existing private tools under ../../audio-qa. The SDL hook is in input-tape.h. Uppercase means press and lowercase release. A batch of AaAa queues two taps. An exclamation mark injects focus loss.

The relevant logs are baseline.log, node-checks.log and each sdl-* folder's preview.log. Compare after-two-a.png under sdl-before and sdl-after, then skadi-double-a.png under sdl-before-late and sdl-after-late. The first input capture and the Skadi capture use capture.js and capture-late.js respectively. input.patch and input-hunks.json contain the runtime change and tests only.


| Two A taps before the next frame | Same taps with the change |
| --- | --- |
| ![A reply was already chosen](before-viggo.png) | ![Viggo waits for an answer](after-viggo.png) |
| ![An answer failed before it was shown](before-skadi.png) | ![First response at the feast](after-skadi.png) |

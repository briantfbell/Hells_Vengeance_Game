# Four turns on the docks

Draymus, Freya, Jason and J’Mal can attack in quick succession. Previously the same sound played on all four hits. Freya now has a falling sweep, Jason a low knock and Draymus, J’Mal and El Guapo a shorter, brighter strike. The sound lands at the existing point of contact.

| Example | Before | After |
| --- | --- | --- |
| Docks, 10.55 seconds of SDL audio with music at 50% and effects at 100% | [Original](docks-before.wav) | [Revised](docks-after.wav) |
| Five attacks in reduced motion, captured in Edge | [Original](rapid-before.wav) | [Revised](rapid-after.wav) |

Both dock samples measured −27.2 LUFS without normalization. Listen for the third impact, then the much briefer fourth. A second listening pass used a 300–6,100 Hz filter to approximate a smaller speaker. The actual Miyoo amplifier still needs a listening test.

## How it plays

* In a 66-chapter controller replay, 474 of 10,785 effects changed sounds. They comprised 133 sweeps, 75 hammer contacts and 266 shorter strikes. All trigger times, combat actions, messages, saves and backups matched.
* Spells, missiles, the charge on the South Road, unarmed moves, enemy strikes and authored scenes retain their previous cues. A miss still has its own tail. No extra effect plays over the original.
* In 16 full-route mixer runs with two music levels and four sample offsets, the largest absolute sample went from 23,173 to 22,190 out of 32,768. No clipping or interrupted combat sounds were observed. In a separate test the same five rapid attacks left 149 HP in normal play, Quick dice and reduced motion.
* The three additions occupy 25,052 bytes on disk, including WAV headers. After first playback they can retain 24,920 bytes of native sample data. All 28 effects were compared with desktop synthesis after signed 16-bit conversion.

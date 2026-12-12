# Freya at the keep gates

[Watch both versions side by side](freya.mp4). The original is on the left. Two Windows SDL runs started from the same Chapter 35 v37 checkpoint. Freya takes 21 steps, turns four times and stops at the same coordinates after each segment. The six-second silent clip shows the center of the playfield at double size.

![Handheld and desktop views of the public walk before and after](walk.png)

Freya now turns and shifts her weight instead of bobbing in a single front-facing pose. The original civilian costume guided a new ImageGen sheet with the same rolled sleeves, brown dress and sash. The rear step reverses at the second contact to bring the opposite heel forward. Reduced motion uses a still pose for each direction. The portrait, Party art and later return to plate are unchanged.

![Idle and walking frames in all four directions](directions.png)

Moving the three quest diamonds two tiles left and one up keeps Freya in view on the straight route. A detour under a marker on the left can still put it in front of her. The desktop renderer also gives Freya and Jason the same contact shadows in civilian clothing as in their regular gear.

## Checks

- Both normal and reduced-motion runs crossed all 15 tiles on the direct route with 30 position, heading and step checks each. The three actions and Hotel Barato reunion fired. Both chapter saves matched before and after the marker change.
- From 1,204 standing or moving positions, 6,020 desktop clicks across the centers and edges of the diamonds matched the path, heading and interaction at the original points. SELECT gave the expected direction or arrival cue at all 18 stops and half steps.
- In the paired 180-frame street walk, tracked assets fell from 4,863,606 to 4,716,150 bytes, down 144 KiB. Moving Jason’s front rest into his own sheet costs 12 KiB. The two native images together use 132 KiB less space. The new desktop PNG adds 2,096,114 bytes to the Chapter 36 group. The full v93 Chapter 36 preview peaked at 6,743,498 bytes. Physical-device memory and timing still need checking.

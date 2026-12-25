# Sound

**Done:** the player, all 33 effects, `snd_tense` and all 8 songs. **Next:** a person listens to them in the game.

**How it is built**
- `src/sound.s` is the player, `src/songs.s` holds every note, instrument and effect. `sound.h` did not change.
- Songs are read where they lie, in `FAR2`. Nothing is copied, so `music_play` may be called at any time and the 1,024 bytes of 7.8 stay free. The code that reads `FAR2` stands in `FIXED`.
- Pulse 1 belongs to the melody and is never taken by an effect. Effects use pulse 2, triangle and noise.
- `music_play` silences the notes at once and ends `snd_tense`. The same song again changes nothing, unless it has ended.
- `snd_pause(1)` ends the running effects, and `sfx_play` does nothing while paused. So `SFX_PAUSE` is heard only after `snd_pause(0)`.
- `snd_tense(1)` plays the noise line twice as fast. A noise line must therefore repeat in whole bars and hold no `TEMPO`.
- `SFX_EMBER` has two puffs that take turns. It uses only the noise channel and is quieter than the other effects.

**Writing songs:** lengths are ticks, four to a beat (celadon has six); a tick lasts at least 3 frames. A triangle line needs `LOW` or `TRANS 12`. A call inside a call is the limit.

**Measured** (own simulator, checked against Mesen: 0 registers differ in 1,500 frames of six songs)
- `snd_update`: middle 712 cycles, most 1,118. With three effects at once, asked for again and again: most 1,282. `sfx_play`: 205 at most, not counted above.
- An effect starts at once in 77 to 84 of 100 cases, else 1 or 2 frames later.
- Bytes: home program 212, home tables 68, `FIXED` 1,062 (58 are left there), `FAR2` 3,478, `XBSS` 149, zero page 7.
- Every effect ends by itself and gives its channels back. No song leaves a note standing.

| Song | Key, tempo | Length |
|---|---|---|
| Night Bench (title) | F, 80, three-four, music box | loop of 16 bars, 36 s |
| Cobalt | A minor, 126, steps of 3 + 3 + 2 | loop of 24, 46 s |
| Celadon | G, 108, music box over rippling strings | loop of 24, 53 s |
| Road | B minor, 138, a trot | loop of 24, 42 s |
| Cat | D minor, 112, stops dead in bars 4, 8, 12 and 16 | loop of 16, 34 s |
| Dawn (ending) | F, 92, then slowing; the title tune in its middle | 24 bars, once, 49 s |
| Clear, lost | C 132; A minor to E minor 100 | 3.4 s, 3.2 s |

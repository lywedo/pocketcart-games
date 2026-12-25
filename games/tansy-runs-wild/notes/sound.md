# Sound

**Done:** the player, all 25 effects and all 10 songs. **Next:** a person listens to them in the game.

**How it is built**
- `src/sound.s` is the player, `src/music.s` holds every note, instrument and effect. `sound.h` did not change.
- All sound data and songs stay in `FAR2` and are read there. The code that reads them stands in `FIXED`. Home program holds only the calls. Main RAM is not used.
- Pulse 1 belongs to the melody and is never taken by an effect. Effects use pulse 2, triangle and noise.
- An effect that starts takes a channel from an equal or a weaker one. The list with the strengths is at the end of `music.s`. Under many effects one may start a frame or two later, so that the song keeps its beat.
- Each `sfx_play(SFX_BLOOM)` rises one step of a scale. The row starts again when more than 2 pops came in between.
- `SFX_GATE` turns the lawn march into the main tune at the end of its phrase, 0 to 6.6 s later. `SONG_LOST` and `SONG_LAWN` keep that, so a retry past the gate starts with the tune. Any other song forgets it.
- `music_play` silences the notes at once, so a load does not drone. `snd_pause(1)` ends the running effects, and no effect starts until `snd_pause(0)`.

**Writing songs:** lengths are ticks, six to a beat. The walk is 4 + 2. A triangle line needs `LOW` or `TRANS 12`. A call inside a call is the limit.

**Measured** (own simulator, checked against Mesen: 0 registers differ in 1,500 frames of six songs)
- `snd_update`: middle 743 cycles, most 1,418; with three effects at once most 1,653. `sfx_play`: at most 225.
- Bytes: home program 229, home tables 55, `FIXED` 1,057 (63 left), `FAR2` 4,545, `XBSS` 150, zero page 7.
- Every effect ends by itself and gives its channels back. No song leaves a note standing.

| Song | Key, tempo | Length |
|---|---|---|
| Title | B flat, 104 | loop of 32 bars, the first 8 calm |
| Terraces | C, 138 | 2 bars, then a loop of 32 |
| Washday | G, 144 | loop of 24, long whistled notes over a fast shaker |
| Lawn | C, 116 | march, loop of 16; after the gate the main tune, loop of 24 |
| Boss; Baron | D minor, 152; C minor and three lurches, 160 | loops of 24 and 17.75 |
| End | C, 96, then 132 | 8 slow bars, 26 danced, then silence; 66 s |
| Clear, lost, over | C 138; no key 138; A minor to C 104 | 4.5 s, 1.5 s, 7 s |

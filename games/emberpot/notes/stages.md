# Stages and tests (role 5)

## In this folder

- `art/make-levels.mjs`: checks and packs `levels/*.txt` into `src/levels.s`. `--check` only compares. `--draft` packs while a painting is not finished: it leaves out one check, the count of unique cells that stay visible.
- `src/load.s`: `stage_load`, `stage_rec`, `stage_mark`. For all 18 numbers the record, the field and both distance maps of the ROM equal those of the packer.
- `src/tune.c`, `src/tune.h`: the numbers of the game. What changed and why is below.
- All 18 stages as text.
- `test/player.mjs` and `test/play.mjs`: the scripted players and the recorder.
- `test/gates.json`: `boot` and the five `live-` runs are written by hand. Every other run is recorded by the script, which leaves runs that it does not know alone.

## For everybody: when a gate fails after your change

The recorded runs hold the exact presses of one play. **Any change of rules, speeds, stages, cards or loading time breaks them.** That is no bug. Build, then record them again from the game maker's folder:

`./pcart node ../pocketcart-games/games/emberpot/test/play.mjs --record all --jobs 6`

It plays each run, checks its claims and writes only the runs that keep them. A `FAIL` there is a real change of the game. `--record dish-1,cat-1` records only these two.

`cheat-iron-pot` repeats the presses of `lose-pot`. Record both together.

**Loading time is part of the game.** A stage load takes 13 or 14 frames, by where its work ends within a frame, and the runs hold that number. 1.1 loads each stage within about 200 cycles of 1.0; it may be about 630 cycles faster than 1.0 or 1,040 slower before a load of the recorded runs moves by a frame. Code that is added to `card_load`, `scene_load` or `stage_load` should be weighed against that. So should any change in the size of the home bank: the loops behind it move over page borders, and one such move made a load 600 cycles faster. One frame more in stage 8, 16 or 17 changed the play of `win`.

**The `live-` runs** count the pictures of a solid with `views`: `live-turn` the beetle of a stage card and the pot in play, `live-cat` the paw on its card and over the field, `live-saved` and `live-lost` the large jar, `live-crowd` a full stage under random buttons. With the flat pictures the same places show at most 4 different pictures; with the solids 128 on the title, 30 for the beetle, 32 for the jar, 9 to 12 for the paw and the cracked jar, and 4 for the pot, which shows 2 when flat. The gates ask for a number between the two. They fail on a PocketCart without the chip.

Two runs are in other stages than the test plan says. `restless` is in 3-3, where the first wave is three crickets and brick stops their seeds: in 1-4 the porcelain sends a seed back and beats the cricket long before the 40 seconds are over. The pot stands in the open there and only dodges. `foe-pincer` is in 3-5: in 3-4 the pincer can walk round every wall.

## The players

`test/play.mjs --stage 1-3,1-4 --player human,novice --opening 0,1,2,3,4 --both` prints one score table. `--both` plays with and without baking. An opening is another starting place of the pot; 0 is the place on the map. In a closed room all places lead to the same game, so each opening also acts 2 frames later than the one before.

| Player | What it does |
|---|---|
| `good` | Acts at once and looks ahead |
| `human` | Acts 14 frames late |
| `never-bakes` | The same, but never bakes a wall on purpose |
| `novice` | Acts 36 frames late, sees a new enemy after 100, rests 40 between two tasks |
| `beginner` | Only goes for the next enemy and fires. Acts 30 frames late, sees a new enemy after 130, rests 20 |
| `ring` | Builds a ring of walls round the stand first |
| `holds-b` | Stays where it starts and holds B |
| `idle` | Does nothing |

After every change of rules or stages, run `holds-b` and `never-bakes`. `holds-b` at opening 0 must lose a jar in 1-1 and lose every stage from 1-2 on.

`beginner` used to act as fast as `human` and to know the next gate. That is no beginner: it won all 15 ordinary stages.

In a Cat stage the script reads the Cat's target from the four corner sprites, as a person does. All players fight in the same way there, only at their own speed.

## Numbers changed in `src/tune.c`

Only `cat_moves`. The Cat was beaten in 15 seconds by a pot that stood still, held B and could not break.

| Fight | Number | Before | Now | Why |
|---|---|---|---|---|
| Paw, 1-6 | Hits | 8 | 21 | `human` needed 21 seconds, now about 43. `holds-b` runs out of jars or pots first |
| Tail, 2-6 | Hits | 10 | 22 | From 30 seconds to about 57 |
| Tail, 2-6 | Mark | 60 | 54 | Shorter warning, so the second fight is a little harder than the first |
| Tail, 2-6 | Reach | 4 | 3 | The tail sweeps faster, so stepping out of its two rows is the skill |
| Tail, 2-6 | Hold | 50 | 72 | At 50 a player who had just stepped aside often got one hit, not two, and the fight took over 80 seconds |
| Eyes, 3-6 | Hits | 14 | 26 | From 42 seconds to about 67. With 24 hits, `holds-b` still won one of four |
| Eyes, 3-6 | Away | 45 | 36 | Takes back some of the time that the extra hits cost |

`novice` wins the first two fights most of the time and the third almost never, so the last fight is clearly the hardest.

## What the players reach

Seconds are the mean of one play. Jars are those left at the end, out of 9 for three plays. `human` and `novice` played three openings, `beginner` four. The numbers of dish 1 are from before the last repairs of the rules. The recorded runs of dish 1 were made after them and still win all six stages.

| Stage | `human` seconds | `human` jars | `human` won | `novice` jars | `novice` won | `beginner` won |
|---|---|---|---|---|---|---|
| 1-1 | 26 | 9 | 3 of 3 | 8 | 3 of 3 | 4 of 4 |
| 1-2 | 30 | 9 | 3 of 3 | 4 | 3 of 3 | 4 of 4 |
| 1-3 | 34 | 9 | 3 of 3 | 5 | 3 of 3 | 2 of 4 |
| 1-4 | 24 | 9 | 3 of 3 | 9 | 3 of 3 | 4 of 4 |
| 1-5 | 29 | 9 | 3 of 3 | 8 | 3 of 3 | 4 of 4 |
| 1-6 | 48 | 8 | 3 of 3 | 3 | 2 of 3 | not played |
| 2-1 | 30 | 9 | 3 of 3 | 3 | 3 of 3 | 4 of 4 |
| 2-2 | 25 | 9 | 3 of 3 | 9 | 3 of 3 | 4 of 4 |
| 2-3 | 33 | 8 | 3 of 3 | 1 | 1 of 3 | 3 of 4 |
| 2-4 | 44 | 9 | 3 of 3 | 0 | 0 of 3 | 3 of 4 |
| 2-5 | 40 | 9 | 3 of 3 | 4 | 2 of 3 | 2 of 4 |
| 2-6 | 57 | 8 | 3 of 3 | 3 | 3 of 3 | 4 of 4 |
| 3-1 | 27 | 9 | 3 of 3 | 9 | 3 of 3 | 4 of 4 |
| 3-2 | 26 | 9 | 3 of 3 | 9 | 3 of 3 | 4 of 4 |
| 3-3 | 53 | 9 | 3 of 3 | 6 | 3 of 3 | 0 of 4 |
| 3-4 | 33 | 9 | 3 of 3 | 9 | 3 of 3 | 4 of 4 |
| 3-5 | 40 | 8 | 3 of 3 | 3 | 3 of 3 | 2 of 4 |
| 3-6 | 67 | 9 | 3 of 3 | 0 | 0 of 3 | 1 of 4 |

In ten openings of 3-3, `beginner` won 2 and `novice` 8. The beginner comes to the last wave with two or three jars and runs out of pots there.

`holds-b` at opening 0 keeps two jars in 1-1 and loses the other 17 stages.

## What the stages do now

- 1-1: in the second wave one beetle comes from gate 2, behind the pot. So this entry differs from the example in 7.9 of the spec: `49 1E` in place of `41 00`.
- 1-3: a porcelain room with one door. The moths come over the wall behind the pot, the walkers through the door.
- 1-4: ants from gate 3 while the crickets shoot from gates 1 and 2.
- 2-2: two porcelain walls with one wet plug each. Mice burst wet clay and stop at porcelain.
- 2-3, 2-4, 2-5: more time between the enemies. `novice` and `beginner` lost nearly every play of 2-5 and `novice` every play of 2-4, while dish 3 was easier. Kinds and numbers are those of the spec.
- 3-2: the pot looks down.
- 3-5: `beginner` won 0 of 8 here, but 8 of 8 in 3-4 and 3 of 8 in 3-6. With more time between the enemies it wins 4 of 8. A porcelain room with four wet plugs, and nine vents in rows. No vent has more than one wet wall beside it: two walls baked in one frame made the crowd bench late.
- No list of dish 2 has frogs. They make no way against a stream.

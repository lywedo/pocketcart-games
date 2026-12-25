# Play (role 2)

## Done, and in this folder

- **Step 1:** the pot, clay, walls, jars, all eight minds, waves, message line, pause.
- **Piece 1: a whole game from the title to the ending.** The four glazes and glaze pots, the golden mend, the restless rule, the result with points and the best run, stage card, dish cards, title with its choices, potter's mark, lost card.
- **Piece 2: the Cat,** all three fights in one file: the paw (1-6), the tail (2-6), the eyes with their bluff (3-6). The message line shows a paw and the hits that are left.
- **Piece 3: the five cheats, the cues and the panel effects** of section 8, at most one of each a frame.
- **Piece 4: dish 2 and dish 3.** The vents (together, in rows, in columns). Streams, slants, mouse, shellback, frog and pincer are proven in scenes. The ending has its three pictures and comes behind 3-6.
- All 18 stages end when nobody plays, with and without `iron-pot` and `stuck-jars`: 36 runs, no late frame, no lost report.

## Measured

### 1.1 beside 1.0

Worst frame in cycles, 1,800 frames each, real sound and scene, effects on. Always 5 big enemies, 3 ants, 8 shots and 3 loose jars, and a wall changed in every third frame. No late frame, at most 8 sprites on a line. A frame has 29,780 cycles; the limit for 1.1 was 28,500.

| Crowd | 1.0 | 1.1 with the chip |
|---|---|---|
| 1-1: 3 beetles, moth, cricket | 28,142 | 27,896 |
| 1-1: 2 frogs, cricket, mouse, pincer | 26,828 | 27,764 |
| 2-3 with its streams: 2 mice, moth, shellback, cricket | 27,314 | 27,626 |
| 3-5 with its nine vents: 2 frogs, moth, pincer, cricket | 27,824 | 28,112 |
| 3-5: shellback, moth, beetle, frog, pincer | 27,692 | 28,328 |
| 1-1: 2 beetles, 2 shellbacks, moth | 27,164 | 27,416 |
| The paw or the tail over a field full of walls, two big enemies, `always-red`: 1-6, 2-6, 3-6 | 24,530, 24,350, 25,910 | 25,484, 24,728, 26,756 |

Without the wall changes no crowd of 1.1 needs more than about 27,040. With a wall changed in every frame an earlier build of 1.1 had one late frame in two of six crowds and 1.0 had none. These crowds are harder than play: on an earlier build of 1.1 the 60 seconds of random buttons in `live-crowd` needed 21,764 at most.

### 1.0, a lighter bench

Crowd of 5 big and 3 ants, 1,800 frames each, real sound and scene, effects on, no late frame. The limit is 28,000. The 470 cycles of `scene_step` on a bank change are in these numbers.

| Crowd | Mean | Worst |
|---|---|---|
| 1-1: 3 beetles, moth, cricket, 3 ants | 20,616 | 26,504 |
| 1-1: 2 frogs, cricket, mouse, pincer, 3 ants | 20,603 | 26,084 |
| 2-3 with its streams: 2 mice, moth, shellback, cricket, 3 ants | 20,243 | 27,509 |
| 3-5 with its nine vents: 2 frogs, moth, pincer, cricket, 3 ants | 20,720 | 25,516 |
| The paw lands on nine walls, two big enemies, three ants, `always-red` | | 26,204 |

The worst frame moves by about 1,700 cycles from one build to the next, by which reports fall into one frame.

### Memory

Program: the home bank ends at `$F04B`. 1,972 bytes are free, **1,242 less than the tenth that should stay free**. `$6000`: 1,322 bytes free; 1,300 of them are for the editor. Main memory: about 68 bytes free. Far banks 0 to 3: 2,928, 800, 3,477 and 1,757 bytes free. The vents cost 640 bytes; making `foes.c` and `wave.c` smaller gave back 924 with the same behaviour.

1.1 already used two places that this file named before: the colour tables of `scene.c` went to far bank 0, and `$7CC0` to `$7FFF` is an overlay. It holds the way tables in play, `live_title.s` on the title and `live_card.s` on the cards around a stage. `card_load` copies them there, so nothing may ask for a way between a card and the next `stage_load`.

If more room is needed, the first places to look:

- The code of the cards and that of the Cat, about 3,600 bytes, never run at the same time. `cfg/mmc3.cfg` shows with `TITLE` and `PIECE` how two pieces share one place.
- cc65 writes `a[i] = b[j] + 1` with a pointer, 20 bytes. With a variable in between it takes 9. The same for `a[i] = b[i] = 0` and `table[CONSTANT + i]`; write `(table + CONSTANT)[i]`.

## Live solids (1.1)

- `live` is 1 on PocketCart with the chip and 0 everywhere else. `live_ready` sets it once, at power on. Only drawing code may read it.
- **`src/live.s`** picks what a mover shows: `live_foe` and `live_pot` set the chip's registers from the mover's kind, direction, state and timers. `model_of` says which kinds walk as a solid; 0 means that `draw.s` takes the flat record. A beaten moth goes to `live_moth`. `yaw_of` has one row of angles for the pot and the beetle, one for the frog, which only leans, and two for the shellback, one for each side that it can show.
- **`src/live_place.s`** puts the chip's list of tiles into the sprite list and counts the lines. A list has one to three bands of sprites; `three` and `mixed` are the two shapes that cost most.
- **`src/live_cat.s`** moves the paw and the tail. `cat.c` still stamps the blocks, now those of `bg-catlive-*`, whose empty tiles the chip fills.
- **`src/live_title.s`, `live_card.s`:** the large solids. They run from the overlay (see Memory). `pieces` in `live_card.s` has one line for each: channel, model, pose, size, way of moving, colours. A stage card shows for about 85 frames: one turn takes 64 of them, so what an enemy can do has to show in the turn too.
- **Text beside a large solid:** `card_load` sets `card_aside`, and `show` in `cards.c` moves the lines to the right by it, except row 6 and the rows from 22 on.
- **Large solids:** a new angle in every second frame at most, never two large ones in one frame, and only one thing that changes. A phone draws a large picture slowly, and a picture that comes again costs it nothing. For the same reason every small angle is a multiple of 4.
- A new solid: draw it in `art/live/`, name it in `art/stacks.mjs`, keep the order of the channels and models there, because the `live` files know them by number.

## What others must know

- **Stages and tests:** a change here that moves a frame breaks the recorded runs. `stages.md` says how to record them again.
- **Stages and tests:** 1-6 may be short. With `iron-pot`, holding B wins in 15 seconds. `CM_HITS` in `cat_moves` (`tune.c`) is the number to raise, or `CAT_SORE` in `tune.h`.
- **Scene art, text rows of the cards** (rows of 8 pixels, from 0). Leave them free:

| Card | Rows |
|---|---|
| Title | 14 the stage number (open shelf only; row 27 when `live`), 18, 20, 22, 24 link line, 25 best |
| Potter's mark | 6, 13 boxes, 15 arrow, 18, 21 |
| Dish cards | 20, 22, 24 |
| Stage card | 7, 9, 12 mark, 17 enemies, 22 |
| Result | 5, 7, 10, 13, 16, 19, 21 |
| Lost | 6, 10, 12, 15 mark, 19, 21, 24 |
| Endings | 20, 22, 24 score |

- **Scene art, the Cat:** the eyes stand in row 1, columns 4 to 5 and 10 to 11 (cells `$14` and `$1A`). Pose 1 shows for 8 frames after a slap and as long as the Cat jerks back.
- **Sprite art:** the arrow at a gate is one tile and reads as a small star.

## Rules that the spec left open

- A thief that is blocked on its way out for about a second pushes past. In a lane of one cell it would wait for ever otherwise.
- An enemy without any way to a jar leaves.
- If the last jar in reach is on the lid, enemies go for the pot.
- The 40 seconds of the restless rule start again with every entry, not only with the last one. A full field could keep the last enemy out for ever.
- A restless enemy breaks a wall that its kind goes round in 120 frames (`restless_chew`).
- A cricket aims at the pot first, then at jars on a stand. It does not aim at loose jars.
- The mouse at porcelain: rams it or goes round, by coin.
- **Streams carry only the pot.** It comes to the middle of its lane first, then goes along it, up to a wall. An enemy that rests or aims stays where it is; one that walks is slower or faster.
- **A loose jar on which a shellback or a pincer has stood is no goal any more,** as long as another jar is one. So it goes on to the next jar and does not walk to and fro. Thieves share the map: they still take such a jar when they stand on it or beside it, but they do not come for it. When any big enemy is beaten or leaves, the jar is a goal again.
- **The end of a stage counts from the moment it is won or lost.** For the Cat that is the last hit. After a win nothing is lost any more: the pot takes no harm, no enemy takes a jar, and a jar that is carried out flies home. After a loss the Cat feels no hit.
- A jar on its way home keeps its stand, so no other jar can be set there. A stand stays as long as it is the home of any jar, also of a lost one.
- **Pause:** the message line comes back as it was. The music plays on for a quarter of a second, so that the pause sound can be heard. The effects of the last frame stay in the picture.
- A jar that the pot drops lands on the nearest free floor. A jar may be set on an empty stand cell.
- The fifth beaten enemy puts its lump straight into the pot. The count starts again in each stage.
- A costly decision (a theft, a hop) takes both decisions of its frame.
- A timed glaze ends when the pot breaks. The gold seams stay on the pot until the stage ends.
- Moon-white with a lost jar sends it home from the pot, which gives the 200 points of a jar brought back.
- A raw glaze pot waits for its place to be free. The message line counts a glaze down in seconds.
- `always-red`: moon-white and ice-crack still work, oil-black changes nothing. `endless-clay`: the pot always holds five lumps, and scooping still works.
- The dish card comes only before a dish's first stage. A new dish gives one mend.
- **Vents:** the first group blows 2 seconds after the start, each next group one second later; a fifth group blows with the first. A vent bakes one wall beside it every 10 frames, also clay that is set there while it blows. Steam takes 1 from an enemy for each visit, from moths and hopping frogs too, and a chip from the pot.
- **The Cat feels one ember every 40 frames** (`CAT_SORE` in `tune.h`). Without this, one rest of the paw took five to eight hits: a fight lasted two slaps and the trick with the shards was worth nothing. Now a slap gives two hits, shards give three.
- The first group of a Cat stage comes at the start, the next ones at every fourth hit. At most 2 big enemies, by the program, not only by the list.
- One cover box holds the arm and the paw together. An ember may hit either.
- Enemies under the paw count for the lump of every fifth, without points. A jar is moved one cell by one blow, never twice.
- The tail comes from the side that is farther from its target. An arrow shows the side while the corners blink.
- **A bluff:** the eyes blink, look at one target, and the paw then marks the other one.
- In a Cat stage the restless rule starts again with each group.
- A new message is drawn from the right in four frames, so the wave dots are gone before the words come.
- Potter's mark, eight symbols from 0: jar, lump, ox-red, ice-crack, moon-white, wave dot, arrow, paw.

## Hand-overs, all on 2026-12-25

- Step 1: four pieces, 05:39 to 09:20. Piece 1: 10:20. Piece 2: 10:46.
- Piece 3 with the vents: 13:05, runs recorded again, 127 of 127 gates.
- Piece 4: 13:29, together with the new sound, 127 of 127 gates.
- Repairs after the code review: 17:10, runs not recorded again.

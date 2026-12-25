# Core (role 1)

## Done, and in this folder

- `field.s`, `path.s`, `move.s`, `shots.s`, `draw.s`: whole, with tests.
- `src/make-defs.mjs` writes `src/defs.inc` from the contract headers. Run it after a change to a header; `--check` only compares.
- `src/profile.h`: `MARK(n)` tints the picture from there on when `PROFILE` is 1. Play puts the marks into `play_frame`.

## Measured (Mesen, 1,800 frames each, cycles without sound; add 1,300)

| Module | Estimate, 6 and 4 | Mean, 6 and 4 | Most, 6 and 4 | Mean, 5 and 3 | Most, 5 and 3 |
|---|---|---|---|---|---|
| Blank, splits, pads | 3,000 | 1,367 | 1,749 | 1,367 | 1,734 |
| Pot | 900 | 468 | 761 | 473 | 757 |
| Moving and states (`move_all`) | 3,500 | 3,761 | 4,726 | 3,216 | 4,030 |
| Decisions (grey-box C) | 1,200 | 1,233 | 4,429 | 1,126 | 3,791 |
| Shots and touch | 2,800 | 3,182 | 4,708 | 3,043 | 4,257 |
| Reports, jars, waves (grey-box C) | 1,300 | 407 | 2,252 | 402 | 2,252 |
| Changing cells, 1 a frame here | 1,300 for 4 | 501 | 1,605 | 499 | 1,272 |
| Maps, 1 row | 850 | 1,014 | 1,669 | 1,014 | 1,669 |
| Sprites (`draw_begin`, `draw_all`) | 9,000 | 8,352 | 8,867 | 7,551 | 8,044 |
| Message line (grey-box C) | 400 | 405 | 1,726 | 404 | 1,726 |
| Bank clock | 250 | 138 | 781 | 138 | 781 |
| Effects | 800 | not in the bench | | not in the bench | |

| Whole frame, sound added | Mean | 95 of 100 | 99 of 100 | Worst |
|---|---|---|---|---|
| 6 big, 4 ants | 22,177 | 24,500 | 25,608 | 26,675 |
| 5 big, 3 ants | 20,581 | 22,885 | 23,868 | 25,407 |

No late frame in either. **By the worst frame it is the second row of 7.7: 5 big and 3 ants.** No fallback of risk 4 was taken. The first version took 34,472 at worst, without sound.

Weak: 2 of 1,800 frames with 5 and 3 are still over 25,000, and the bench has no effects and only grey-box C. The longest frames are those with two decisions, so the first cut would be the loop over the ten enemies in `foes_think`, which is C here, then one decision a frame, then the other fallbacks of risk 4 in their order. A last one: lines counted in fours instead of twos in `draw.s` (about 1,200 less, a few objects left out needlessly).

## How it was made faster, where it can be seen

- An ember looks at enemies in every other frame; the pot looks for enemies in one frame and for things to take in the next.
- `path_step(2)` does one row when six or more enemies are in the field: both maps in 59 frames instead of 30.
- `draw.s` takes every record of four sprites as top left, top right, bottom left, bottom right around the middle, and every record of one as centred. All records of today are so; `test-draw.mjs` checks it.

## Solids in the sprite list (1.1)

- `draw.s` asks `model_of` for each enemy when `live` is 1. `feet`, set for each solid, is how far below a mover's middle it stands: 3 for what is seen from above, 7 for the frog and the shellback, which stand as low as the flat ones. Most views take four sprites in two bands, as the flat enemy does; tall ones take five or six in three bands. A solid is drawn whole or not at all, and one that finds a line full goes the way of every object that is left out.
- The chip lists a solid in bands of 8 lines from the bottom up, 1 to 3 sprites each. `live_place.s` has a fast way for two bands of two and for three bands of two (the highest may have one); `mixed` takes every other list and asks for its widest band on all its lines.
- The tables of `path.s` lie in the segment `XPATH` at `$7CC0`. They are valid only from `stage_load` to the end of a stage.

## What Play must know

- An enemy stands on the middle of `m_next` with `ME_CENTRE` every frame until it gets a new `m_dir` and `m_next`. `ME_TIMER` comes once. `ME_BLOCKED` comes in the frames in which it would have moved a pixel.
- Out of a gate: `m_next` is the cell outside, `ME_EDGE` when it is over the rim. In: 8 pixels outside, `m_next` the gate cell, `MS_ENTER`, timer 16.
- `MF_JAR` on an enemy and `J_CARRIED` with its number in `j_who` go together, or the enemy is not drawn. Never `MF_JAR` on the pot.
- The pot stands with `m_speed` 0 and keeps its `m_dir`; `shot_fire` gives 0 when `m_dir` is `DIR_NONE`.
- No goal in `goal_cell` makes every way shut, so list the stand cells when no jar is on the ground.
- `rep_cell` of `R_FOE`, `R_SHELL` and a seed's `R_PLAYER` is the number of the shot; from `SEED_SHOT` on it is a seed sent back. `rep_arg` of a wall report is the old ground.
- After `field_load`: set `special`, call `field_redraw`, then `field_flush` and `pc_frame` until `field_waiting` is 0, and only then the picture on.
- When the Cat leaves, `field_row(cell, 0xFF)` puts its cells back; changes under it are not drawn before.
- A message line part of 16 letters leaves room for 3 cells in that frame, not 4. Up to 13 letters leave room for 4.
- A division in C costs a quarter of a frame. The grey-box score takes powers of ten away instead.

## Asked of the lead

- `way_best(mover)` in `move.s`: the way from `m_next` with the shortest way home, or out with a jar; claims are kept. At most 783 cycles. With it the longest `foes_think` of the grey box went from 4,977 to 4,429. It is not in `core.h` yet.
- Shards last 8 seconds, at most 8 patches: constants in `move.s`. Say if they should move to `tune.h`.

## Next

- Step 2: the same bench again with the real C of Play.

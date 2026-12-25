# Scene art (role 3)

## Done

- **The scene code.** `src/scene.c`, `src/scene_step.s` (what runs every frame) and `src/gfx_bg.s` do everything in `scene.h`.
- **Three dishes, twelve pictures.** Every stage has a painting under it, in two tones (day and evening), with looks for ice, last lump and dark.
- **Eleven cards.** Title, mark, stage, result, lost, one for each dish, three endings. The pot rolls round the title's dish.
- **Moving ground.** The streams of dish 2 and the vents of dish 3 have four drawings each, in both halves. A vent can lie across the seam, so both halves must show the same one.
- **The cover.** `art/make-cover.mjs` draws `assets/cover.png`.
- **Room for the live solids (1.1).** `bg-catlive-1` to `-3` are the Cat's sheets with the same numbers, but with empty tiles in the box of the paw or tail. `bg-kettle` holds the empty tiles of the big stove. `bg-title` has a second title, `title_live`, with that box on the left and the name beside it, and the frame `piece` for the large solid of the cards.
- **The gate arrow.** 16 by 16, gold with ink, in `art/spr/effects.mjs`. It uses the brass palette (2), not the ember colours: those have no ink.

| Dish | a | b | c | cat |
|---|---|---|---|---|
| 1 cobalt | leaping carp, crane | boat, two ducks | wide carp | ring of carp, the paw |
| 2 celadon | two ducks, lotus | heron, reeds | lotus pond | ring of ducks, the tail |
| 3 three-colour | horse, geese | loaded camel | caravan in two rows | ring of horses, the paw and the eyes |

## Where things are

- `art/make-bg.mjs` writes `assets/chr/bg-*.png` and `src/gfx_bg.s`. Never edit those by hand.
- `art/mock.mjs` checks all 18 stages. `--preview <folder>` writes a still of each one.
- `art/dishes/plan.mjs` cuts a painting into tiles and blocks. `legal.mjs` holds the rules.
- `cobalt.mjs`, `celadon.mjs`, `threecolour.mjs`: colours and pictures of a dish. `carp`, `boat`, `pond`, `road`: the painters. `moving.mjs`: streams and vents. `cat.mjs`: paw, tail, eyes. `cards.mjs`, `pages.mjs`, `title.mjs`: cards.

## Measured

- Unique cells: 43 to 60 of 168 in every stage, 42 needed. The rows of the message line show the tiles of `bg-hud`; `legal.mjs` now counts them apart from the painting's. A wall moved in a stage near 42 can break the rule.
- Largest flat square: 23 pixels, at most 24 allowed.
- 244 of 256 KB of tiles; 1.0 had 210. Dish 3 took 12 KB for the vents, the solids of 1.1 took 34. The ROM has 477,990 bytes, 150,294 of them the shapes of the solids behind the standard part; the five large enemies of the cards take 56,000.
- Tiles used by the dish cards: 121, 127 and 115 of 128. No large solid fits there.
- `scene_step`, 1800 frames of the bench on dish 1 with a shake every 64 frames: mean 107 cycles, 95% 181, most 235. The budget is 250.
- Whole frame in the same bench: mean 20,658, most 26,362, no lag.
- Seam, pictures 1a, 2a and 3a in Mesen, 602 pictures each, with ground changes, streams, steaming vents and shakes: 0 wrong pixels. The same for 2a and 3a on the site's emulator, 601 pictures each.

## Differs from the spec

- Clay is `37 17 07` on dishes 1 and 2, `27 17 07` on dish 3. With `37 27 17` the clay was the moth's yellow.
- Cat pictures have no glaze pots and no slants: their tiles went to the Cat.
- The shine is colour 5 only: six steps of 5 frames, then 210 frames of rest.

## For others

- **Play:** `scene_pose` picks the frame of a Cat picture. Blocks 0 to 2 are the arm, 3 to 11 the paw, 12 to 15 the eyes. The eyes stand in field row 1 only.
- **Whoever changes the Cat's tiles:** `PAW_BOX` and `TAIL_BOX` in `cat.mjs`, `KETTLE_BOX` in `title.mjs` and `PIECE_BOX` in `pages.mjs` say where the solids stand. `art/stacks.mjs` reads them, so the two cannot differ.
- **Stages:** after a change to a map, run `art/mock.mjs`. It is stricter than the level checker.
- **Engine:** `scene_step.s` writes `band_ctrl` of `runtime.s`, which exports it for this.

## Weak

- The heron of 2-3 and 2-4 is partly behind walls.

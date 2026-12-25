# Sprite art (role 4)

## Done

- Step 0: outline sheet, overlap check, all eight enemies from the side.
- The two repairs of the lead's gate. The mouse has round ears, a pointed nose and a long tail; its key is a red mark on its flank. The pot has an orange belly, and the blue is lid, trim and wheels.
- Frames for the grey-box toy and dish 1: ant, beetle, cricket and moth with all six; the pot in four directions with two wheel steps each, and its two burst frames; ember, seed, jar, lump; all 17 effects.
- `node art/make-spr.mjs` checks everything, then writes `assets/chr/spr-*.png`, `src/gfx_spr.s`, `art/preview/outlines.png` and `frames.png`. A failed check stops the sheets and the table.

## For Core

The form is that of section 12.2. What the spec leaves open:

- `foe_set_base` holds real tile numbers (`$80` and up), so a tile in the picture is `foe_base[kind]` plus the tile of the record. 0 means the kind is not in the set.
- The attribute byte already holds the palette. Draw facing left as `dx' = -8 - dx` with bit `$40` turned over. The same flip gives the second step up or down.
- The moth faces up in both `UP` and `DOWN`. Its `SPECIAL` is `UP`, as the spec says.
- **Mouse, shellback, frog and pincer have only `SIDE`.** Their other five entries point at it, so nothing is invisible.
- Jar: `ONE_JAR_TOP` at `x - 4, y - 8` and `ONE_JAR_FOOT` at `x - 4, y`. On the lid, the jar's middle is 9 lines above the pot's middle, the middle of a lump 8 lines.
- `ONE_SEED_2` is the seed upside down. Swap the two to make it tumble; the same for `ONE_EMBER` and `ONE_EMBER_2`.

## For scene art

- `art/spr/colours.mjs` has the sprite colours of each dish. **Palette 0 (the pot) is now `27 12 0F`**, on the black dish `27 12 31`. `scene_pot` still changes the middle colour, now that of lid and wheels.
- **Please use cobalt's clay `37 17 07` on celadon too, and later on enamel and black.** With `27` in it the clay has the pot's orange.
- Embers, seed, spark and jar are ready: `sprite("one", "EMBER")`, `sprite("effect", "SPARK")`. They can replace the stand-ins in `art/dishes/still.mjs`.

```js
import { sprite, spriteColours } from "./spr/index.mjs";

const s = sprite("beetle", "SIDE", true);  // true: faces left
s.px[y][x];                                // 0 clear, else 1, 2 or 3
spriteColours("cobalt")[s.palette][v - 1]; // console colour number of pixel value v
```

## Solids (1.1)

- `art/live/shape.mjs` has the building helpers, `pot.mjs` the pot and the big stove, `foes.mjs` the five enemies in play, `guests.mjs` the same five, large, for the stage cards, `things.mjs` the Cat's paw and tail and the moon jar. `art/stacks.mjs` gives each its colours, its tilt and its place in the tiles.
- What works at 16 pixels: one body, one face, one thing that sticks out. A dark rim. Light from the front. A resting direction a little to the side, never straight.
- What does not: legs and feelers thinner than two blocks, two colours side by side that are both light, a top view of a flat animal, one yellow for the whole of an animal.
- The shellback and the frog have one clear view each, so they are drawn for it, row by row, and hardly leave it. The shellback is seen from its side: a coil on a pale foot that sticks out in front. Its lines are drawn on the outer slices, and the host adds no rim, which would join the two feelers. More than 4 of 256 off that side it is 17 pixels wide and takes a third sprite. The frog is seen from the front, at most 12 of 256 to a side.
- The moth stays flat in the air. Its flat drawing is a view from above already, and every solid that was tried was harder to read. The solid of its fall is that drawing as a thin plate.
- The large ones have one block for each pixel, 10 to 12 KB each. Their white is the paper of the card (`w: 0`), and a softer brown than the small ones (`BIG_BRASS`).
- The pincer never turns away. Its eyes stand on stalks, and it is 24 pixels wide with its claws, as wide as the flat one.
- Tried and left flat: the mouse (four tries), a carried jar of 8 pixels (two tries), and embers, seeds and lumps.
- The fifth set, `spr-foe-live`, holds the flat ant, cricket, moth and mouse in its first 41 tiles and ten places of 8 empty tiles for the solid enemies.

## Measured

- Overlap: shared area divided by the larger area, centred, also with one of the two flipped, every frame against every frame of every other kind. The largest are beetle/moth and cricket/moth, 64.7%.
- Tiles: ant 4 of 6, beetle 16 of 20, cricket 22 of 24, moth 11 of 14, pot 18 of 32. `spr-pot` 24 of 64, `spr-fx` 18 of 64, set 0 53 of 128.
- The tile limit is now the spec's sum for each kind, no longer a limit for each frame. Beetle and moth use more than the two mirrored tiles of 5.5 for `UP`: a drawing that is its own mirror image would not move when flipped.

## In progress

- Nothing.

## Next

- Step 4: the other frames of mouse and shellback. Step 5: frog and pincer. Several pairs have less than one pixel to spare, so the new frames must be tried against the check early.
- The cover.

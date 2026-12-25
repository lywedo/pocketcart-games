# Scene art

**Done:** stages 1, 2 and 3 with their arenas, the title, all eight cards, the cover; the Baron's new face on cards and statue. **Next:** nothing.

**Commands:** `node art/make-bg.mjs` writes all sheets, `gen_bg.*` and the tile lists; `--stills <folder>` only pictures. `node art/check-bg.mjs` checks caps, seams, standing edges and the title. `node art/make-cover.mjs` writes `assets/cover.png`. The blocks are in `data/blocks.txt`, one part for each stage and arena.

**All stages, for Gameplay:** `^` goes above a checkpoint, so the gate is two blocks high. The boss gate is `BW` over `EF` in r1 and r2, so its ground is r3 or lower. `$` is the crate. Stages 2 and 3 need an entry in `data/looks.mjs`: number, `scene-*.mjs`, `room-*.mjs`, hem `"'` in both.

**Stage 1** (part `[terraces]`, 63 own blocks)
- Cream slabs are hard, dark dug earth is soft. An earth wall has no top of its own: put `[ G ]` on it, or `g` in r5 or lower.
- Bare petals `n z ! :` are beds. The full ones `N Z | -` are the block number plus 4. `c` cat asleep, `C` awake. The quilt's glow is the second palette cycle, off until its `on` byte is set. It also touches the hearts.
- Title: text in rows 24, 26, 27, 28.

**Stage 2** (part `[washday]`, 69 own blocks, arena 36)
- Olive turf is soft, violet rock columns are hard. Rock is `s` on top, `#` below.
- Only the bare line `_` sags (into `~`). Washing hangs on its own rope: its top block is a one-way step and never sags. Red sheet and quilt hide her; shirt, trousers and dress do not.
- Winch: `34` open and turning, `56` shut. The kite's rope starts at the hood's ring, room x 128, line 96. The mound is columns 7 and 8, r3 to r6.

**Stage 3** (part `[lawn]`, 80 own blocks: full; arena 26)
- Flat baize `G H` and orange brick `s # S` are hard. Hedge `[ h ] < e > t`, crack `%` and torn lawn `g` are soft.
- When the statue falls, `ab cj kl` become air, the plinth `mn` stays, `rR` (his head) goes beside it, a crack under it.
- Carriage, picture x 80, r2 to r6: `111111`, `B2342F`, `B5675F`, `BacacF`, `bejejf`. `B b` is the soft back, `F f` the hard front; its wheel of knives is the sprite `baron_blades`, so `f` itself does not hurt. Both look the same from left and right: to turn it, swap the two outer columns.
- Phase 2: a plant in r6 has pixels on line 191. Scroll floor and band by 256 together; both halves of the floor are equal, so there is no seam. `rR` is a wreck to put on the lawn.
- **The Baron** looks the same on `intro_2`, `ending_1`, `ending_2`, as the statue and in play: a green moustache and eyebrows clipped like hedges, a full chin, a stand-up collar. On the big cards skin and green change every 16 lines, because a square of 16 has one palette. On `ending_2` his skin is the cloth. The statue holds its mallet level across the body. The canopy's top is line 112, 96 wide.

**Cards** (`gen_bg.h`): `intro_1` to `3`, `card_1` to `3`, `ending_1`, `ending_2`
- Each is a packed screen, drawn twice, and two banks `CARD_*` in slot 0. The strip is in slot 1. Text starts in row `CARD_TEXT_ROW`, each line centred, `CARD_TEXT_STEP` rows apart.
- Colours: `pal_washday` for `card_2`; `pal_lawn` for `intro_2`, `card_3` and `ending_1`; `pal_title` for the rest. The first two are in the same far bank: `pc_far_copy()` them into a buffer.
- Tansy stands at `CARD_n_X`, `CARD_n_FEET`, arms up. On `intro_1` and `ending_2` she runs to the right at `INTRO_1_*`, `ENDING_2_*`. The other three have no figure.
- `card_show()` in `src/story.c` shows all eight this way.

**Tiles used of 128** (still, play, far, room, xboss; boss): stage 1: 124, 126, 128, 49, 72; 37 of 72. Stage 2: 127, 128, 112, 67, 106; 16 of 16. Stage 3: 125, 128, 83, 72, 72; 56 of 72. Title 127, 128, 73. Cards in the order above: 124, 98, 126, 108, 108, 91, 124, 83.

**Data bank 2:** title 521 bytes, cards 2,619, two palettes 64, and the songs. The cards sit here and not in bank 3 as in SPEC 7.9. The bank is full: section 15 has what is left.

**Differs from SPEC.md:** palettes, see `art/palettes.mjs`. Rows 10 and 11: a hedge with two repeating lower tiles, bunting in four palettes, a cut hedge. Tile ranges follow the scene files, not 5.6. Hearts, bed and bar use BG 3, seed and hat BG 2 in every stage. New: wash-house, thorn tree, goat; caged swallow, hedge hare, barrow, mown stalks, painted board. Left out in stage 3: parasols.
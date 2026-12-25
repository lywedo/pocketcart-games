# Engine

**Done, all in this folder:** steps 1a and 1b, engine half. Converter, grey stage, `reach.mjs`, `profile.mjs`, scrolling, bands, collision, shots, enemy movement, hits, drawing, bits, loading. The whole game runs on it: stage 1 is playable to its end. What came later, what is left in memory and the busiest frames of real stages are in `gameplay.md`. **Next:** nothing.

**Numbers of the grey trial stage** (Mesen, with stand-ins for Tansy and the enemies that are not in the game any more). Heavy frame of 7.8 without thinking: middle 21,075, most 22,746, 23,477 with a seed taking root; gate 23,500. Back and forth at 3 pixels a frame: 176 of 176 columns, 0 wrong, 0 late; with 4,709 `map_set` calls 0 wrong. Pictures against ones rebuilt from the map: 56 of the stage and 23 of the arena, 0 pixels differ. 79 scenes, 155 checks, 0 wrong.
**The plan for a frame:** Tansy 3,200; thinking 1,800, two enemies in turn; plants, specials and boss 250; a song 1,700. A landing costs about 2,000 once.

**Frame order and what follows from it**
- The camera moves at the start of `shots_step()`. Read `cam_x` in `hero_step()` and it is the frame before's. It goes back 96 pixels at most, so keep her right of `cam_x + 10`.
- `hits_step()` comes after `hero_step()` and `foes_think()`: they read `hit_foe[]` and `hero_hit` of the frame before. Each pair is looked at every second frame.
- `hero_probe()`: call it after moving. It sets `hero_on_band`, `probe_col`, `probe_row`, `probe_prop` and `probe_top`, the line of the ground it found. Add `band_dx` to her x while `hero_on_band`. `foes_move()` carries her on a kite and sets `hero_ride` (slot + 1).
- `map_set()` changes the collision at once and the picture within 5 frames (4 blocks a frame, 31 can wait; more are lost from the picture). Columns outside the 32 in memory are ignored. Call `stage_load()` with the screen off, then set `screen_id` and turn it on.

**What an enemy needs.** Its row in `data/foes.txt`, its pictures (`poses` in `art/foes.mjs`), a line in the stage file, and its case in `foes_think()`. No engine change for the ten kinds.
- It starts in `FS_WAIT` with `foe_t` 255 and wakes by itself into `FS_WALK`. Only `FS_WALK` and `FS_THROWN` move; in any other state it stands and `foes.c` runs `foe_t`. Going back to `FS_WALK` keeps the speed. `foe_turn(slot)` turns it round.
- The engine walks, falls, climbs and turns at walls and edges. It sets `BUMP_` bits and `foe_plant`; `foes.c` clears the bits and does the cutting, eating and flattening, and takes the damage off `foe_hp`.
- `foe_pic` is the pose within the kind, `POSE_*` in `gen_data.h`. `foe_shoot()` returns slot + 1. At most 5 awake; slot 5 is for boss parts: kind `FOE_PART` and up, `foe_mem[0]` half the width, `[1]` the height.

**What a plant needs.** `seed_landed()` in `plants.c` is told of one seed a frame. Fill the `plant_` arrays, take life and lift from `seed_tab`, show it with `map_set()`, or `band_set()` and `PL_BAND` for `LAND_BAND` (col and row are then in `band_map`).
- The picture is `BL_LEAF_L`, `BL_LEAF_R` or `BL_BUD` plus `GROW_*`. Blocks 1 to 11 are plants to the engine: it asks `plant_at()` who is there. A bud on moving ground gets `PL_SPRITE` and is drawn as sprites. The throw itself is in `hero.c`.
- A leaf can grow over scenery of kind air: keep the old number and put it back. In `fshot_on_plant()` the shot is already gone; set `fshot_on` to 1 to let it fly on.

**Tools**, from the game maker folder with `./pcart node <game>/...`: `data/make-data.mjs [--check]` after any change in `data/`, `engine.h` or `tune.h`, then `tools/build.mjs`; `data/reach.mjs [stage | --table]`; `test/profile.mjs [heavy | <run of gates.json>] [--all]` (`heavy` works only with the grey stage and the stand-ins, not in this game).
- `--chip` answers as the solid chip, which Mesen lacks, with the fullest list that each model has; `--chip --lists <file>` with the chip's own lists. What it did not find in the file it writes to `<file>.wanted`.
- `--all` prints every frame in which something gave way, with its number, and `--sprites n,n` the sprite list of those frames.

**Live solids** (`src/solids.s`, SPEC.md 16)
- `draw.s` asks `her_solid` and `foe_solid` first. They set `her_flat` or `foe_flat` when the flat picture is the right one. `wrecks` comes after the hint and before the bits: the other way round the bits tore holes into the wrecks. `cart` comes last and takes no sprites.
- The program lies in bank 4. Code outside reaches it only through the doors at the start of the bank and `through` in `FIXED`; it can read `FIXED`, the home banks 13 to 15 and all memory, but not what stands in home bank 12 (`$8000` to `$9FFF`).
- Two channels that are used in one frame must not share tiles. In an arena the enemies' channels are free, so the bosses' parts use them.
- A model number is its place in `art/stacks.mjs`: after a change there, the `M_` and `CH_` lists at the top of `solids.s` have to follow.
- The rows of a chip's list may start on odd lines, where a sprite touches five of the two-line counters. `put` shares the fifth with the row below, or two rows of one solid would count twice.

**Sprites:** `make-spr.mjs` writes pictures with `packPicture()` of `data/pictures.mjs`, at most 32 pixels to each side. Five or six enemies side by side leave one unseen for up to 4 frames; up to three, never more than 1.

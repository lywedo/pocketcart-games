# Sprite art

**Done:** all sprites of stage 1; all enemies of stages 2 and 3, the kite she rides, the Bellows Kite, the Baron. **In progress:** nothing. **Next:** nothing; the endings are cards and ask for no sprites (Tansy has `CHEER_1` and `_2`).

**Tansy** (`art/tansy.mjs`, `PIC_` numbers in `gen_spr.h`)
- `hero_arm` is one of `PIC_ARM_*` for `STAND_1/2`, `RUN_1` to `RUN_6`, `JUMP`, `FALL`, `LAND`, and **`PIC_NONE` for all others**. Any body goes with any arm.
- Ducking: `PIC_DUCK`, and `PIC_DUCK_KICK` for the frames after a shot. The popper is in the picture, 6 px above the floor.
- `RUN_1` to `RUN_6` are one full run, 6 frames each. `STAND_2` is the breath in. `LAND`: 4 to 6 frames. `HURT`: thrown back. `DOWN`: sits, a try is lost. `TUMBLE`: thrown by a bud, on the way up. `TURN`: faces us. `CHEER_1` and `_2`: in turns.
- `_KICK`: the first frames after a shot, with a flash at the mouth.

**Enemies** (`art/foes.mjs`, `foes-washday.mjs`, `foes-lawn.mjs`). The order of the poses is the `POSE_` number. Both phases run by themselves. `beaten` is for the last 8 to 12 frames, before the pieces fly.

| Kind | Poses, from 0 |
|---|---|
| Snips | `walk`, `cut` (holding a plant), `beaten` |
| Nibs | `crawl`, `climb` (while `foe_vy` is not 0; stands on the wall 10 px in front), `eat`, `sleep`, `beaten` |
| Rolly | `roll`, `beaten` (stone in two halves, guard cracked). A millstone without a face: a worn flower and a chip in the rim turn; the black iron guard on its arm stays and marks the front |
| Whirr | `level`, `stall` (its line hangs), `beaten` |
| Magpie | `dive`, `perch`, `carry` (a tin in its feet), `beaten` |
| Tom | `stand`, `grab` (the warning: hand on the brim), `bare` (hat out, arms wide), `helpless` (hat caught), `beaten` |
| Huff | `shut` (at rest), `fill` (warning, first 20 frames), `open` (last 20), `blow` (its wind is in the picture), `beaten` |
| Drencher | `walk`, `tip` (the warning, 30 frames), `pour` (drops leave the rose, 10 px in front, 20 px up), `beaten` |
| Edger | `roll_1` to `roll_4`, `stuck` (the 40 frames in a leaf), `beaten`. One full turn: `roll_1 + (clock / 24 & 3)` with the clock that swaps the pages |
| Clip | `bush` (asleep), `wake` (the warning, 20 frames), `stand` (between two bounds), `leap` (going up), `land` (coming down), `beaten` |
| Kite she rides | `fly`: 32 wide; its flat top edge is 8 px above the line of the feet, the tail hangs 24 px below it |

Tom is 32 high with his hat, 24 to 28 without. Huff is 13 high at rest, 24 when open. Drencher and Clip are 24 high, Edger is 16 by 16.

**Old Flatfoot** (`art/bosses.mjs`). `x` is the part's middle; the seat's `feet` is the deck's line, 128. The faces on the drums are background (`FACE`, `WEAR` in `art/room-1.mjs`): old, half asleep, half rubbed away; no slanting brows, no teeth. Parts by state:

| State | Seat | Other parts |
|---|---|---|
| WARN | `rattle` | `flatfoot_puff` over the deck |
| MOVE | `up` | `flatfoot_dust` `roll` behind the drums, `feet` 191 |
| REST | `up`; `down` for 6 frames after a hit | `flatfoot_puff` at the side |
| BUCK | `buck`, 32 high | - |
| DOWN | `broken` | `flatfoot_chunk` `fly`, thrown in arcs; puffs |

**The Bellows Kite** (`art/boss-kite.mjs`, sheet `spr-s2-xboss`), 32 by 40. Two parts at one `x`: `kite_box` with its `feet` 16 px above those of `kite_legs`. It faces right. Winch, hood and shutter are background.

| State | `kite_box` | `kite_legs` | Loose parts |
|---|---|---|---|
| WARN, MOVE | `fly` | `pump` | `kite_rope`: 2 or 3 bits between kite and winch; `steep`, `slant` or `flat`, facing left for the other slope |
| 20 frames before a gust or a peg | `fill` | `long` | the rope |
| Blowing, or the peg has just left | `blow` | `short` | `kite_scrap` `gust`, 24 by 8, travels with the wind |
| SLACK | `slack` | `hang` | - |
| 6 frames after a hit | `wince` | `long` | - |
| DOWN | `broken` | `hang` | then `kite_scrap` `cloth`, `bellows` (4 of them) in arcs, and `puff` |

Box poses 0 to 4 are `fly fill blow slack wince`; from half HP on use 5 to 9, the same five torn; `broken` is 10.

**Baron Baize** (`art/boss-baron.mjs`, `baron-head.mjs`, `baron-poses.mjs`, sheet `spr-s3-xboss`): a thin stiff man in a long green suit, dark hair, skin-coloured face, flat green hat; moustache and eyebrows are clipped hedge. No gold or white on his head. The mallet is on his shoulder or across his body, never a cane. One part, `baron`, faces right. Seated on his stool he is 32 high (40 with the flag) and his `feet` is the canopy's line, 112; on foot he is 40 high. The carriage itself is background.

| State | `baron` | Loose parts |
|---|---|---|
| WARN, MOVE, REST on the carriage | `sit` | `baron_blades` `mow_1` to `mow_3`, next one every 3 or 4 frames, `feet` 192: one wheel, its middle 8 px outside the front edge; `baron_scrap` `grass` 16 px ahead of it |
| 30 frames before a flag | `raise` | the same |
| 12 frames after it has left his hand | `throw` | the same |
| REST: the blades swing round | `sit` | `baron_blades` `turn` while it moves under the carriage to the other end |
| 6 frames after a hit | `sit_hit` | the same |
| BUCK: he shakes her off | `shake`, 40 high | - |
| The carriage falls apart | `tossed`, then `falling` | `baron_scrap` `wheel` (2), `canopy` (2), `crown` in arcs, and `puff` |
| WARN on foot, 30 frames | `stand` | - |
| MOVE | `walk_1`, `walk_2`, in turns every 8 frames | - |
| GUARD | `guard`; `knock` for 8 frames for each seed he hits | the knocked seed, `$4B` |
| TIRED | `winded`, 32 high | - |
| THROWN by a bud | `tossed` going up, `falling` coming down | - |
| Landed, helpless | `dazed` | - |
| 6 frames after a hit on foot | `hit` | - |
| DOWN | `beaten`: a flower grows on his hat | - |

**Solids** (`art/solid-*.mjs`, SPEC.md 16)
- Tansy's (`solid-tansy.mjs`) is grown from her drawings in `tansy.mjs`: after a change there, look at the change between picture and solid when she turns. From the side the two are the same pixels.
- The enemies (`solid-foes.mjs`) follow the size and the place of their flat pictures, and use the same palettes. Shapes and helpers they share are in `solid-parts.mjs`.
- Old Flatfoot (`solid-cart.mjs`) takes `carriage()` and `drum()` from `room-1.mjs` as his front.
- A solid of sprites is at most 6 wide on a line, better 3: what it takes, the things behind it lose.
- `tools/stack-preview.mjs <name>` draws one from all sides.

**Small sprites** (`art/small.mjs`): `$40` to `$69` in the order of `draw.s` and `fx.s`; `$5F` is empty.

**Tile numbers differ by stage.** A kind that comes back has other tiles in each stage's sheet: use `stageCasts[number - 1]` of `make-spr.mjs`, not `cast`, for the game's data.
**Checks:** `node art/check-spr.mjs [--sheet <png>] [--all <png>]`. Every pose is compared with every pose of every other kind: at most 65% shared. Pictures: `art/preview/outlines.png`, `sprites.png`, `sprites-2.png`, `sprites-3.png`.
**Sprites on the worst line with Tansy, of 8:** Snips 5, Nibs 6, Rolly 6, Whirr 6, Magpie 6, Tom 6, Huff 6, Drencher 6, Edger 5, Clip 6, the ridden kite 7, Flatfoot 5, the Bellows Kite 7 (8 with a bit of rope, so draw the rope last; keep the gust, 3 wide, off the kite's own lines), the Baron 6, his blades 5.
**Tiles:** Tansy 38, 29, 23, 15 of 64 on pages 0 to 3 (4 and 5 are free); cast of stage 1: 78, stage 2: 114, stage 3: 107 of 128; Flatfoot 32, the Bellows Kite 80, the Baron 100 of 128; small 42 of 64.
**Import:** `paintActor(plot, "tansy", { x, feet, pose, arm: "arm_up", left, phase, palettes })`; without `arm` she aims forward.

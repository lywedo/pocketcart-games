# Knuckle Lantern (灯笼擂台)

An original one-screen brawler. Bao, a steamed-bun cook, defends a night-market rooftop under neon signs and paper lanterns against rival food-stall gangs: three rounds, two enemies at a time, a boss at the end. Punch, kick, launch them into the air, spin through them with the Lantern Whirl, swing a rolling pin or a frying pan, and pound the deck with the Lantern Slam.

> 原创单屏格斗清版游戏。包子铺的小厨师阿包在霓虹闪烁、灯笼高挂的夜市屋顶迎战对手摊档的打手：三回合，每次两名敌人，最后是大Boss。出拳、踢腿、把对手打上天，跳起来用“灯笼旋风”连踢，捡起擀面杖和平底锅抡过去，再用“灯笼重锤”震裂甲板。

The ROM is a standard 196,624-byte file in the NES format (mapper 4, MMC3: 64 KB of program, 128 KB of tiles, no battery), so it plays in any emulator. On [PocketCart](https://game.lywedo.com/) it also vibrates the phone with every hit and offers four cheats; see [Package](#package).

Version 2.0.0. The fight of version 1 is all still there. New: a rooftop with depth, the Lantern Whirl, two weapons, a longer and harder fight. [The stage](#the-stage) says how the depth is done.

## Controls

| Button | What it does |
|---|---|
| D-pad | Walk; up and down move along the deck |
| Left or right twice | Run |
| B | Punch: jab, cross, then a rising uppercut that launches |
| A | Kick: snap kick, then a spinning heel kick |
| A and B together | Jump |
| A in the air | Flying kick (knocks down) |
| B in the air | Lantern Whirl: a spin of four kicks; the last one sends them flying |
| Run, then B | Rush punch (launches) |
| Run, then A | Sliding tackle (trips) |
| Hold B, release | With empty hands, the Lantern Slam: a shockwave along the deck that launches everyone near |
| Walk over a weapon | Pick it up, if Bao's hands are empty |
| B with a weapon | Swing it: the rolling pin hits twice, the frying pan once and launches |
| Hold B with a weapon | Bao swings, then winds up; let go to throw it |
| Start | Start, pause, play again |

Press Start on the title and you are fighting within two seconds. When Bao is knocked out, Start tries again at once. Crates break into splinters; some hold a steamed bun that gives back health, some a weapon.

## The stage

The rooftop is one flat background layer, as on any game for this console. The depth comes from changing the picture part-way down the screen, eight times a frame, with the cartridge's scanline counter:

- **Bands that slide.** The screen is cut into nine bands: HUD, sky, market signs, crowd, and five strips of floor. A camera follows the fight by up to 24 pixels each way, and each band scrolls by its own share of that: the skyline barely moves, the signs a little, the nearest strip of floor almost all the way. The floor's lines are drawn converging on one point, so the strips shearing against each other read as a floor running into the distance.
- **Fighters stay planted.** Every sprite is shifted by the share of the band its feet are in, so nobody slides against the floor. Crates are background tiles and move with their strip.
- **Tiles that move.** A band can also swap its set of 128 tiles: lanterns sway, the crowd bobs, fireworks go off, in up to 8 frames, by switching tile banks and not by redrawing the picture. Two palette cycles make the lanterns glow and the neon flicker.
- **The rush.** On a knockout, a slam or the last hit of a whirl, everything above the deck swaps to speed lines for a few frames.
- **The title** scrolls the same layers past at different speeds behind a logo that stays still.

A split costs 79 processor cycles and spoils one scanline, the one just above the band it starts. The art keeps that line one flat colour everywhere, so nothing tears. Fighters are not drawn smaller when they stand further back: there is no tile room for a second size of every frame.

## Hit feel

Every connecting blow freezes both fighters for a few frames (hitstop), flashes the victim, shakes the screen by the strength of the hit, throws out an impact star or spark, pops up the damage, and counts the combo on the screen. Launched enemies fly, bounce off the deck and the screen edges, and can be juggled. Presses are buffered, so mashing always comes out as a clean combo.

| What | Value |
|---|---|
| Hitstop, in frames | light 4, heavy 7, launch 9, knockdown 7, KO 14, last KO of a round 22 |
| Screen shake, in pixels | light 1, heavy and launch 2, crate 2, slam 4, last KO 3 |
| Knockback, in 1/16 pixel per frame | light 16, heavy 40; launch 24 forward and 56 up; gravity 4 |
| Heavy hits | a two-stage impact burst for 8 frames plus three sparks thrown outwards; launchers and knockouts also flash the backdrop for 1 frame |
| Lantern Slam | 12 damage to everyone within 88 pixels across and 18 in depth, launched at 72 up; a 2-frame backdrop flash, and pairs of bursts racing outwards along the deck to about 90 pixels |
| Walls | standing fighters stay between x 24 and 232, flying ones between 32 and 224; a body that hits a wall bounces back at half speed |
| Juggling | up to 3 hits in the air |
| Lantern Whirl | up to 28 frames of spin with extra hang time for the first 16; hits on frames 3, 10, 17 and 24 within 28 pixels each side: 3, 3, 3, then 8 with a fling and the rush backdrop for 8 frames; 12 frames of recovery on landing; it breaks crates |
| Rolling pin | two swings, 7 then 9 damage, reach 46 pixels; thrown 12 and a knockdown; breaks after 5 hits |
| Frying pan | one swing after 10 frames of wind-up, 14 damage and a launch, reach 44 pixels; thrown 16, launches and bounces on towards the other enemy; breaks after 3 hits |
| Weapons on the roof | a pin lies on the deck in rounds 1 and 3, a pan in rounds 2 and 3; a crate drops a pan in rounds 1 and 3 and a pin in round 2, unless two weapons are already out; a heavy hit, a launch or a knockdown makes the holder drop it |
| Rush backdrop | 8 frames on the whirl's last hit, 10 on a slam, 14 on a knockout, 24 on the last knockout of a round |
| Crowd | the crowd, lanterns and fireworks move at double speed for 60 frames after a knockout, 90 after a slam, 150 after the last knockout |
| Input | 8-frame buffer; A and B within 2 frames jump; a double tap within 14 frames runs; hold B 14 frames to charge, 30 for a full charge; armed, 14 frames of holding winds up the throw |
| Bao | 96 HP, plus 24 each round and 24 for a bun |
| Enemies | Skewer 58 HP, Tofu 46 HP, Wok 180 HP (Wok shrugs off light hits after two in a row). Three in round 1, four in rounds 2 and 3, two at a time |
| Enemy reactions | 22, 15 and 10 frames in rounds 1, 2 and 3; only one enemy attacks at a time, and the one waiting keeps 16 pixels of depth away |
| Enemies and the whirl | from round 2, Skewer and Tofu sometimes step out of a whirl and hit Bao as he lands; Tofu has a short whirl of his own |
| Enemies and weapons | an unarmed Skewer or Tofu within 80 pixels of a free weapon may fetch it; its swing is announced by 14 frames of flashing: 10 damage with the pin, 14 and a knockdown with the pan. Wok never takes one |

A scripted player that uses every move clears the game in 1:34; one that does nothing is knocked out after a minute.

Known limits: enemies start each game from the same random seed, so the same button presses always give the same fight; three colours per fighter; when three fighters line up in depth the sprite budget drops a limb, a weapon or half of the whirl's ring for a frame rather than flicker; a rolling pin lying on the deck is small.

## PocketCart Link

Away from PocketCart the game plays the same and simply skips these.

| Code | When |
|---|---|
| `$01` | The title is on screen |
| `$02` | A fight starts (Start on the title, play again, try again) |
| `$03` | "YOU WIN!" |
| `$04` | "TRY AGAIN?" |
| `$10` | An enemy is knocked out |
| `$11` | A round is cleared |

For vibration the game sends haptic cues (Link version 2), listed in the next section. It no longer sends the plain rumble of version 1.0, so a host that speaks only Link version 1 gets the events and no vibration. The title shows the line "RUMBLE WITH POCKETCART LINK" only when the host takes cues.

## Package

[`game.json`](game.json) holds what PocketCart shows on the game's page: the text in English and Chinese, the controls, the cheats and the vibration patterns.

### Cheats

Switch them on from the game's page or the pause menu. In any other emulator the codes work as ordinary RAM cheats.

| Cheat | Code | What it does |
|---|---|---|
| Iron Bao | `03F8:01` | Bao's health never drops. He still flinches and gets knocked about, but cannot be knocked out; the damage number that pops up is 0 |
| One Hit and Goodnight | `03F9:01` | Any hit from Bao knocks an enemy out, Wok included. Crates and flying enemies that hit someone count too |
| Straight to Wok | `03FA:01` | A new game starts at round 3. Checked only when a game starts (Start on the title, play again, try again) |
| Pan for Life | `03FB:01` | Bao always holds a frying pan that never breaks; thrown or dropped, it comes straight back. The Lantern Slam needs empty hands, so it is out while this is on |

All but Straight to Wok can be switched on or off in the middle of a fight. With all four off, nothing in the game changes.

### Haptic cues

| Code | Cue | When | Pattern in ms (vibrate, pause, vibrate...) |
|---|---|---|---|
| `$01` | Light hit | Bao's jab, cross or snap kick lands | 12 |
| `$02` | Heavy hit | Bao's uppercut, spinning kick, flying kick, rush punch or slide lands | 32 |
| `$03` | Slam | The Lantern Slam hits the deck | 20, 25, 55 |
| `$04` | Knockout | An enemy is knocked out | 45, 35, 110 |
| `$05` | Boss | Wok walks in at the start of round 3 | 40, 60, 40, 60, 180 |
| `$06` | Pickup | Bao eats the bun | 10, 30, 10 |
| `$07` | Hurt | Bao takes a hit | 45 |
| `$08` | Win | A round is cleared, and again at "YOU WIN!" | 30, 40, 30, 40, 160 |
| `$10` | Bao is down | Bao is knocked out; this game's own cue | 70, 40, 70, 40, 300 |
| `$11` | Whirl | One of the first three hits of the Lantern Whirl lands; the last one is a heavy hit | 18, 20, 18 |
| `$12` | Pan | Bao's frying pan lands, swung or thrown | 60, 30, 90 |

One blow of Bao's sends one cue, the strongest that fits, in the order knockout, slam, heavy, pan, whirl, light: a slam that knocks someone out sends only the knockout. An enemy hit by a crate or by another enemy sends nothing unless it is knocked out.

You feel them only on PocketCart, on a phone whose browser can vibrate, with "Game vibration" switched on. iPhones and iPads cannot do it. The game plays the same without.

## Tests and limits

Measured on this version, on the live PocketCart; the cycle counts come from Mesen.

| What | Value |
|---|---|
| Gates on PocketCart | 255 of 255 |
| Runs in Mesen, with Link absent | 16 of 16 |
| Busiest frame in the test runs | 27,977 of the 29,780 processor cycles in a frame; no late frames |
| Sprites on one line | never more than 8 |
| Program | 788 bytes free in the 32 KB of code, 444 in its fixed part; the packed screens sit in a data bank with 6 KB free |
| Tiles | 70 KB of the 128 KB used: 33 background banks of 2 KB and one sprite set of 245 tiles |
| Variables | 26 bytes free below the C stack, 31 in zero page |

| Run | Frames | Gates | Events | Haptic cues, code × count | Cheats |
|---|---|---|---|---|---|
| `boot` | 60 | 10 | `01` | none | |
| `title` | 300 | 10 | `01` | none | |
| `moves` | 886 | 29 | `01 02` | 1 × 3, 2 × 5, 3 × 1 | |
| `camera` | 431 | 11 | `01 02` | none | |
| `lose` | 4,016 | 16 | `01 02 04 02` | 7 × 11, 16 × 1 | |
| `win` | 6,986 | 32 | `01 02 10 10 10 11 10 10 10 10 11 10 10 10 10 11 03 02` | 1 × 70, 2 × 19, 3 × 15, 4 × 11, 5 × 1, 6 × 7, 7 × 8, 8 × 4, 17 × 7, 18 × 5 | |
| `pause` | 336 | 15 | `01 02` | none | |
| `soak` | 7,230 | 8 | `01 02 10 10 10 11` | 1 × 13, 2 × 11, 3 × 1, 4 × 3, 6 × 2, 7 × 1, 8 × 1 | |
| `bun` | 300 | 11 | `01 02` | 6 × 1 | |
| `whirl` | 400 | 18 | `01 02` | 2 × 2, 7 × 1, 17 × 5 | |
| `weapon` | 719 | 23 | `01 02` | 1 × 1, 2 × 2, 6 × 2, 18 × 3 | |
| `enemy-weapons` | 1,760 | 14 | `01 02` | 5 × 1, 7 × 7 | Iron Bao, Straight to Wok |
| `cheat-iron-bao` | 3,852 | 12 | `01 02` | 7 × 12 | Iron Bao |
| `cheat-one-punch` | 218 | 12 | `01 02 10` | 4 × 1 | One Hit and Goodnight |
| `cheat-boss-now` | 904 | 13 | `01 02 10 10 10 10 11 03` | 4 × 4, 5 × 1, 6 × 1, 7 × 2, 8 × 2 | Straight to Wok, One Hit and Goodnight |
| `cheat-pan-in-hand` | 660 | 16 | `01 02` | 7 × 1, 18 × 5 | Pan for Life |

The other 5 gates check the ROM file. Cue codes are decimal here, as in `game.json`; 16 is `$10`, 17 is `$11`, 18 is `$12`.

No run or screenshot covers an enemy stepping out of a whirl and punishing the landing; it was seen only in scripted play while tuning. The game has not been run on a real console.

## Build

From a checkout of [pocketcart-game-maker](https://github.com/lywedo/pocketcart-game-maker) beside this repo:

```sh
./pcart node ../pocketcart-games/games/knuckle-lantern/tools/build.mjs          # build/knuckle-lantern.nes
./pcart node tools/pcart-check.mjs ../pocketcart-games/games/knuckle-lantern     # the scripted test runs on PocketCart
```

Without the container you need Node.js 22 and cc65 2.19. The art is drawn as text in `art/`. `node art/make-bg.mjs` redraws `assets/chr/bg-*.png`, `src/gfx_bg.s` and `src/gfx_bg.h` from it, and checks the stage against the split rules; `node art/make-spr.mjs` redraws `assets/chr/spr-fight.png`, `src/gfx_spr.s` and `src/gfx_spr.h`. Both give the same bytes every time.

## Files

| Path | What |
|---|---|
| `src/main.c` | Screens and flow: title, round cards, pause, results, try again |
| `src/fight.c`, `src/fight.h`, `src/game.h`, `src/hit.s` | Fighters, moves, hits, enemy behaviour, crates, HUD |
| `src/whirl.c`, `src/weapon.c`, `src/wdraw.s` | The Lantern Whirl; weapons and how they are drawn |
| `src/scene.s`, `src/scene.h` | The stage's camera, bands, tile frames, palette cycles, rush and shake |
| `src/render.s`, `src/hot.s` | Sprite drawing with a budget of 8 sprites per line, physics, effects |
| `src/sound.s`, `src/music.s`, `src/sound.h` | The sound engine, songs and sound effects |
| `src/gfx_bg.*`, `src/gfx_spr.*`, `src/gfx.h`, `assets/chr/` | Graphics tables and tile sheets, written by `art/make-bg.mjs` and `art/make-spr.mjs` |
| `game.json`, `assets/cover.png` | The package: text in English and Chinese, controls, cheats, vibration patterns; the cover, drawn by `art/make-cover.mjs` |
| `src/runtime.s`, `src/far.s`, `src/pcart.c`, `src/pcart.h`, `src/chr.s`, `cfg/`, `tools/` | From the pocketcart-game-maker `nes-mmc3` template, unchanged |
| `test/gates.json`, `test/out/` | The scripted test runs and the report of the run this release was built from |
| `IDEA.md`, `SPEC.md` | The design; `SPEC.md` also records the name check |
| `PROVENANCE.md`, `PLAYTEST.md` | Where every part comes from; the playtests |

## Sound

The template has no music, so this game has its own small engine, written for it in assembly: four channels (two pulse, triangle, noise, no samples), byte-code streams with loops and calls, instruments with volume, pitch and arpeggio envelopes, a music clock with a fractional frame step, and three effect slots with priorities that borrow a channel and hand it back. It was written rather than taken from an existing engine so that everything builds from text inside the container, stays small (about 1.8 KB of code), and carries no third-party licence. The songs (title, fight, boss and three jingles) and all sound effects were composed here as note data.

## Licence

GNU General Public License, version 3 only; see [LICENSE](LICENSE). The small font comes from font8x8 (public domain). Built ROMs include small parts of the cc65 runtime library (zlib licence). [PROVENANCE.md](PROVENANCE.md) lists every part.

Made with AI assistance: designed, drawn, composed and programmed by Claude (Anthropic), directed by lywedo.

# Knuckle Lantern (灯笼擂台)

An original one-screen brawler. Bao, a steamed-bun cook, defends a night-market rooftop under paper lanterns against rival food-stall gangs: three rounds, two enemies at a time, a boss at the end. Punch, kick, launch them into the air and pound the deck with the Lantern Slam.

> 原创单屏格斗清版游戏。包子铺的小厨师阿包在灯笼高挂的夜市屋顶迎战对手摊档的打手：三回合，每次两名敌人，最后是大Boss。出拳、踢腿、把对手打上天，再用“灯笼重锤”震裂甲板。

The ROM is a standard 40,976-byte file in the NES format (mapper 0, 32 KB of program, 8 KB of tiles, no battery), so it plays in any emulator. On [PocketCart](https://game.lywedo.com/) it also vibrates the phone with every hit and offers three cheats; see [Package](#package).

Version 1.1.0. The fight is the same as in 1.0, frame for frame: 1.1.0 adds the haptic cues, the cheats and the package text.

## Controls

| Button | What it does |
|---|---|
| D-pad | Walk; up and down move along the deck |
| Left or right twice | Run |
| B | Punch: jab, cross, then a rising uppercut that launches |
| A | Kick: snap kick, then a spinning heel kick |
| A and B together | Jump; A or B in the air for a flying kick |
| Run, then B | Rush punch (launches) |
| Run, then A | Sliding tackle (trips) |
| Hold B, release | Lantern Slam: a shockwave along the deck that launches everyone near |
| Start | Start, pause, play again |

Press Start on the title and you are fighting within two seconds. When Bao is knocked out, Start tries again at once. Crates break into splinters, and some hold a steamed bun that gives back health.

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
| Crowd | bobs three times faster for 60 frames after a knockout, 90 after a slam, 150 after the last knockout |
| Input | 8-frame buffer; A and B within 2 frames jump; a double tap within 14 frames runs; hold B 14 frames to charge, 30 for a full charge |
| Bao | 96 HP, plus 24 each round and 24 for a bun |
| Enemies | Skewer 40 HP, Tofu 32 HP, Wok 112 HP (Wok shrugs off light hits after two in a row) |
| Enemy reactions | 26, 18 and 12 frames in rounds 1, 2 and 3; only one enemy attacks at a time, and the one waiting keeps 16 pixels of depth away |

Known limits: enemies start each game from the same random seed, so the same button presses always give the same fight; three colours per fighter; when the boss lines up in depth with another fighter the sprite budget can drop a limb for a frame rather than flicker.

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

The first two can be switched on or off in the middle of a fight. With all three off, nothing in the game changes.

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

One blow of Bao's sends one cue, the strongest that fits: a slam that knocks someone out sends only the knockout. An enemy hit by a crate or by another enemy sends nothing unless it is knocked out.

You feel them only on PocketCart, on a phone whose browser can vibrate, with "Game vibration" switched on. iPhones and iPads cannot do it. The game plays the same without.

## Tests and limits

Measured on this version. The gates ran on a preview of the PocketCart build that speaks Link version 2; the cycle counts come from Mesen.

| What | Value |
|---|---|
| Gates on PocketCart | 160 of 160 |
| Runs in Mesen, with Link absent | 10 of 10 |
| Busiest frame in the test runs | 26,435 of the 29,780 processor cycles in a frame; no late frames |
| Program | 24.9 KB of 32 KB used, 7,880 bytes free |
| Variables | 28 bytes free below the C stack |

| Run | Frames | Gates | Events | Haptic cues, code × count | Cheats |
|---|---|---|---|---|---|
| `boot` | 60 | 10 | `01` | none | |
| `moves` | 896 | 30 | `01 02` | 1 × 3, 2 × 5, 3 × 1, 7 × 2 | |
| `lose` | 4,585 | 14 | `01 02 04 02` | 7 × 11, 16 × 1 | |
| `win` | 4,343 | 31 | `01 02 10 10 11 10 10 10 11 10 10 10 11 03 02` | 1 × 51, 2 × 9, 3 × 11, 4 × 8, 5 × 1, 7 × 3, 8 × 4 | |
| `pause` | 336 | 15 | `01 02` | none | |
| `soak` | 7,230 | 8 | `01 02 10 10 11 10` | 1 × 12, 2 × 10, 3 × 2, 4 × 3, 7 × 3, 8 × 1 | |
| `bun` | 245 | 11 | `01 02` | 6 × 1 | |
| `cheat-iron-bao` | 4,422 | 12 | `01 02` | 7 × 12 | Iron Bao |
| `cheat-one-punch` | 220 | 12 | `01 02 10` | 4 × 1 | One Hit and Goodnight |
| `cheat-boss-now` | 600 | 12 | `01 02 10 10 10 11 03` | 4 × 3, 5 × 1, 8 × 2 | Straight to Wok, One Hit and Goodnight |

The other 5 gates check the ROM file. Cue codes are decimal here, as in `game.json`; 16 is `$10`.

## Build

From a checkout of [pocketcart-game-maker](https://github.com/lywedo/pocketcart-game-maker) beside this repo:

```sh
./pcart node ../pocketcart-games/games/knuckle-lantern/tools/build.mjs          # build/knuckle-lantern.nes
./pcart node tools/pcart-check.mjs ../pocketcart-games/games/knuckle-lantern     # the scripted test runs on PocketCart
```

Without the container you need Node.js 22 and cc65 2.19. The art is drawn as text in `art/`. `node art/make-gfx.mjs` redraws `assets/*.png`, `src/gfx.s` and `src/gfx.h` from it, byte for byte.

## Files

| Path | What |
|---|---|
| `src/main.c` | Screens and flow: title, round cards, pause, results, try again |
| `src/fight.c`, `src/game.h` | Fighters, moves, hits, enemy behaviour, crates, HUD |
| `src/render.s`, `src/hot.s` | Sprite drawing with a budget of 8 sprites per line, physics, effects |
| `src/sound.s`, `src/music.s`, `src/sound.h` | The sound engine, songs and sound effects |
| `src/gfx.s`, `src/gfx.h`, `assets/` | Graphics, written by `art/make-gfx.mjs` |
| `game.json`, `assets/cover.png` | The package: text in English and Chinese, controls, cheats, vibration patterns; the cover, drawn by `art/make-cover.mjs` |
| `src/runtime.s`, `src/pcart.c`, `src/pcart.h`, `src/chr.s`, `cfg/`, `tools/` | From the pocketcart-game-maker template, unchanged |
| `test/gates.json`, `test/out/` | The scripted test runs and the report of the run this release was built from |
| `IDEA.md`, `SPEC.md` | The design; `SPEC.md` also records the name check |
| `PROVENANCE.md`, `PLAYTEST.md` | Where every part comes from; the playtests |

## Sound

The template has no music, so this game has its own small engine, written for it in assembly: four channels (two pulse, triangle, noise, no samples), byte-code streams with loops and calls, instruments with volume, pitch and arpeggio envelopes, a music clock with a fractional frame step, and three effect slots with priorities that borrow a channel and hand it back. It was written rather than taken from an existing engine so that everything builds from text inside the container, stays small (about 1.8 KB of code), and carries no third-party licence. The songs (title, fight, boss and three jingles) and all sound effects were composed here as note data.

## Licence

GNU General Public License, version 3 only; see [LICENSE](LICENSE). The small font comes from font8x8 (public domain). Built ROMs include small parts of the cc65 runtime library (zlib licence). [PROVENANCE.md](PROVENANCE.md) lists every part.

Made with AI assistance: designed, drawn, composed and programmed by Claude (Anthropic), directed by lywedo.

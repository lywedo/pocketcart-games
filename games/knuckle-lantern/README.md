# Knuckle Lantern (灯笼擂台)

An original one-screen brawler. Bao, a steamed-bun cook, defends a night-market rooftop under paper lanterns against rival food-stall gangs: three rounds, two enemies at a time, a boss at the end. Punch, kick, launch them into the air and pound the deck with the Lantern Slam.

> 原创单屏格斗清版游戏。包子铺的小厨师阿包在灯笼高挂的夜市屋顶迎战对手摊档的打手：三回合，每次两名敌人，最后是大Boss。出拳、踢腿、把对手打上天，再用“灯笼重锤”震裂甲板。

The ROM is a standard 40,976-byte file in the NES format (mapper 0, 32 KB of program, 8 KB of tiles, no battery), so it plays in any emulator. On [PocketCart](https://game.lywedo.com/) it also uses PocketCart Link for rumble.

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

Frame time: the busiest frame measured across all test runs takes 26,231 of the 29,780 processor cycles in a frame, and no run has a late frame. The program uses 24.7 KB of its 32 KB.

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

Rumble: heavy hits and launches, the slam, every knockout, and longest when Bao goes down.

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
| `src/runtime.s`, `src/pcart.c`, `src/pcart.h`, `src/chr.s`, `cfg/`, `tools/` | From the pocketcart-game-maker template, unchanged |
| `test/gates.json`, `test/out/` | The scripted test runs and the report of the run this release was built from |
| `IDEA.md`, `SPEC.md` | The design; `SPEC.md` also records the name check |
| `PROVENANCE.md`, `PLAYTEST.md` | Where every part comes from; the playtests |

## Sound

The template has no music, so this game has its own small engine, written for it in assembly: four channels (two pulse, triangle, noise, no samples), byte-code streams with loops and calls, instruments with volume, pitch and arpeggio envelopes, a music clock with a fractional frame step, and three effect slots with priorities that borrow a channel and hand it back. It was written rather than taken from an existing engine so that everything builds from text inside the container, stays small (about 1.8 KB of code), and carries no third-party licence. The songs (title, fight, boss and three jingles) and all sound effects were composed here as note data.

## Licence

GNU General Public License, version 3 only; see [LICENSE](LICENSE). The small font comes from font8x8 (public domain). Built ROMs include small parts of the cc65 runtime library (zlib licence). [PROVENANCE.md](PROVENANCE.md) lists every part.

Made with AI assistance: designed, drawn, composed and programmed by Claude (Anthropic), directed by lywedo.

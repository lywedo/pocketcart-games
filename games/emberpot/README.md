# Emberpot (小炉守月)

You are a small fire-pot on wheels on a painted dish. The potter is asleep, and three moon jars must last until morning. Ants, moths, tin frogs and the Cat all want them. One ember bakes soft clay into porcelain, a second cracks it, a third smashes it, so your one gun is also your building tool.

> 陶工睡着了，三只月光罐得平安等到天亮。你就是那只小火炉，在三只彩绘大盘上守住它们。一粒火星把软泥烧成瓷，第二粒打裂，第三粒打碎：唯一的武器，也是你的砌墙工具。

Version 1.1: 18 stages on three dishes (blue-and-white, celadon, three-colour), eight kinds of enemy, four glazes, three visits from the Cat and an ending.

**Live 3D on PocketCart, new in 1.1.** The pot, four of the eight enemies, the Cat's paw and tail, and one large object on the title and on the cards around a stage are solids that turn while you play. A fifth enemy, the moth, becomes one when it is beaten. In every other emulator the game shows its flat pictures and plays the same.

**No person has played it yet.** Scripts have played every stage to the end. [PLAYTEST.md](PLAYTEST.md) has the form for the first play and the questions only a person can answer.

## Controls

| Button | Action |
|---|---|
| D-pad | Roll in four directions |
| B | Fire an ember; hold to keep firing |
| A | Facing wet clay: scoop it up. Facing open floor: set a clay wall, or the jar you carry. Facing a cracked wall: mend it. Facing a jar: lift it onto the lid |
| Start | Start and pause |
| Select | On the title: enter a potter's mark to reach a later stage |

## How it plays

- **Jars.** A thief takes a jar off its stand and runs for the rim of the dish. Beat the thief and it drops the jar; roll over the jar and it hops home. An ember wakes a stolen jar, and its light slows the thief. The stage is lost when the last jar goes over the edge, or when the pot breaks and has no mend left.
- **Walls.** Enemies chew through wet clay. Baked porcelain holds longer and sends enemy seeds back. You carry at most five lumps of clay to build and mend with.
- **Glazes.** Some stages have a glaze pot. Bake it with three embers, then roll over it: ox-red fires faster, oil-black hits harder, ice-crack slows every enemy, moon-white brings back a lost jar.
- **The Cat** waits at the end of every dish.

[SPEC.md](SPEC.md) has the whole design and [IDEA.md](IDEA.md) the idea behind it.

**A borrowed habit, said openly.** Raiders who come in from the edges and drag off the goods you guard while you chase them are an old arcade mechanic, theft defence. What is new here is in [SPEC.md](SPEC.md), section 11: jars you can carry and wake, and walls you bake, mend and break.

## Where it runs

The ROM is a file in the NES format (mapper 4, MMC3: 64 KB of program, 256 KB of tiles, 8 KB of work RAM, no battery), so it plays in any NES emulator that supports mapper 4. It has 477,990 bytes: the game's own 327,696, and behind them the shapes of the solids, which other emulators ignore. Every scripted run was also played in Mesen. On [PocketCart](https://game.lywedo.com/) the game also draws its solids, vibrates the phone, lights the space around the screen and offers five cheats.

## Build and test

The tools run in the container of [pocketcart-game-maker](https://github.com/lywedo/pocketcart-game-maker), with its folder beside the games repo. From that folder:

```sh
./pcart node ../pocketcart-games/games/emberpot/tools/build.mjs     # build/emberpot.nes
./pcart node tools/pcart-check.mjs ../pocketcart-games/games/emberpot
```

The first command also packs the solids of `art/stacks.mjs` and puts them behind the ROM. The second command plays every run of `test/gates.json` on PocketCart's emulator and needs the network, and a PocketCart that can draw solids. After a change to the pictures or the stages, run these before the build:

```sh
./pcart node ../pocketcart-games/games/emberpot/art/make-bg.mjs     # background sheets
./pcart node ../pocketcart-games/games/emberpot/art/make-spr.mjs    # sprite sheets
./pcart node ../pocketcart-games/games/emberpot/art/make-levels.mjs # stages
```

`tools/make-art.mjs` belongs to the template and would write the template's own pictures into this folder. Do not run it here.

## Where things are

| Path | What |
|---|---|
| `src/tune.h`, `src/tune.c` | Every number of the rules |
| `src/pot.c`, `foes.c`, `wave.c`, `cat.c` | The pot, the enemies, the waves, the Cat |
| `src/play.c`, `cards.c`, `hud.c`, `scene.c` | The course of a stage, the cards, the status line, streams and vents |
| `src/field.s`, `path.s`, `move.s`, `shots.s`, `draw.s`, `load.s`, `scene_step.s` | The engine: walls, ways, movement, embers, drawing, loading |
| `src/live*.s` | The solids of PocketCart: which way they look, how they move, where they stand |
| `src/sound.s`, `songs.s` | The sound player and the music |
| `src/core.h`, `scene.h`, `sound.h`, `gfx_spr.h`, `game.h` | What the modules promise each other; SPEC.md section 12.2 explains every name |
| `src/runtime.s`, `far.s`, `pcart.*`, `chr.s`, `cfg/`, `tools/` | The game maker's `nes-mmc3` template |
| `levels/*.txt` | The 18 stages as text |
| `art/` | Scripts that draw the art and pack the stages |
| `art/stacks.mjs`, `art/live/` | The solids: their colours and places, and their shapes |
| `test/` | The scripted runs and the scripted players |
| `notes/` | Each builder's notes |

## Licence

GNU General Public License, version 3 only; see [LICENSE](LICENSE). Built ROMs include small parts of the cc65 runtime library (zlib licence). [PROVENANCE.md](PROVENANCE.md) says where every file comes from.

Made with AI assistance.

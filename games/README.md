# Games

One folder per game, named in lower-case letters, digits and dashes. A folder is created with `node tools/new-game.mjs <name>` from [pocketcart-game-maker](https://github.com/lywedo/pocketcart-game-maker) and holds everything needed to rebuild and re-test the game.

| Path | What |
|---|---|
| `README.md` | What the game is, the controls, how to build it, which extras need PocketCart |
| `IDEA.md`, `SPEC.md` | The idea that was picked and the approved spec, including the name check |
| `PROVENANCE.md` | Who and what made every file, and the signed originality checklist |
| `PLAYTEST.md` | The playtests by people, done or still open |
| `LICENSE` | GPL-3.0-only |
| `cfg/`, `src/`, `assets/`, `tools/` | The full source; `tools/build.mjs` builds the ROM |
| `test/gates.json` | The scripted runs the game must pass on PocketCart |
| `test/out/` | The report and screenshots from the run that cleared the release |
| `game.json` | The package: text in English and Chinese, controls, cheats, capabilities and haptic patterns |
| `assets/cover.png` | The cover, 960 by 512 |
| `release/` | Once the game is released: `<name>.nes` (a clean build of the same commit gives the same bytes), `cover.png` and up to four screenshots |

Build output (`build/`) is not kept here. A game is released when its entry is in [../games.json](../games.json); PocketCart lists exactly those games.

## Released

| Game | What it is |
|---|---|
| [Knuckle Lantern (灯笼擂台)](knuckle-lantern/) | A brawler on Lantern Festival night: four stages walked to the right, three rivals and a boss, skills that fire by themselves, and a story about a stolen lantern |

## Finished, waiting for a first play by a person

These pass all their scripted tests, but they are not released and PocketCart does not list them.

| Game | What it is |
|---|---|
| [Emberpot (小炉守月)](emberpot/) | A small stove on wheels guards three moon jars on painted dishes: 18 stages, walls you bake with the same embers you fight with, and a very curious cat |
| [Tansy Runs Wild (籽弹花开)](tansy-runs-wild/) | Run, jump and shoot seeds to the right through three stages and three machines. A shot that misses takes root and grows into a leaf to climb or a bud that throws you high |

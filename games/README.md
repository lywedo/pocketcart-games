# Games

One folder per game, named in lower-case letters, digits and dashes. A folder is created with `node tools/new-game.mjs <name>` from [pocketcart-game-maker](https://github.com/lywedo/pocketcart-game-maker) and holds everything needed to rebuild and re-test the game.

| Path | What |
|---|---|
| `README.md` | What the game is, the controls, how to build it, which extras need PocketCart |
| `IDEA.md`, `SPEC.md` | The idea that was picked and the approved spec, including the name check |
| `PROVENANCE.md` | Who and what made every file, and the signed originality checklist |
| `PLAYTEST.md` | The playtest notes that cleared the game for release |
| `LICENSE` | GPL-3.0-only |
| `Makefile`, `cfg/`, `src/`, `assets/`, `tools/` | The full source and build |
| `test/gates.json` | The scripted runs the game must pass on PocketCart |
| `test/out/` | The report and screenshots from the run that cleared the release |

Built files (`build/`) are not kept here; a released ROM is rebuilt from its commit and offered on PocketCart.

No games have been released yet.

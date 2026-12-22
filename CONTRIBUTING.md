# Contributing

[game.lywedo.com](https://game.lywedo.com/) reads this repo's main branch live. A merged pull request is a release: within minutes every player can see it. That is why the rules below are strict.

## A new game, or a new version of one

Make it with [pocketcart-game-maker](https://github.com/lywedo/pocketcart-game-maker) and follow its workflow to the end. Your pull request must contain:

- The game's whole folder under `games/<name>/`: source, assets, `README.md`, `IDEA.md`, `SPEC.md`, `PROVENANCE.md`, `PLAYTEST.md` and `LICENSE`.
- The game's package: `game.json` (title, tagline, description and controls in English and Chinese, at least one cheat, the capabilities it uses, its haptic patterns) and `assets/cover.png` (960 by 512). The game maker's [PACKAGE.md](https://github.com/lywedo/pocketcart-game-maker/blob/main/docs/PACKAGE.md) has every rule. A package is data only: text, numbers and PNG pictures.
- `test/out/report.json` and its screenshots from a full `pcart-check` pass on the exact ROM you are releasing. Every cheat in `game.json` needs a run that proves it.
- `release/` (the ROM, the cover and the screenshots) and the game's entry in `games.json`, all written by `release-game`. Do not edit any of them by hand.
- A clean `verify-games` run: paste its output in the pull request.

The game must be original work under GPL-3.0-only, apart from public domain or CC0 material named in `PROVENANCE.md`. No characters, art, music, levels, names or text from any existing game, and no console maker's names or logos. The game maker's [ORIGINALITY.md](https://github.com/lywedo/pocketcart-game-maker/blob/main/docs/ORIGINALITY.md) has the full rules.

Keep `tools/` and `cfg/` as the template made them unless the game needs a change there, and say why in the pull request. Those files run on the reviewer's machine during the build, so every change to them is read line by line.

## Fixes to an existing game

Fix the source, then release again with `release-game` so the ROM, its entry and its report all match the new commit. A pull request that changes a released game's source without a new release fails review, because the released ROM would no longer come from the source.

## What happens to your pull request

The maintainer checks it out, reads any change to `tools/` and `cfg/`, runs `verify-games` (which rebuilds every game, compares the bytes and checks the package), runs `pcart-check` again, reads `game.json`, looks at the cover, plays the game and reads its provenance. A game that is not fun yet, or is too close to another work, is sent back with notes.

## Licence

By opening a pull request you agree that your contribution is published under the [GNU General Public License, version 3 only](LICENSE), and you confirm that you have the right to publish everything in it.

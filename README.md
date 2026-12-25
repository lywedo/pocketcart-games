# PocketCart Games

Original NES games made for [PocketCart](https://game.lywedo.com/), published with their full source.

Each game is a small, complete thing: one idea you can enjoy in about three minutes. They are built with [pocketcart-game-maker](https://github.com/lywedo/pocketcart-game-maker), a skill for AI coding agents, and every game here was tested on PocketCart before it was released. Each game's `PLAYTEST.md` says whether a person has played it yet.

## Playing

Every game listed in [games.json](games.json) is playable on [game.lywedo.com](https://game.lywedo.com/). The site reads this repo's main branch live, so a game shows up there a few minutes after its release is merged, and each one links back to its folder here.

Each game is a package, not only a ROM: beside the `.nes` file it has a cover, a description and a controls list in English and Chinese, cheats you can switch on from the game's page, and the vibration patterns it plays. It also says who made it and how its cartridge looks: colour, material and circuit board. PocketCart shows all of that, with each author's name on the game's page.

Every game is also an ordinary `.nes` file that runs on other NES emulators. Some extras need PocketCart: the games carry PocketCart Link, a small port that only PocketCart answers, used to make a phone vibrate when a hit lands or to light up the space around the screen. Each game's README says which extras it has. Nothing you need in order to play depends on it.

## Building a game yourself

A game needs only Node.js 22 or newer and cc65 2.19 to build. The easiest way to get exactly the versions the games were released with is the container in [pocketcart-game-maker](https://github.com/lywedo/pocketcart-game-maker), which needs only Docker. Clone that repo beside this one, then from this folder:

```sh
../pocketcart-game-maker/pcart node games/<name>/tools/build.mjs    # writes games/<name>/build/<name>.nes
```

A release is repeatable: the same commit gives the same ROM bytes. Each released game keeps its ROM in `games/<name>/release/`, and its `test/out/report.json` records the sha256 of the ROM that was tested; the game maker's `verify-games` tool checks that all three agree.

## What is in a game's folder

See [games/README.md](games/README.md).

## Contributing

Pull requests are welcome; see [CONTRIBUTING.md](CONTRIBUTING.md). Your game carries your own name, linked to your GitHub page if you like, and the cartridge look you give it. Because the site reads main directly, merging a pull request publishes it.

## Licence

Everything in this repo is under the [GNU General Public License, version 3 only](LICENSE), unless a game's `PROVENANCE.md` names a public domain or CC0 asset. You may play, study, change and share the games; if you share a changed game, you share its source under the same licence.

If you publish a changed version, please give it a different name so players can tell it from the original.

The games are made with AI assistance. Each game's `PROVENANCE.md` says who and what made every file.

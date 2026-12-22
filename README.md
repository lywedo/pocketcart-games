# PocketCart Games

Original NES games made for [PocketCart](https://game.lywedo.com/), published with their full source.

Each game is a small, complete thing: one idea you can enjoy in about three minutes. They are built with [pocketcart-game-maker](https://github.com/lywedo/pocketcart-game-maker), a skill for AI coding agents, and every game here was tested on PocketCart and played by a person before it was released.

## Playing

Released games are offered on [game.lywedo.com](https://game.lywedo.com/).

Every game is also an ordinary `.nes` file that runs on other NES emulators. Some extras need PocketCart: the games carry PocketCart Link, a small port that only PocketCart answers, used for things like device rumble. Each game's README says which extras it has. Nothing you need in order to play depends on it.

## Building a game yourself

You need cc65 2.19, GNU make and Python 3. The `nix develop` shell in pocketcart-game-maker provides exactly the versions these games were released with.

```sh
make -C games/<name>      # writes games/<name>/build/<name>.nes
```

A release is repeatable: the same commit gives the same ROM bytes, and each game's `test/out/report.json` records the sha256 of the ROM that was tested.

## What is in a game's folder

See [games/README.md](games/README.md).

## Licence

Everything in this repo is under the [GNU General Public License, version 3 only](LICENSE), unless a game's `PROVENANCE.md` names a public domain or CC0 asset. You may play, study, change and share the games; if you share a changed game, you share its source under the same licence.

If you publish a changed version, please give it a different name so players can tell it from the original.

The games are made with AI assistance. Each game's `PROVENANCE.md` says who and what made every file.

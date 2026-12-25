# Tansy Runs Wild (籽弹花开)

An original run, jump and shoot game in which your misses grow into the way up. Baron Baize has mown the hills flat. Tansy carries seed from hill to hill, with one bag left, a brass popper and very poor aim. A seed that hits an enemy takes it apart. A seed that misses takes root: an earth wall grows a leaf to stand on, soft ground grows a bud that throws her high, a bare bed bursts into flowers. At the end of each stage waits a machine that is much easier to reach with a plant.

> 原创横版跑跳射击游戏。平绒男爵把山头全剃成了草坪。送种子的艾菊只剩一袋种子、一把铜嘴弹籽枪，枪法还很差。打中了，敌人散架；打偏了，种子就生根：土墙上长出能踩的叶子，松土里冒出能把人弹上天的花苞，空花坛开满花。每一关的尽头都有一台大机器，借植物才好对付。

Version 1.1: three stages with a machine at the end of each, ten kinds of enemy, four seeds, 112 flower beds to plant and an ending.

**Live 3D on PocketCart, new in 1.1.** Tansy, all ten enemies and the three bosses are solids that turn while you play; [Live 3D](#live-3d) says what turns and when. In every other emulator the game shows its flat pictures, and it plays the same everywhere.

**No person has played it yet.** Scripts have played it from the title to the ending, and nobody has listened to the sound. [PLAYTEST.md](PLAYTEST.md) has the form for the first play.

The ROM is a file in the NES format (mapper 4, MMC3: 128 KB of program, 256 KB of tiles, 8 KB of work RAM, no battery). It has 669,850 bytes: the game's own 393,232, and behind them the shapes of the solids, which other emulators ignore. On [PocketCart](https://game.lywedo.com/) it also vibrates the phone, lights the space around the screen and offers five cheats; see [PocketCart extras](#pocketcart-extras).

## Controls

| Button | What it does |
|---|---|
| Left, Right | Run |
| A | Jump; hold it for a higher jump |
| B | Shoot seeds; hold it to keep shooting |
| Up + B | Shoot up; with Left or Right, diagonally |
| Down + B in the air | Shoot down: soft ground grows a spring bud |
| Down | Duck |
| Down + A | Drop through a leaf or a washing line |
| Select | Swap between millet and the tin she carries |
| Start | Start; pause; skip the whole story |
| A or B on a story card | Turn the page |
| Select held for a second in the pause | Back to the title |

## How to play

- **Climb with leaves.** Shoot a wall of dark, dug earth and a leaf grows at the height of the shot. Hop onto it, shoot again, climb on. Pale stone is hard: nothing grows there.
- **Fly with buds.** On soft ground, hop and shoot down. Whoever lands on the bud is thrown much higher than a jump. In stage 1, stand still on soft ground for a few seconds and the strip at the top shows the buttons.
- **One press, one plant.** Only the first seed of a press takes root. Holding B is for fighting.
- **Plants do not last.** They wilt after 8 seconds, those of a gourd after 15, and droop before they do. A new seed on a plant gives it its full time again. Four can live at once.
- **Plant the beds.** Each bare flower bed that opens gives points, and more for each in a row without a miss. Every tenth bed planted without being hit gives a heart berry.
- **Four hearts, three tries.** A fall costs one heart and puts her back on firm ground. With no hearts left she loses a try and goes back to the last gate. After the last try, CONTINUE is free: the same stage from its start, with a score of 0. One more try comes at 15,000 points and at every 30,000 after that.

| Seed | How it flies | In a tin | What it grows |
|---|---|---|---|
| Millet 小米 | Straight | Never runs out | A leaf or a bud |
| Mustard 芥菜籽 | Three in a fan | 30 | Up to three leaves in one shot |
| Gourd 葫芦籽 | A lob that bursts, 4 damage | 12 | A leaf twice as wide, and a bud that throws higher |
| Dandelion 蒲公英 | Tufts that drift toward enemies | 24 | No plant, but every bed it passes blooms |

## The story

Three cards before the first stage, two after the last machine. A page left alone turns by itself after 8 seconds, and Start leaves the story at once. The first three cards come once: a new game after GAME OVER goes straight to the stage. The game's own text is in English; the Chinese is given here.

| When | In the game | 中文 |
|---|---|---|
| Start on the title | Every spring Tansy carries seed from hill to hill. It is a family job. | 每年春天，艾菊都背着种子翻过一座座山。这是家里传下来的活儿。 |
| | This spring the hills are gone. Baron Baize has mown them. He likes things flat. | 今年春天，山头都不见了。平绒男爵把它们全剃了，他就喜欢平平整整。 |
| | Tansy has one bag left, a brass popper, and very poor aim. It will do. | 艾菊只剩一袋种子、一把铜嘴弹籽枪，还有很差的枪法。够用了。 |
| Ending | Baize: There is a daisy on my lawn. There are nine thousand daisies. | 男爵：“我的草坪上有一朵雏菊。不对，有九千朵。” |
| | He kept one small square. The rest ran wild. The end | 他给自己留了一小块方草坪。别的地方，花都开疯了。剧终 |

## The stages

| Stage | Place | Beds | At its end |
|---|---|---|---|
| 1 | The Terraces 梯田: stepped fields in the early morning, stone banks, thatched barns, a wind pump | 40 | Old Flatfoot 老平脚, a field roller |
| 2 | Washday Ridge 晾衣岭: wind, washing lines and kites | 48 | The Bellows Kite 风箱风筝 |
| 3 | The Great Lawn 大草坪: baize, where nothing grows but in cracks | 24 | Baron Baize 平绒男爵 |

The final result counts the beds out of all 112.

Stage 1 is 176 blocks long, with two checkpoints and a boss gate; passing a checkpoint fills one heart. Plants are needed at four places: a leaf up the first wall, a bud up the stone bank after the first checkpoint, leaves up the high bank after the second, and leaves again up the wall of the sunk ground before the gate. On the way stands the Quilt Barn, with eight bare beds in a ring on its wall. Shoot them all and see.

| Enemy of stage 1 | What it does | What it does with a plant |
|---|---|---|
| Snips 剪剪, walking shears | Walks toward Tansy | Stops to cut it: the moment to hit it |
| Nibs 啃啃, a caterpillar | Crawls along the ground and up walls | Eats it, then sleeps |
| Rolly 压压, a stone wheel | Rolls down steps; shots from the front do nothing | Flattens it |
| Whirr 旋旋, a flying strimmer | Flies level and dips toward her | Cuts it, and hangs still for a moment |
| Magpie 喜鹊 | Dives and takes seeds from her tin; hit it and it drops what it carries | Perches on the highest leaf first |

**Old Flatfoot** cannot be hurt from the ground. Its drums hurt, its deck is safe. Duck in a ditch while it rolls over; pressed between it and the edge, she loses a heart and is thrown over it. When it rests, grow a bud, let the bud throw you onto the deck and shoot the seat until it throws you off. Three rides win.

Measured with scripted players in an emulator, on the clock of the results screen, machine included:

| Player of stage 1 | Time | Beds |
|---|---|---|
| Fights what comes and goes on | 0:58 | 9 |
| Holds Right and B and taps A | never gets past the first wall | |

How long a person takes is not known yet.

**Washday Ridge** is 208 blocks long, with two checkpoints and a boss gate. The wind blows in gusts, and the washing on the lines shows each one before it pushes. A gust carries seeds, hats and kites, and Tansy too while she is in the air. Washing lines sag under her, kites are moving steps, and a hanging sheet or quilt hides her from Straw Tom. Past the middle of the stage the wind turns against her for a stretch; over the last quarter it is at her back again.

| New enemy of stage 2 | What it does | What it does with a plant |
|---|---|---|
| Straw Tom 草人, a scarecrow | Throws his hat, which comes back to him | A leaf in the way of the hat catches it, and he stands helpless; a hat on its way home shears the leaf |
| Huff 呼呼, a leather bellows | Opens, then blows Tansy and her seeds back | A leaf between them stops the wind, and wilts faster |

**The Bellows Kite** swoops across, blows, and drops pegs that cut plants. What breaks is its winch, on a mound of soft earth in the middle, and that is open only while the rope hangs slack. Grow leaves up the mound, duck under the top one while the kite swoops, then shoot level into the winch. It can also be beaten with jumps alone, in about twice the time. A scripted player beats stage 2 and the Kite in 1:40.

**The Great Lawn** is 160 blocks long, with one checkpoint and a boss gate. Baize is hard, so Tansy has to have it torn open. A statue of the Baron falls to the side she stands on. A Rolly cracks the baize where it hits a wall. What is torn stays soft, and there buds and leaves grow.

| New enemy of stage 3 | What it does | What it does with a plant |
|---|---|---|
| Clip 绿犬, a hound cut out of a hedge | Sits like a bush until she is near, then comes in bounds | Is one itself: a bud grows where it falls, even on baize |
| Edger 月刀, a half-moon blade | Runs along floors, walls and ledges, always clockwise | Bites it and is stuck for a moment |
| Drencher 淋淋, a watering can | Stands on high places and pours | Its water gives a plant its full time again |

**Baron Baize** comes twice. First he rides a mowing carriage: duck in a drain while it passes, then grow leaves on its dirty back, climb up and shoot him until he shakes her off. When the carriage has fallen apart he walks with a mallet and knocks her seeds down. Where they land the lawn cracks. Grow a bud in a crack and let him step on it: while he lies there he cannot guard. A scripted player beats stage 3 and the Baron in 1:43, with all 24 beds. Another plays the whole game in one go, without a cheat or a lost try, in 4:20.

## PocketCart extras

- **Vibration** when a seed hits or breaks something, when Tansy is hurt or thrown by a bud, for every leaf and pickup, for five beds in a row, when the lawn cracks, when a boss appears, throws her off or breaks, when a try is lost, and at the results and the ending.
- **Light around the screen**: a colour for each stage, a flash at a checkpoint, a warning when a boss appears or only one heart is left, a glow for a new tin, a shake when something heavy hits the ground or a boss breaks, a burst for the whole quilt, a full bloom and the ending.
- **Five cheats**, listed in `game.json`: Evergreen 四季常青, Deep roots 根深叶茂, Full tins 满罐种子, Pick a stage 任选关卡 and One pop 一籽到底. With Pick a stage, Left and Right on the title choose the stage, Up and Down the gate, up to the boss.

### Live 3D

The solids only show what the game has already worked out. Speeds, hit boxes and timing are the same with and without them.

| What | When you see it turn |
|---|---|
| Tansy on the title | She stands half as high as a barn, looks to both sides, waves and turns once round |
| Tansy in play | When she turns on her heel, somersaults in a jump, lands, is thrown by a bud, is hurt, cheers, or stands still for a while. While she runs, ducks or shoots she is her flat picture |
| The ten enemies and the kite she rides | When they turn round; Rolly and Edger also as they roll. A beaten enemy flies off, turns over and crumbles |
| Old Flatfoot | The machine turns a little where it goes, its clock runs, and it gets cracks and dents. The seat turns too, and pieces fly when it breaks |
| The Bellows Kite | It looks at Tansy from wherever it is, and turns over when it falls. Its legs come off |
| Baron Baize | He turns to face her and tumbles when he is thrown. The knives in front of the carriage come round it, and its wheels, canopy and crown fly off. The carriage itself stays flat |

In any other emulator the game plays the same without these extras.

## Build and test

Run these from the [pocketcart-game-maker](https://github.com/lywedo/pocketcart-game-maker) folder, with the games repo beside it. `<game>` is `../pocketcart-games/games/tansy-runs-wild`.

```sh
./pcart node <game>/data/make-data.mjs          # data/*.txt, src/tune.h, engine.h, sound.h -> src/gen_data.*, *.inc
./pcart node <game>/art/make-bg.mjs             # background sheets, src/gen_bg.*
./pcart node <game>/art/make-spr.mjs            # sprite sheets, src/gen_spr.*
./pcart node <game>/tools/build.mjs             # build/tansy-runs-wild.nes
./pcart node <game>/data/reach.mjs terraces     # can the stage be passed, and where plants are needed
./pcart node <game>/test/play.mjs --all --mesen # every script of test/plays, in the Mesen emulator
./pcart node <game>/test/play.mjs --record-all  # the same on PocketCart; writes test/gates.json
./pcart node tools/pcart-check.mjs <game>       # plays gates.json again on PocketCart and checks it
```

The build also packs the solids of `art/stacks.mjs` and puts them behind the ROM. To see a solid from all sides, run `tools/stack-preview.mjs`. The `turns-` runs of `gates.json` need a PocketCart that can draw solids.

The build does not run the three generators. After a change to their inputs, run them first; `make-data.mjs --check` says when its own files are out of date. Do not run `tools/make-art.mjs`: it draws the template's own art into this game.

The scripts in `test/plays` look at the game and wait: for the start of play, for an enemy, for the ground. `gates.json` is a recording of them and holds buttons for a number of frames, so record it again after every change of the game.

## Where things are

| Path | What |
|---|---|
| [SPEC.md](SPEC.md), [IDEA.md](IDEA.md) | The design, and its short version |
| `src/engine.h` | The contract between the modules |
| `src/story.c` | Title, story, results, ending |
| `src/special1.c`, `flatfoot.c`; `foes2.c`, `special2.c`, `kite.c`; `turf.s`, `statue.s`, `special3.c`, `thebaron.s` | What only stage 1, 2 or 3 has |
| `src/solids.s` | The live solids: which one is shown, at what angle, and where its sprites go |
| `art/stacks.mjs`, `art/solid-*.mjs` | The shapes of the solids |
| `src/tune.h`, `data/*.txt` | Numbers and stages to tune |
| `src/gen_*`, `src/*.inc` | Generated; never edited by hand |
| `src/runtime.s`, `far.s`, `pcart.*`, `chr.s`, `tools/` | The template's |
| `art/` | The scripts that draw the sheets in `assets/chr/` and the cover; the five test sheets `bg-g-*` come from `data/scene-grey.mjs` |
| `test/plays/`, `test/gates.json` | Scripted players, and their recording |
| `notes/` | One page for each builder: done, in progress, next |

## Licence

GNU General Public License, version 3 only; see [LICENSE](LICENSE). [PROVENANCE.md](PROVENANCE.md) lists where every part comes from. Made with AI assistance.

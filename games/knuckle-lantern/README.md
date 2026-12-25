# Knuckle Lantern (灯笼擂台)

An original brawler with a story. On Lantern Festival night Boss Wok's crew steals the paper lantern that has hung over Bao's bun stall for three generations, and Bao, a steamed-bun cook, chases it to the right through four stages of a night market: Market Street, the Rooftops, Temple Bridge and the Golden Wok. Two enemies at a time, a rival at the end of each stage, the boss at the last. Punch, kick, launch them into the air, spin through them with the Lantern Whirl, swing a rolling pin or a frying pan, and pound the floor with the Lantern Slam. Keep the hits coming and skills go off by themselves: the Lantern Burst, the Steam Blast, the Lantern Festival.

> 原创剧情格斗清版游戏。元宵灯会之夜，大厨“铁锅”的手下偷走了阿包包子铺挂了三代的纸灯笼。小厨师阿包一路向右追过夜市四关：夜市、屋顶、庙会桥、金锅酒楼。每次两名敌人，每关最后有一名对手拦路，最后一关是大 Boss。出拳、踢腿、把对手打上天，跳起来用“灯笼旋风”连踢，捡起擀面杖和平底锅抡过去，再用“灯笼重锤”震地。连击不断，大招自己放：8 下“灯笼爆”，16 下“蒸笼爆”，24 下“灯会”。

The ROM is a file in the NES format (mapper 4, MMC3: 64 KB of program, 256 KB of tiles, 8 KB of work RAM, no battery), so it plays in any emulator. Behind the 327,696 bytes of the cartridge it carries 127 KB of solid shapes, which only [PocketCart](https://game.lywedo.com/) reads. There things turn in [live 3D](#live-solids-on-pocketcart), the phone vibrates with every hit, and there are five cheats; see [Package](#package).

Version 3.2.0. New: on PocketCart the lanterns, the landmark of every stage, the weapons, the crates, the shockwave of the slam, the lantern bombs, the posts of the walks and an object on every story card are real solids, drawn from any side while the game runs. Everywhere else the game looks and plays as 3.1.0 did. The fights, the enemies, the weapons, the [chain skills](#chain-skills), the cheats and [the story](#the-story) are those of 3.0.0.

## Controls

| Button | What it does |
|---|---|
| D-pad | Walk; up and down move nearer and farther |
| Left or right twice | Run |
| B | Punch: jab, cross, then a rising uppercut that launches |
| A | Kick: snap kick, then a spinning heel kick |
| A and B together | Jump |
| A in the air | Flying kick (knocks down) |
| B in the air | Lantern Whirl: a spin of four kicks; the last one sends them flying |
| Run, then B | Rush punch (launches) |
| Run, then A | Sliding tackle (trips) |
| Hold B, release | With empty hands, the Lantern Slam: a shockwave along the floor that launches everyone near |
| Walk over a weapon | Pick it up, if Bao's hands are empty |
| B with a weapon | Swing it: the rolling pin hits twice, the frying pan once and launches |
| Hold B with a weapon | Bao swings, then winds up; let go to throw it |
| Hits in a row | Nothing to press: skills fire by themselves at 8, 16 and 24 hits |
| `GO` arrow | Walk right: to the next fight, and after `STAGE CLEAR!` off the right edge to the next stage |
| A or B on a story card | The first press shows the whole page, the next turns it |
| A or B on the title | Punch the lantern: it spins and swings. It does nothing else |
| Start | Start; skip the story; pause; after a fall, try the stage again |

Every fight has two crates. They break into splinters: one holds a steamed bun that gives back health, the other a weapon. When Bao is knocked out, Start begins the stage he fell in again, from its first fight, with full health and no story cards; B goes back to the title.

## The story

Twelve cards: a picture, and a few lines typed out below it. A page left alone turns by itself after 8 seconds, and Start leaves the story at any moment. The game's own text is in English; the Chinese is given here and on the game's page.

| When | In the game | 中文 |
|---|---|---|
| Start on the title | Lantern Festival night. One paper lantern has hung over Bao's bun stall for three generations. | 元宵灯会之夜。阿包的包子铺上头，一盏纸灯笼已经挂了三代人。 |
| | Boss Wok wants every stall under his Golden Wok sign. Tonight his crew ran off with the lantern. | 大厨铁锅想让整条街的摊子都挂上他的“金锅”招牌。今晚，他的手下抢了灯笼就跑。 |
| | No lantern, no stall. That is the rule of the street. Bao rolls up his sleeves. | 没了灯笼，就没了铺子，这是街上的规矩。阿包卷起了袖子。 |
| Stage 1, Market Street | Chili: Fresh off the grill! | 第一关 夜市。小辣椒：“刚出炉的，趁热！” |
| Chili beaten | Chili: Ow, ow! The lantern? Mochi took it up over the roofs! | 小辣椒：“哎哟哎哟！灯笼？麻薯带着它上屋顶了！” |
| Stage 2, the Rooftops | Mochi: Catch me if you can, bun boy! | 第二关 屋顶。麻薯：“追得上我再说，包子小子！” |
| Mochi beaten | Mochi: Fine, fine! Noodle has it, down at the temple bridge. | 麻薯：“好啦好啦！在面条手里，庙会桥那边。” |
| Stage 3, Temple Bridge | Noodle: Nobody crosses my bridge. | 第三关 庙会桥。面条：“谁也别想过我的桥。” |
| Noodle beaten | Noodle: Too late. Wok is hanging it over his own gate. | 面条：“晚了。铁锅正把它往自家大门上挂呢。” |
| Stage 4, the Golden Wok | Wok: One street. One sign. One wok. | 第四关 金锅酒楼。铁锅：“一条街，一块招牌，一口锅。” |
| Wok beaten | Wok: ...Your buns were always better than mine anyway. | 铁锅：“……反正你的包子一直比我的好吃。” |
| | The lantern is back over Bao's stall. Tonight the buns are on the house, even for Wok's crew. THE END | 灯笼回到了阿包的铺子上。今晚包子请客，铁锅的手下也有份。剧终 |

## The stages

Each stage is two fights with a walk between them. When the first fight is won, crates left on the floor break, a chime plays and `GO` blinks at the right: walking right past the middle of the screen slides the whole scene by in depth, running is faster, stopping stops it. On the way a tall post passes close in front, a different one in each stage. After 256 pixels of floor the second fight starts, and its last enemy is the stage's rival. After `STAGE CLEAR!` a lantern with the stage's own picture turns under the words, then the arrow returns and Bao walks off the right edge to the next story card.

| Stage | Place | What is there | First fight | Second fight |
|---|---|---|---|---|
| 1 | Market Street 夜市 | Bao's own bun stall with its steamers and the empty lantern hook, a stepped alley, a cook pulling noodles, a turning lantern on a shut stall, a plate shop with a pile that wobbles; above them roofs with a tea house, washing, a cat, and the 包市, 茶 and fish signs; wet blue paving with lamplight and puddles on it; the backs of spectators' heads and stacks of steamers in front | Skewer, Skewer | Skewer, Skewer, then **Chili** |
| 2 | The Rooftops 屋顶 | A skyline with a pagoda, the moon and a rooster vane that swings in the wind, neon TEA and DUMPLING boards, neighbours at the railing between turning lanterns; indigo slabs with lit skylights; a parapet with cats, pigeons and plant pots in front | Tofu, Skewer, Tofu | Skewer, Tofu, then **Mochi** |
| 3 | Temple Bridge 庙会 | Sky lanterns over the hills; on the far bank a drum tower, a tea stall, a big turning lantern, a dragon dance, the 庙会 board and the temple gate; a canal with a lit boat, a floating umbrella that turns, and lotus lamps; a stone deck with a red runner; the near railing with its lantern posts in front | Skewer, Tofu, Skewer | Tofu, Skewer, then **Noodle** |
| 4 | The Golden Wok 金锅 | The great sign with its chasing bulbs, the crew watching from a balcony, kitchens with a cook tossing a flaming wok, a gong that swings, a turning lantern, jade lions, and the gate where the stolen lantern hangs glowing; jade slabs and a carpet; rope posts and a brazier in front | Tofu, Skewer | **Wok**, with Skewer, Tofu and Tofu coming one at a time |

| Rival | Health | Habit |
|---|---|---|
| Chili 小辣椒 | 84 | Rushes in and favours the running punch |
| Mochi 麻薯 | 80 | Whirls a lot, hops back after a strike, and steps out of Bao's whirl |
| Noodle 面条 | 96 | Always arrives with a rolling pin, goes for weapons, and pulls out a new pin after a taunt |
| Wok 铁锅 | 180 | The boss: shrugs off light hits after two in a row, takes half damage from skills |

Skewer (58) and Tofu (46) are the rank and file. Enemies get quicker from fight to fight:

| Fight | Wait before a blow, frames | Between turns, frames | Goes for a weapon | Steps out of a whirl |
|---|---|---|---|---|
| 1-1 | 24 | 70 | 16% | never |
| 1-2 | 22 | 60 | 20% | never |
| 2-1 | 19 | 44 | 31% | 20% |
| 2-2 | 18 | 36 | 40% | 25% |
| 3-1 | 16 | 28 | 45% | 31% |
| 3-2 | 14 | 22 | 50% | 35% |
| 4-1 | 14 | 22 | 55% | 39% |
| 4-2 | 12 | 18 | 60% | 45% |

Bao has 96 health, filled up at the start of every stage; he gets 32 back at the start of a stage's second fight and 24 from a bun.

Measured with scripted players on 3.0.0, whose fights this version keeps, on the clock the results screen shows, story skipped:

| Player | Whole game | Falls |
|---|---|---|
| The recorded `win` run (every move) | 3:23: stage 1 in 0:37, stage 2 in 0:53, stage 3 in 1:00, stage 4 in 0:54 | 0 |
| Every move, other seeds | 3:23 to 4:44 | 0, and 1 in stage 4 in the longest |
| Punch and kick only | 3:10 and 3:20 | 0 |
| Beginner: jab, kick, jump kick | 3:09, 3:11, 3:29 | 0 |
| Does nothing | knocked out in stage 1 after 1:10 | |

In the recorded run Bao takes 146 damage (12, 63, 37, 34 by stage) and the best chain is 24. Its skills by stage: stage 1 two Bursts and two Blasts, stage 2 two Bursts, stage 3 two Bursts and a Blast, stage 4 three Bursts; no Festival. Other full runs see 2 to 5 Bursts, 0 to 3 Blasts and 0 or 1 Festival a stage. In the logs a skill sometimes finished the last weakened enemy, and never emptied a fight by itself. The scripted beginner now wins without falling, so the game is on the easy side.

## Chain skills

Every enemy one of Bao's blows strikes adds one to the chain: punches, kicks, the slam, each hit of the whirl, weapons swung or thrown, and a crate or a body he sent flying into someone. A blow that strikes two enemies adds two. From two hits the HUD shows the count in tall digits, the next skill and how many hits it takes (`>8 BURST`, `>16 STEAM`, `>24 FEST`), and a bar that drains as the chain runs out of time.

The chain ends when Bao takes a hit that hurts him, when 128 frames (about 2 seconds) pass without a hit, when a fight starts or is won, and after a Lantern Festival.

| Hits | Skill | What happens | Damage | Bao cannot be hurt for |
|---|---|---|---|---|
| 8 | Lantern Burst 灯笼爆 | A flash on Bao, then a ring of flame runs out from him; enemies within 72 pixels to either side are knocked back and down. Speed-line backdrop | 8 | about 40 frames |
| 16 | Steam Blast 蒸笼爆 | The scene behind turns to steam and every enemy on screen is launched high and drops what he holds | 14 | about 60 frames |
| 24 | Lantern Festival 灯会 | The sky fills with lanterns and fireworks, and lantern bombs rain on the floor in four volleys, 24 frames apart; the last one launches everyone | 7 a volley, 28 in all | the whole skill and 10 frames after, about 2 seconds |

- A skill starts the frame after the hit that reaches its count, whatever Bao is doing, and he keeps full control while it plays. Its name goes up on the banner for 50 frames.
- Wok takes half damage from all three and is knocked down only by the Festival's last volley.
- What a skill does adds nothing to the chain, so one skill cannot feed the next; the Burst and the Blast give the chain its full time back. Each skill fires once per chain.
- A skill can land the knockout. When the last enemy of a fight falls, a skill under way stops.
- Enemies have no chain and gain nothing.
- Each hit plays a tick over the hit sound, and its pitch climbs with the count.
- Every stage has its own steam and festival pictures, in its own colours.

## How the scenes are drawn

Every scene is one flat background layer, as on any game for this console. The depth comes from changing the picture part-way down the screen, eight times a frame, with the cartridge's scanline counter.

- **Bands that slide.** The screen is cut into nine bands: the HUD, three bands of scenery, and five strips of floor. A camera follows the fight by up to 24 pixels each way, and each band scrolls by its own share of that: the far band barely moves, the nearest strip of floor almost all the way.
- **A set of tiles for each band.** A band can bring its own 128 tiles, so nearly every 8 by 8 cell of scenery is its own drawing: the street and the bridge use three sets above the floor, the rooftop and the gate two, and the floor has one more. The street's stalls run across two sets that move as one, so its wall is one tall picture and not two ribbons. Each set has up to 8 frames, swapped by switching tile banks and not by redrawing: steam rises, lanterns sway, a cook pulls noodles, the dragon dances, bulbs chase round the sign.
- **A foreground.** The floor's last strip, which nobody can stand on, holds things in front of the fight: spectators' heads, a parapet with cats, a railing with lantern posts, rope posts and a brazier. It moves fastest, which gives the scene most of its depth.
- **The walk.** During a walk to the right every band slides by its own amount, from 14 pixels for the far sky to 95 for the nearest scenery, while the floor moves 256. Each floor strip is one piece of paving that repeats exactly as often as the strip slides, so at the end the game can put the floor back where it began and nobody sees it.
- **Colour cycles.** Two a scene, one on the street, costing no tiles: lanterns glow, neon flickers, water glints, the wok fires pulse on the slabs.
- **Fighters stay planted.** Every sprite is shifted by the share of the band its feet are in, so nobody slides against the floor. Crates are background tiles and move with their strip.
- **In the air.** Up to two wisps of steam (street, rooftop) or embers (bridge, gate) drift across when there is sprite room; none start during a chain.
- **The rush.** On a knockout, a slam or the last hit of a whirl, everything above the floor swaps to speed lines for a few frames.
- **Story cards** are full screens cut into up to three strips with a tile set each. A rival's card and his beaten card share their tiles: both hold both faces, one of them hidden in black. A colour cycle makes the lantern glow.
- **The title** scrolls the rooftop's layers past at different speeds behind a logo that stays still, and hangs the big lantern in front of them.

A scene is two packed screens (a picture 512 pixels wide), its tile banks and one block of 714 bytes: bands, palettes, cycles, the banks and frame counts of its backdrops. The blocks and screens live in data banks; the game copies the current scene's block into the cartridge's work RAM when a stage loads.

A split costs 79 processor cycles and spoils one scanline, the one just above the band it starts. The art keeps that line one flat colour everywhere, so nothing tears; it is also why the bands are divided by flat lines right across the screen. In the street's wall that line is a thin black one, between a head and its coat, so it is hard to notice. Fighters are not drawn smaller when they stand further back: there is no tile room for a second size of every frame.

### Things that turn

The console can neither turn nor scale a picture. In an ordinary emulator everything that turns is worked out beforehand, on the computer that builds the game: each object is described in code as a solid shape, drawn from every side it will show, and saved as small tiles. The game then only picks the right view for each frame, so what you see is a real shape turning, not a squeezed drawing.

| What | Views | Drawn as | What it does |
|---|---|---|---|
| The title's lantern, red paper with a fist printed on both sides | 24 | Sprites, 64 pixels wide and 96 tall with its tassel | Turns and swings on its cord; A or B gives it a punch |
| The post of each walk: a street lamp, a neon 串 sign, a stone lantern, an iron torch with a gas flame | 4 of a head, and 3 of them mirrored | Sprites | Slides past faster than anything else, leans with the camera, and shows its right side, its front, then its left |
| The lantern under `STAGE CLEAR!`: a chili, Mochi's face, a bowl of noodles, and at the last gate the stolen one | 12 | Sprites, behind everything else | Turns and swings until the arrow comes; the stolen one stays through `YOU WIN!` |
| Pan and pin, thrown or dropped | 8 | Sprites, no more than they needed before | Spin flat through the air |
| Lanterns, vane, umbrella, gong, plates in the scenery | 4 | Background tiles | Turn, swing or wobble; they cost no time and no sprites |

A line of the screen can show only 8 sprites. So the posts come only on a walk, when Bao is alone on the street, and the lantern under `STAGE CLEAR!` takes only what the fighters leave over. In a fight all the turning things but the weapons are part of the background.

### Live solids on PocketCart

PocketCart's cartridge has one more part: a chip that draws a solid shape as tiles, from any side, at any lean and size, while the game runs. The game asks whether the chip is there. If it is, these are live; if not, the pictures above are used. The fights never ask a solid anything, so they are the same with and without it.

| Where | What is live | What it does |
|---|---|---|
| Title | The great lantern with a gold fist on both sides, its caps, ring and tassel; three paper sky lanterns | Turns and swings, slower when a fist faces you. A or B: a fist flies in and crumbles, the lantern spins and leans. The sky lanterns rise over the crowd |
| Market Street | The bun over the market sign, the lamp over the poster, a carousel lantern with a shadow play on its paper | Turn, and swing when the ground shakes |
| The Rooftops | The rooster on its vane | Swings in the wind |
| Temple Bridge | The dragon's head, the umbrella in the canal | The dragon looks about and snaps its jaw; the umbrella turns |
| The Golden Wok | The gilt wok on the sign with its fire, two jade lions, the stolen lantern | The fire licks, the lions look and open their mouths, the lantern turns in the gate |
| Every fight | Pan and pin: in a hand, in the air, on the floor. Crates in the air. The shockwave of the Lantern Slam. The bombs of the Lantern Festival | Follow the hand, tumble on two axes, slide to a stop. A crate turns as it falls, rolls when it flies, and crumbles where it breaks |
| Every walk | The heads of the posts | Turn past you in steps of three degrees |
| `STAGE CLEAR!` | The four lanterns, now in six colours | Turn and swing |
| Story cards | A lit wok over Boss Wok's shoulder, a lucky cat on Bao's shelf; a chili skewer, a mochi rabbit, a bowl of noodles and a tossing wok beside the four rivals; the first three again, knocked over, on the cards of the beaten; a big bun on Wok's counter; sky lanterns over the stall on the first and the last card | Turn, look about, toss, or rock where they lie |

A line of the screen still holds only 8 sprites, and a live weapon is wider than a flat one. So while a line beside it is full, a weapon stands straight or lies level and is no wider than the flat one, and nobody loses a sprite to it. As soon as there is room it swings and tumbles again.

The fighters are drawings on purpose: their poses say more than a turning figure of that size could. So are the bun, the splinters, the bursts, the crates that stand on the floor, and the big round lanterns, the gong and the plates in the scenery, which read as well or better flat.

## Hit feel

Every connecting blow freezes both fighters for a few frames (hitstop), flashes the victim, shakes the screen by the strength of the hit, throws out an impact star or spark, pops up the damage, and counts the combo on the screen. Launched enemies fly, bounce off the floor and the screen edges, and can be juggled. Presses are buffered, so mashing always comes out as a clean combo.

| What | Value |
|---|---|
| Hitstop, in frames | light 4, heavy 7, launch 9, knockdown 7, KO 14, last KO of a fight 22 |
| Screen shake, in pixels | light 1, heavy and launch 2, crate 2, slam 4, last KO 3 |
| Knockback, in 1/16 pixel per frame | light 16, heavy 40; launch 24 forward and 56 up; gravity 4 |
| Heavy hits | a two-stage impact burst for 8 frames plus three sparks thrown outwards; launchers and knockouts also flash the backdrop for 1 frame |
| Lantern Slam | 12 damage to everyone within 88 pixels across and 18 in depth, launched at 72 up; a 2-frame backdrop flash, and pairs of bursts racing outwards along the floor to about 90 pixels |
| Walls | standing fighters stay between x 24 and 232, flying ones between 32 and 224; a body that hits a wall bounces back at half speed |
| Juggling | up to 3 hits in the air |
| Lantern Whirl | up to 28 frames of spin with extra hang time for the first 16; hits on frames 3, 10, 17 and 24 within 28 pixels each side: 3, 3, 3, then 8 with a fling and the rush backdrop for 8 frames; 12 frames of recovery on landing; it breaks crates |
| Rolling pin | two swings, 7 then 9 damage, reach 46 pixels; thrown 12 and a knockdown; breaks after 5 hits |
| Frying pan | one swing after 10 frames of wind-up, 14 damage and a launch, reach 44 pixels; thrown 16, launches and bounces on towards the other enemy; breaks after 3 hits |
| Weapons | a rolling pin lies on the floor at the start of fights 1-1, 3-1 and 4-1, a frying pan in 2-1 and 4-1; one of a fight's two crates drops a pan, or a pin in 2-1 and 3-2; a heavy hit, a launch or a knockdown makes the holder drop what he has |
| Rush backdrop | 8 frames on the whirl's last hit, 10 on a slam, 14 on a knockout, 24 on the last knockout of a fight |
| Input | 8-frame buffer; A and B within 2 frames jump; a double tap within 14 frames runs; hold B 14 frames to charge, 30 for a full charge; armed, 14 frames of holding winds up the throw |
| Enemies | two at a time; only one attacks at a time, and the one waiting keeps 16 pixels of depth away |
| Enemies and weapons | an unarmed enemy within 80 pixels of a free weapon may fetch it; its swing is announced by 14 frames of flashing: 10 damage with the pin, 14 and a knockdown with the pan. Wok never takes one |

Known limits: enemies start each game from the same random seed, so the same button presses always give the same fight; three colours per fighter, and all fighters share one body, so a rival is a head, three colours and a habit; a thrown pan loses half of its disc for a few frames when its line is full; the posts are thin sticks with a solid head, not round poles; when three fighters line up in depth the sprite budget drops a limb, a weapon, half of the whirl's ring or some of the Burst's flames for a frame rather than flicker; a rolling pin lying on the floor is small; in a crowd of three a live pan or pin hangs straight for much of the fight instead of following the hand; the live wave of a slam loses its tongues of flame, or an end of its ring, where a line is full; the banner and the story are in English only (Chinese appears only as hand-drawn signs); the banner blanks the middle of the top band while it shows; on the busiest frames the scene's own animation and some HUD updates wait up to three frames.

## PocketCart Link

Away from PocketCart the game plays the same and simply skips these.

| Code | When |
|---|---|
| `$01` | The title is on screen |
| `$02` | A game starts (Start on the title, play again, try again) |
| `$03` | "YOU WIN!" |
| `$04` | "TRY AGAIN?" |
| `$10` | An enemy is knocked out |
| `$11` | "STAGE CLEAR!" |

For vibration the game sends haptic cues (Link version 2), listed in the next section. It no longer sends the plain rumble of version 1.0, so a host that speaks only Link version 1 gets the events and no vibration. The title shows the line "RUMBLE WITH POCKETCART LINK" only when the host takes cues.

## Package

[`game.json`](game.json) holds what PocketCart shows on the game's page: the text in English and Chinese, the controls, the cheats and the vibration patterns.

### Cheats

Switch them on from the game's page or the pause menu. In any other emulator the codes work as ordinary RAM cheats.

| Cheat | Code | What it does |
|---|---|---|
| Iron Bao | `03F8:01` | Bao's health never drops. He still flinches and gets knocked about, but cannot be knocked out; the damage number that pops up is 0 |
| One Hit and Goodnight | `03F9:01` | Any hit from Bao knocks an enemy out, Wok included. Crates and flying enemies that hit someone count too |
| Straight to Wok | `03FA:01` | A new game skips the intro, shows the stage 4 card and starts at the Golden Wok. Checked only when a new game starts |
| Pan for Life | `03FB:01` | Bao always holds a frying pan that never breaks; thrown or dropped, it comes straight back. The Lantern Slam needs empty hands, so it is out while this is on |
| Endless Combo | `03FC:01` | The chain never runs out of time and never ends when Bao is hit. It still starts again after a Lantern Festival and when a fight starts or is won |

All but Straight to Wok can be switched on or off in the middle of a fight. With all five off, nothing in the game changes.

### Haptic cues

| Code | Cue | When | Pattern in ms (vibrate, pause, vibrate...) |
|---|---|---|---|
| `$01` | Light hit | Bao's jab, cross or snap kick lands | 12 |
| `$02` | Heavy hit | Bao's uppercut, spinning kick, flying kick, rush punch or slide lands | 32 |
| `$03` | Slam | The Lantern Slam hits the floor | 20, 25, 55 |
| `$04` | Knockout | An enemy is knocked out | 45, 35, 110 |
| `$05` | Boss | Wok walks in | 40, 60, 40, 60, 180 |
| `$06` | Pickup | Bao eats the bun | 10, 30, 10 |
| `$07` | Hurt | Bao takes a hit | 45 |
| `$08` | Win | "STAGE CLEAR!", and again at "YOU WIN!" | 30, 40, 30, 40, 160 |
| `$10` | Bao is down | Bao is knocked out; this game's own cue | 70, 40, 70, 40, 300 |
| `$11` | Whirl | One of the first three hits of the Lantern Whirl lands; the last one is a heavy hit | 18, 20, 18 |
| `$12` | Pan | Bao's frying pan lands, swung or thrown | 60, 30, 90 |
| `$13` | Lantern Burst | The 8-hit skill goes off | 25, 20, 60 |
| `$14` | Steam Blast | The 16-hit skill goes off | 30, 25, 30, 25, 90 |
| `$15` | Lantern Festival | The 24-hit skill goes off; its later volleys send the heavy cue | 40, 30, 40, 30, 40, 30, 200 |

One frame sends one cue, the strongest that fits, in the order Festival, Blast, Burst, knockout, slam, heavy, pan, whirl, light: a slam that knocks someone out sends only the knockout. An enemy hit by a crate or by another enemy sends nothing unless it is knocked out.

You feel them only on PocketCart, on a phone whose browser can vibrate, with "Game vibration" switched on. iPhones and iPads cannot do it. The game plays the same without.

## Tests and limits

Measured on this version, on a local PocketCart with the chip for solids. The cycle counts come from PocketCart's own core, run frame by frame with the chip.

| What | Value |
|---|---|
| Gates on PocketCart | 565 of 565 |
| Runs in Mesen, with Link and chip absent | 31 of 31 |
| Busiest frame in the test runs | 28,411 of the 29,780 processor cycles in a frame, in a fight of the run `story-cards`; no late frames. A walk with its post takes 27,347 at most, `STAGE CLEAR!` with its lantern 25,763, the title with its lantern 21,226. The game's own limit is 28,500 |
| Sprites on one line | never more than 8 |
| Program | full: 5 bytes free in the 32 KB of code, 6 in its fixed part. The four data banks of 8 KB have 122, 456, 1,256 and 954 bytes free: packed screens, music and the story's words, scene blocks and card records, and the code and tables that run from work RAM |
| Tiles | 255 KB of the 256 KB used: 44 KB each for the street, the rooftop and the gate, 40 for the bridge, 32 for the story cards, 28 for the title, logo, fonts and speed lines, 23 for sprites (fighters and rivals 7, the title's lantern 8, the posts 4, the lanterns of `STAGE CLEAR!` 4) |
| Solids | 38, in 127 KB behind the tiles |
| Variables | 190 bytes free below the C stack, 24 in zero page, 723 of the 8,192 in work RAM |

| Run | Frames | Gates | Events | Haptic cues, code × count | Cheats |
|---|---|---|---|---|---|
| `boot` | 60 | 11 | `01` | none | |
| `title` | 300 | 12 | `01` | none | |
| `intro` | 5,700 | 20 | `01 02 04 01 02` | 7 × 11, 16 × 1 | |
| `stage-1` | 2,720 | 30 | `01 02 10 10 10 10 10 11` | 1 × 37, 2 × 12, 4 × 5, 6 × 3, 7 × 1, 8 × 1, 18 × 1, 19 × 3, 20 × 1, 21 × 1 | |
| `stage-2` | 5,670 | 25 | `01 02 10 10 10 10 10 11 10 10 10 10 10 10 11` | 1 × 77, 2 × 25, 4 × 11, 6 × 4, 7 × 5, 8 × 2, 18 × 1, 19 × 7, 20 × 3, 21 × 1 | |
| `stage-3` | 9,530 | 25 | `01 02 10 10 10 10 10 11 10 10 10 10 10 10 11 10 10 10 10 10 10 11` | 1 × 119, 2 × 32, 4 × 17, 6 × 11, 7 × 14, 8 × 3, 17 × 7, 18 × 5, 19 × 8, 20 × 3, 21 × 1 | |
| `stage-4` | 4,960 | 28 | `01 02 10 10 10 10 10 10 11 03 02` | 1 × 19, 2 × 5, 3 × 14, 4 × 6, 5 × 1, 6 × 9, 7 × 14, 8 × 2, 17 × 3, 18 × 4, 19 × 2 | Straight to Wok |
| `between` | 3,060 | 14 | `01 02 10 10 10 10 10 11` | 1 × 28, 2 × 5, 4 × 5, 6 × 4, 7 × 2, 8 × 1, 17 × 6, 18 × 3, 19 × 2, 20 × 2 | |
| `story-cards` | 6,118 | 20 | `01 02 10 10 10 10 10 11 10 10 10 10 10 10 11 10 10 10 10 10 10 11 10 10 10 10 10 10 11 03` | 4 × 23, 5 × 1, 6 × 8, 7 × 3, 8 × 5 | One Hit and Goodnight |
| `checkpoint` | 7,600 | 16 | `01 02 10 10 10 10 10 11 04 02 10 10 10` | 1 × 43, 2 × 7, 4 × 8, 6 × 8, 7 × 17, 8 × 1, 16 × 1, 17 × 6, 18 × 6, 19 × 2, 20 × 2 | |
| `win` | 14,404 | 35 | `01 02 10 10 10 10 10 11 10 10 10 10 10 10 11 10 10 10 10 10 10 11 10 10 10 10 10 10 11 03 02` | 1 × 112, 2 × 35, 3 × 13, 4 × 23, 5 × 1, 6 × 15, 7 × 25, 8 × 5, 17 × 19, 18 × 14, 19 × 9, 20 × 3 | |
| `moves` | 966 | 30 | `01 02` | 1 × 3, 2 × 5, 3 × 1, 7 × 2 | |
| `camera` | 481 | 12 | `01 02` | none | |
| `lose` | 4,640 | 17 | `01 02 04 02` | 7 × 11, 16 × 1 | |
| `combo-burst` | 480 | 16 | `01 02` | 1 × 7, 2 × 1, 19 × 1 | |
| `combo-steam` | 2,020 | 16 | `01 02 10 10 10 10` | 1 × 28, 2 × 6, 4 × 4, 6 × 3, 7 × 1, 18 × 1, 19 × 3, 20 × 1 | |
| `combo-festival` | 2,440 | 20 | `01 02 10 10 10 10` | 1 × 35, 2 × 12, 4 × 4, 6 × 3, 7 × 1, 18 × 1, 19 × 3, 20 × 1, 21 × 1 | |
| `combo-reset-hit` | 760 | 13 | `01 02` | 1 × 15, 2 × 2, 7 × 1, 19 × 1 | |
| `combo-reset-timeout` | 420 | 12 | `01 02` | 1 × 2, 2 × 1, 6 × 1 | |
| `cheat-endless-combo` | 768 | 15 | `01 02` | 1 × 2, 2 × 1, 7 × 1 | Endless Combo |
| `skills-every-stage` | 10,780 | 20 | `01 02 10 10 10 10 10 11 10 10 10 10 10 10 11 10 10 10 10 10 10 11 10 10 10 10` | 1 × 101, 2 × 39, 3 × 8, 4 × 21, 5 × 1, 6 × 14, 7 × 8, 8 × 3, 17 × 12, 18 × 6, 19 × 8, 20 × 8, 21 × 5 | Endless Combo |
| `pause` | 354 | 14 | `01 02` | none | |
| `soak` | 7,230 | 9 | `01 02 10 10` | 1 × 13, 2 × 9, 3 × 1, 4 × 2, 6 × 1, 7 × 3 | |
| `bun` | 356 | 12 | `01 02` | 6 × 1 | |
| `whirl` | 459 | 19 | `01 02` | 2 × 2, 7 × 1, 17 × 5 | |
| `weapon` | 957 | 25 | `01 02` | 1 × 1, 2 × 2, 6 × 2, 18 × 3 | |
| `enemy-weapons` | 760 | 15 | `01 02` | 7 × 3 | Iron Bao, Straight to Wok |
| `cheat-iron-bao` | 4,460 | 13 | `01 02` | 7 × 12 | Iron Bao |
| `cheat-one-punch` | 273 | 13 | `01 02 10` | 4 × 1 | One Hit and Goodnight |
| `cheat-boss-now` | 1,360 | 16 | `01 02 10 10 10 10 10 10 11 03` | 4 × 6, 5 × 1, 6 × 3, 7 × 3, 8 × 2 | Straight to Wok, One Hit and Goodnight |
| `cheat-pan-in-hand` | 769 | 17 | `01 02` | 7 × 1, 18 × 5 | Pan for Life |

The other 5 gates check the ROM file. Cue codes are decimal here, as in `game.json`; 16 is `$10`, 17 is `$11`, 18 is `$12`, 19 to 21 are `$13` to `$15`. Together the runs are 100,855 frames, about 28 minutes of game time.

What the runs show: `intro` the three intro pages and the stage 1 card, a fight lost by standing still, then the story skipped with Start; `stage-1` to `stage-4` each stage from its start to its clear with the arrow, the walk and the rival; `between` and `story-cards` the cards between stages, the ending and the results; `checkpoint` a fall in stage 2 and the stage begun again; `win` the whole game with no cheat; `skills-every-stage` the Blast and the Festival in stages 2 to 4. The events and cues a run expects were written down from a recorded run of 3.0.0. This version passes the same recordings with the same events, cues and results, which is how we know that the fights did not change; those gates do not prove by themselves that the counts are right. Eleven gates look at one small square of the screen over many frames and count different pictures. Six of them came with 3.1.0: the title's lantern, the lantern of stage 1's `STAGE CLEAR!` and the big lantern in the scenery of each stage. For 3.2.0 the counts for the title and for the lantern of Market Street went up, so that the flat pictures no longer pass, and five gates are new: the skewer on the card of stage 1, the rooster of stage 2, the dragon of stage 3, a lion of stage 4 and a pan that tumbles out of its crate.

No gate checks that the umbrella, the gong or the plates move, that the live pieces on the other cards, in a slam or in a festival are there, that a chain ends when it should, that Wok takes half damage from skills, that a skill never empties a fight, that the stolen lantern or any other piece of scenery is where the story needs it, that A or B punches the title's lantern, that a post passes on every walk, or how a card reads; those rest on the screenshots and the code. No run covers an enemy stepping out of a whirl and punishing the landing, or a fall in stages 1, 3 or 4. No person has played this version, and the game has not been run on a real console; a real cartridge would need an MMC3 board with work RAM.

## Build

From a checkout of [pocketcart-game-maker](https://github.com/lywedo/pocketcart-game-maker) beside this repo:

```sh
./pcart node ../pocketcart-games/games/knuckle-lantern/tools/build.mjs          # build/knuckle-lantern.nes
./pcart node tools/pcart-check.mjs ../pocketcart-games/games/knuckle-lantern     # the scripted test runs on PocketCart
```

Without the container you need Node.js 22 and cc65 2.19. The art is drawn as text in `art/`; [`art/README.md`](art/README.md) explains how a scene and a card are made. `node art/make-spr.mjs` redraws `assets/chr/spr-*.png`, `src/gfx_spr.*`, `src/gfx_title.*` and `src/gfx_props.s`; then `node art/make-bg.mjs` redraws `assets/chr/bg-*.png`, `src/gfx_bg.*` and `src/gfx_live_bg.inc` and checks every scene and card against the split rules; then `node art/make-live.mjs` writes the numbers of the live solids to `src/gfx_live.inc`. The build itself turns the solids of `art/stacks.mjs` into the data behind the cartridge. `node art/make-cover.mjs` redraws the cover. All give the same bytes every time.

## Files

| Path | What |
|---|---|
| `src/main.c` | Screens and flow: title, stage cards, pause, stage clear, results, try again |
| `src/stage.c` | The four stages: who comes in which fight, the rivals' habits, crates, the `GO` arrow and the walk |
| `src/story.c`, `src/story.h` | The story cards and their words |
| `src/fight.c`, `src/fight.h`, `src/game.h`, `src/hit.s` | Fighters, moves, hits, enemy behaviour, HUD |
| `src/whirl.c`, `src/weapon.c`, `src/wdraw.s` | The Lantern Whirl; weapons and how they are drawn |
| `src/chain.c`, `src/hud.s` | The chain, its three skills and its place on the HUD; fast text and bars for the HUD and the banner |
| `src/scene.s`, `src/scene.h` | A scene's camera, bands, tile frames, palette cycles, shake, the walk, and the rush, steam and festival backdrops |
| `src/render.s`, `src/hot.s` | Sprite drawing with a budget of 8 sprites per line, physics, effects |
| `src/title.s`, `src/props.s` | The title's lantern; the posts of the walks and the lanterns under `STAGE CLEAR!` |
| `src/live.s`, `src/live.h`, `src/live.inc`, `src/live_fight.s`, `src/live_props.s`, `src/live_cards.s` | The live solids: the title and the scenery of the stages; what a fight sets up when it starts; weapons, crates, the shockwave and the bombs; the story cards and the lanterns under `STAGE CLEAR!` |
| `src/sound.s`, `src/music.s`, `src/sound.h` | The sound engine, songs and sound effects |
| `src/gfx_bg.*`, `src/gfx_spr.*`, `src/gfx_title.*`, `src/gfx_props.s`, `src/gfx_live.inc`, `src/gfx_live_bg.inc`, `assets/chr/` | Graphics tables and tile sheets, written by `art/make-bg.mjs`, `art/make-spr.mjs` and `art/make-live.mjs`; `src/gfx.h` includes them for the C code |
| `art/scene-*.mjs`, `art/street-4.mjs`, `art/cards.mjs` | The four scenes, the street's stalls and roofs, and the twelve story cards |
| `art/title-lantern.mjs`, `art/posts.mjs`, `art/keepsakes.mjs`, `art/weapons.mjs`, `art/stack-scenery.mjs` | The things that turn: the title's lantern, the posts, the lanterns under `STAGE CLEAR!`, pan and pin, and the objects in the scenery |
| `art/stacks.mjs`, `art/solids-*.mjs`, `art/solid-lib.mjs`, `art/live-places.mjs`, `art/bg-live.mjs`, `art/bg-title-live.mjs` | The live solids: the list the build reads, the 38 shapes, the tools they share, where their tiles go, and the room for them in the scenes and on the title |
| `game.json`, `assets/cover.png` | The package: text in English and Chinese, controls, cheats, vibration patterns; the cover, drawn by `art/make-cover.mjs` |
| `src/runtime.s`, `src/far.s`, `src/stack.s`, `src/stack.h`, `src/pcart.c`, `src/pcart.h`, `src/chr.s`, `cfg/`, `tools/` | From the pocketcart-game-maker `nes-mmc3` template, unchanged but for the game's name in `tools/build.mjs`. `stack.s` is not in this ROM: the game looks for the chip and draws with its own code; the build and the art scripts use the template's shape tools |
| `test/gates.json`, `test/out/` | The scripted test runs and the report of the run this release was built from |
| `IDEA.md`, `SPEC.md` | The design; `SPEC.md` also records the name check |
| `PROVENANCE.md`, `PLAYTEST.md` | Where every part comes from; the playtests |

## Sound

The template has no music, so this game has its own small engine, written for it in assembly: four channels (two pulse, triangle, noise, no samples), byte-code streams with loops and calls, instruments with volume, pitch and arpeggio envelopes, a music clock with a fractional frame step, and three effect slots with priorities that borrow a channel and hand it back. It was written rather than taken from an existing engine so that everything builds from text inside the container, stays small (about 1.8 KB of code), and carries no third-party licence. The songs (title, fight, boss and three jingles) and all sound effects were composed here as note data, which lives in a data bank; the build fails if the player that reads it ever links below `$A000`, where the bank is mapped. Version 3 adds one chime, for the `GO` arrow, and no new song: the four stages share the fight tune, Wok has the boss tune, and the title tune plays over the intro. The punch on the title's lantern uses a hit sound of the fights.

## Licence

GNU General Public License, version 3 only; see [LICENSE](LICENSE). The small font comes from font8x8 (public domain). Built ROMs include small parts of the cc65 runtime library (zlib licence). [PROVENANCE.md](PROVENANCE.md) lists every part.

Made with AI assistance: designed, drawn, composed and programmed by Claude (Anthropic), directed by lywedo.

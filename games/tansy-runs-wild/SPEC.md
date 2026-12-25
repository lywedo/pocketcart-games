# Tansy Runs Wild (籽弹花开): spec for 1.0

Id `tansy-runs-wild`. Template `nes-mmc3`. Written 2026-12-24, before any code; revised the same day after a critique and the lead's rulings. Numbers marked "start" are where tuning begins. Numbers marked "estimate" have not been measured. Numbers marked "model" come from a small paper model of the rules (8.8 fixed point, the same formulas as section 4.2), not from the game. The game is built now: section 15, "As built", records where they ended. Where it differs from the sections before it, section 15 is right. Section 16 has the live solids of version 1.1.

**1.0 is three finished stages:** the Terraces, Washday Ridge and the Great Lawn, with ten enemies, three bosses and the whole story. Two more stages are the roadmap (section 13). The data formats are ready for them.

## 1. The game in five lines

1. **Goal.** Baron Baize has mown the hills into flat lawn. Run, jump and shoot to the right through three stages and break the machine at the end of each.
2. **The idea.** A shot that misses takes root. In an earth wall it grows a leaf to stand on; in soft ground it grows a bud that throws you upward; in a bare flower bed it grows flowers.
3. **Win.** Beat the Baron at the end of stage 3. The lawn blooms, the ending plays, the results show.
4. **Lose.** Four hearts. Lose them all and you lose one of three tries and return to the last gate. With no tries left it is GAME OVER, with a free CONTINUE from the start of that stage.
5. **Length.** The three stages are 97 seconds of pure running (544 blocks at 1.5 pixels a frame); the first is 31 seconds. Everything else is climbing, fighting and bosses. Guess: 5 to 7 minutes for a practised run, 12 to 20 for a first full run with continues, about three minutes for stage 1 the first time. A script has since played it all in 4:20 on the game's clock (section 15). How long a person needs is still a guess, and no text for players gives a length.

## 2. Controls

| Input | Action |
|---|---|
| Left, Right | Run |
| A | Jump. Hold for a full jump, tap for a hop |
| B | Shoot. Hold to keep shooting |
| Up + B | Shoot straight up |
| Up + Left or Right + B | Shoot diagonally up |
| Down | Duck (on the ground) |
| Down + B in the air | Shoot straight down |
| Down + A | Drop through a leaf, a branch or a washing line |
| Select | Swap between millet and the tin you carry |
| Start | Start; pause |

There is no double-tap, no charge and no button combination that must be learned. B can be held for the whole game.

**What a new player finds in the first 20 seconds.** No text explains it; the ground does.

| Time | Place | What happens |
|---|---|---|
| 0 to 3 s | Flat ground, one bare bed in front of a bank at gun height | The player tries B. The bed bursts into flowers with a sound and 50 points |
| 3 to 7 s | One Snips walks in | Two hits break it. Shooting is safe and good |
| 7 to 10 s | A step two blocks high | A jump clears it, then the ground steps down again |
| 10 to 16 s | A soft earth wall **five blocks high**. One leaf already grows at its foot, waving | The player hops on the leaf. The jump from there is 9 pixels short. They shoot at the wall as at everything else, a second leaf grows at knee height, and from that one the jump clears the wall |
| 16 to 20 s | The top: three beds in a row, a tin of mustard seed | A reward, and the first special seed |

If the player stands still in front of a soft wall for 4 seconds, the wall shows a small bud mark at gun height, as a hint. It never appears again once the player has grown five leaves. Section 4.3 works this wall through frame by frame.

**The one move that needs showing** is shooting down in the air. Stage 1 teaches it in three steps before the boss needs it (section 4.6, beat 5), and one line on the title says it.

## 3. Screens and flow

`Title -> three story cards -> stage card -> stage -> boss gate -> boss -> stage results -> next stage card ... -> ending (two cards) -> final results -> title`

| Screen | Content |
|---|---|
| Title | The logo TANSY RUNS WILD and the characters 籽弹花开, printed on cloth over a valley that scrolls slowly in three layers. Flowers open along it. PRESS START blinks. Two control lines: `B SHOOT  A JUMP` and `DOWN+B IN AIR GROWS A SPRING`. `BUZZ AND GLOW ON POCKETCART` when Link is present. Title song |
| Story cards | A picture and up to four lines of text. A or B turns the page, Start skips all. A page left alone turns after 8 seconds |
| Stage card | The stage's number, name and one picture, 120 frames. A or B skips it |
| Play | A one-line status strip at the top: hearts, seed and count, score, beds, tries. During a boss the score gives way to the boss's bar |
| Checkpoint | A gate of two willow poles. Passing it ties a ribbon on it, fills one heart and shows CHECKPOINT on the strip for 90 frames |
| Boss gate | A tall gate at the end of the stage. Walking into it fades the picture (about 0.7 seconds with the load, estimate) and opens the arena, a separate room one screen wide. The gate is a checkpoint: a try lost to the boss starts again at the boss |
| Pause | PAUSE on the strip, the picture darkens by one palette step, sound stops. Start resumes. Select held for 60 frames goes back to the title |
| Try lost | Tansy tumbles, the screen fades, play returns to the last gate. About 1.5 seconds from fall to control |
| Stage results | Beds planted, time, hearts left, the bonus counted up, and a stamp: PATCHY, GREEN or FULL BLOOM |
| Game over | GAME OVER with a seed on bare earth. A choice: CONTINUE (this stage from its start, 3 tries, score 0) or TITLE |
| Ending | Two cards, then final results: score, total time, beds of all stages, tries used. Start goes to the title |

**Story text** (small font, capitals, at most four lines of 28).

| Card | Text |
|---|---|
| Intro 1 | `EVERY SPRING TANSY CARRIES` / `SEED FROM HILL TO HILL.` / `IT IS A FAMILY JOB.` |
| Intro 2 | `THIS SPRING THE HILLS ARE` / `GONE. BARON BAIZE HAS MOWN` / `THEM. HE LIKES THINGS FLAT.` |
| Intro 3 | `TANSY HAS ONE BAG LEFT,` / `A BRASS POPPER, AND VERY` / `POOR AIM. IT WILL DO.` |
| Ending 1 | `BAIZE: THERE IS A DAISY` / `ON MY LAWN. THERE ARE` / `NINE THOUSAND DAISIES.` |
| Ending 2 | `HE KEPT ONE SMALL SQUARE.` / `THE REST RAN WILD.` / `THE END` |

The joke of the game is in intro 3: missing is the point.

## 4. Content

### 4.1 Units and the height of the world

A block is 16 by 16 pixels. The play area is 8 blocks high. Rows are r1 to r8; the top line of row `n` is `80 + 16n`: r1 starts at line 96, r6 at 176, r7 at 192, r8 at 208, and the area ends at line 223. Normal ground has its surface at the top of r7 (line 192). "Feet" is the line of the surface she stands on, so on normal ground her feet are 192 and her lowest pixel is on line 191. Speeds are pixels per frame at 60 frames a second.

**Above line 96.** Sprites may go there; the map does not.

| Rule | Value |
|---|---|
| A map read above line 96 | Air. (A stage header flag `roof` makes it solid instead; no 1.0 stage uses it) |
| A map read below line 223 | Air. Tansy has fallen when her feet pass line 240 |
| Highest surface anyone can stand on | The top of r2, line 112. The stage tool refuses a higher one |
| Highest wall | Its top is line 112. That is **five blocks from normal ground, or six from a floor sunk to r8** (line 208) |
| Soft ground that faces up | At r5 (line 160) or lower, so a bud never throws her out of the picture |
| Tansy's ceiling | Her feet never rise above line 52 (her drawn head at 28). If they would, her upward speed becomes 0. A gourd bud on r5 is the only thing that reaches it |
| Drawn over the hills | Sprites are in front of every band, so she jumps over the hill and cloud bands and stays whole. Nothing is ever drawn over the status strip |
| Shots | Gone above line 24, below line 223, and 8 pixels outside the left and right edge. Nothing grows above r1 |

### 4.2 Tansy, and one table of reach

| Number (start) | Value |
|---|---|
| Size | 16 by 24 drawn; hit box 10 by 20; ducking 10 by 12. Two foot points, 4 pixels each side of her centre |
| Run | Speeds up by 0.125 a frame to 1.5; stops in 8 frames |
| Jump | Starts at 5.125 up. Each frame: move, then add gravity. Gravity is 0.25 while she rises with A held, 0.5 otherwise. Fall at most 4.5 |
| Bud throw | Starts from the ground line at 6.75 up (7.5 from a gourd bud). **Gravity is 0.25 for the whole rise, whether A is held or not**, then 0.5 |
| Forgiveness | A jump still works 6 frames after leaving an edge, and a press 6 frames before landing is kept |
| Air control | The same as on the ground |
| Hearts | 4. A hit costs 1, throws her back 24 pixels, then 90 frames of blinking safety |
| Pit or water | Costs 1 heart and puts her back on the last firm ground she stood on. A leaf, a line and a kite are not firm ground. When that ground has left the picture, she comes back on firm ground inside it |
| Tries | 3 at the start and after CONTINUE; one more at 15,000 points and every 30,000 after |

**Reach (model).** Everything in the stages and in `reach.mjs` is built on this table. It is computed from the constants in `src/tune.h`; when one changes, `reach.mjs --table` prints it again.

| Move | Peak | Lands at the same level after | On a surface higher by |
|---|---|---|---|
| Hop (A for 2 frames) | 31 px | 23 frames, 35 px | 1 block: 30 px |
| Full jump | 55 px | 38 frames, 57 px | 1 block: 53 px; 2: 47; 3: 41; **4: never** |
| Bud | 94 px | 53 frames, 80 px | 3: 65 px; 4: 59; 5: 54; 6: never |
| Gourd bud | 116 px | 61 frames, 92 px | 5: 66 px; 6: 60 |
| Full jump, landing lower | | | 1 block down: 63 px; 2 down: 69 |

**What the stages may ask for.** A pit on the required path is at most **3 blocks (48 px)**. The best possible jump is about 66 px, about 75 with the edge grace, so 4 blocks is never asked. A jump up 3 blocks has at most 1 block of gap. A bud may be asked to lift her 5 blocks with at most 2 blocks across.

### 4.3 What a seed does when it lands

| It hits | It does |
|---|---|
| An enemy | Damage |
| A soft wall (earth, thatch, hedge) | A **leaf** grows in the open block in front of the wall, in the row the seed was in. It can be stood on, and jumped through from below |
| Soft ground, shot from above | A **spring bud**, 8 pixels high, in the block above the ground. Whoever lands on it is thrown up |
| A bare flower bed | The bed blooms: 50 points and one bed counted. A bed in bloom lets seeds pass |
| A plant already there | Its time starts again. No second plant |
| Hard things (stone, tin, brick, baize) | A puff and a tick |

**Which row a shot fills.** A seed starts at Tansy's centre line and moves from there, so standing with her nose on the wall works. The first drawing of it is one frame later, at the popper's mouth.

| Aim | The seed starts, above her feet | Step a frame | Row it fills |
|---|---|---|---|
| Standing, running | 12 px | 5 across | The row she stands in. The leaf's top is **16 px above her feet**, one hop up |
| Ducking | 6 px | 5 across | The same row. (Ducking is for hitting low things) |
| In the air, level | 12 px | 5 across | The row that holds the line "feet - 12" at that moment. Beside a wall a full jump passes four rows |
| Diagonal | 16 px | 3.5 across, 3.5 up | One row higher for every 16 px of distance to the wall |
| Up | 20 px | 5 up | Nothing. Leaves do not grow on ceilings |
| Down, in the air | 8 px | 5 down | A bud on the ground below |

**Rules of growth (start).**

- A plant takes 10 frames to open, in three drawn steps. It works from the first.
- **A leaf may grow in a block that Tansy overlaps.** It cannot trap or push her, because it is one-way: it holds her only if she is falling and her feet were on or above its top in the frame before. The same goes for a bud: it throws her only when she lands on it.
- It does not grow in a block that holds a wall, an enemy, a pickup or a bud. A seed that finds one of those makes a puff.
- A plant lives 480 frames (8 seconds). In its last 90 frames it shows by **shape**: it droops, holes appear, it shakes. The colour does not change, because its palette has none to spare.
- At most 4 plants at once. A fifth wilts the oldest, but never the one Tansy stands on.
- After a leaf has grown, the next new leaf needs 16 frames (`PLANT_GAP`). A volley of mustard counts as one.
- Only the first seed of a press can plant (`PLANT_RULE 1`). See "Holding B at a wall" below.
- A leaf also stops one enemy shot, and wilts.
- The basic seed never runs out, so no soft wall can trap a player.

**The first wall, frame by frame (model).** The floor is line 192, the wall's top is line 112, so 80 px. The ready leaf is in r6, top at line 176. Frames count from the moment Tansy starts to run, 35 px from the wall. Right is held throughout.

| Frame | What | Feet |
|---|---|---|
| 37 | A, held 14 frames | 192 |
| 67 | Lands on the ready leaf, her nose on the wall | 176 |
| - | If she only jumps from here, her feet reach line 121. The wall's top is 112. She lands on the leaf again, as often as she tries | 176 |
| 77 | B. The seed starts on line 164, inside r5, in the block she fills herself | 176 |
| 78 | The seed meets the wall. A leaf grows in r5, top at line 160. She is not pushed: her feet are below its top | 176 |
| 87 | A. She rises through the new leaf | 176 |
| 121 | She comes down onto it | 160 |
| 123 | A. Her feet reach line 105 | 160 |
| 149 | She stands on the wall | 112 |

This path is the first scripted test of the grey stage (run `first-20-seconds`), and the second line, jumping without the shot, is run `wall-needs-leaf`.

**Holding B at a wall.** In the model, holding B and tapping A climbs a bare five-block wall in under one second and a six-block wall in about two, with the 16-frame gap not yet counted. Climbing one soft wall is therefore not a puzzle, and is not meant to be: it is the game's basic step, like a jump. The choice of where to grow has to come from the place. So:

- At least a third of the walls in every stage are hard, with soft patches one or two blocks big. The map character says which.
- Enemies that cut, eat or flatten arrive during climbs, and only four plants live.
- A burst into a far wall cannot spoil the near stair: it lands in one block, and after the first leaf it only renews that one.
- **The grey stage tests it.** A script "masher" holds Right and B and taps A every 40 frames. If it passes stage 1 with two hearts or more left, or faster than 1.15 times the planned path, `PLANT_RULE` becomes 1: then only the first seed of each press plants, and held fire only fights and renews. That is one line in `tune.h`, and the masher is run again. As built: the masher passed with 0, so the rule is 1, and now it stops at the first wall.

### 4.4 Seeds

B always fires. Tansy always has millet, and carries at most one tin. A new tin replaces the old one, and the same tin adds to it, up to twice its count.

| Seed | Shot (start) | Count in a tin | What it grows |
|---|---|---|---|
| **Millet** (basic) | Straight, speed 5, damage 1, one shot every 10 frames, 3 on screen | Endless | Leaf or bud |
| **Mustard** | Three in a fan, speed 4.5, 1.25 up and down, damage 1 each, every 14 frames, 6 on screen | 30 | Up to three leaves at once at the right distance: a stair in one shot |
| **Gourd** | A lob: 2.5 forward, 3 up, gravity 0.2. Damage 4, bursts 24 pixels wide, every 24 frames, 2 on screen | 12 | A double-width gourd leaf that lives 900 frames, and a bud that throws higher |
| **Dandelion** | Three tufts that drift at 2 and turn toward the nearest enemy, through walls, damage 1, every 20 frames, 3 on screen | 24 | No leaf; every bed a tuft passes over blooms |

Millet has a slower rate than first planned (10 frames, not 8; 3 alive, not 4). It keeps one sprite line free (section 7.7). Enemy health below is already set for it.

Other pickups: a **heart berry** (1 heart; from every tenth bed planted without being hit, and from set places), a **full watering cup** (all hearts; one per stage, hidden high), a **try ribbon** (one more try; one in stages 2 and 3, behind a climb).

Pickups come from marked crates of tin (3 hits), from the Magpie, and from set places. Nothing drops at random. The same stage is the same every time, so it can be learned and tuned.

### 4.5 The Trim Crew: ten common enemies

All are garden tools and hired animals, broken into parts when beaten (six small pieces, then a sprig). Contact costs 1 heart unless noted; after contact a walker turns round. Every enemy has its own answer to a plant. That column is the heart of the game, not the movement column.

| # | Name | Look in one line | Behaviour | What it does with a leaf or a bud | HP | Speed | Attack | Score |
|---|---|---|---|---|---|---|---|---|
| 1 | **Snips** 剪剪 | Garden shears walking upright on their two blade tips; tall, thin, an X in the middle | Walks toward Tansy, turns at edges | Stops for 20 frames to cut a leaf it touches. That is the moment to hit it. A bud throws it, and the landing costs it 1 | 2 | 0.75 | Contact | 100 |
| 2 | **Nibs** 啃啃 | A very low, long caterpillar, three humps, 24 by 8 | Crawls along ground and up walls, ignores Tansy | Eats a plant in 60 frames, then sleeps full for 240: harmless | 1 | 0.5 | Contact | 50 |
| 3 | **Rolly** 压压 | A solid stone wheel 24 across, as tall as Tansy, with a worn mark that turns | Rolls downhill or toward Tansy, does not stop at edges. Front shots do nothing; hits from above or behind count | Flattens every plant. On baize its weight leaves a crack, and a crack is soft | 3 | 1.25 | Contact | 200 |
| 4 | **Whirr** 旋旋 | A strimmer hanging from its own spinning line: a wide flat blur over a small body | Flies level, dips toward Tansy every 90 frames, back up | Its line cuts leaves in its path, and each cut stalls it in the air for 30 frames | 2 | 1.0 | Contact | 150 |
| 5 | **Magpie** 喜鹊 | A real bird, all diagonal wings, no metal on it | Crosses the screen in a deep dive, takes 5 seeds out of her tin if it touches her. Hit it and it drops the tin it carries | If a leaf is on screen it perches on the highest one for 60 frames first. Grow a perch and you choose where to shoot it | 1 | 2.25 | Steals; no heart lost | 300 |
| 6 | **Straw Tom** 草人 | A scarecrow 16 by 32 with a hat half as wide again as he is | Stands on a pole and throws his hat, which comes back; harmless while the hat is out | The hat shears a leaf on its way back. A leaf grown while it flies out **catches** it: he stands helpless for 120 frames | 4 | 0 | Hat at 2.0, 96 pixels out and back | 250 |
| 7 | **Huff** 呼呼 | A leather bellows that opens and closes like an accordion | Opens (40 frames), then blows for 60: pushes Tansy and her shots back 0.75 a frame | A leaf between them stops the wind behind it, and wilts at four times the speed. A seed blown back still takes root where it lands | 3 | 0 | Wind, no damage by itself | 200 |
| 8 | **Drencher** 淋淋 | A round watering can on stubby feet, with a long spout to one side | Stands, tips, lobs three drops in an arc every 100 frames | Its water is good for plants: a drop on a leaf or bud gives it its full time back. Stand under your own leaf and let it work for you | 3 | 0.25 | Drops at 2.0, arc | 200 |
| 9 | **Edger** 月刀 | A half-moon blade, a crescent that turns | Runs along the surface of floors, walls and ledges, always clockwise | Cuts every plant it meets, and its blade sticks for 40 frames each time. A leaf in its path is bait | 2 | 1.0 | Contact | 200 |
| 10 | **Clip** 绿犬 | A topiary hound, a round-edged green bush with a dog's outline | Sits as a bush until Tansy is 64 pixels away, then bounds in arcs | It is a plant itself. Beaten, it takes root: a spring bud stands where it fell, even on baize | 3 | 1.75 | Contact | 300 |

At most **5 are awake at once** (start). They come from a list with fixed places, never from thin air.

**Which stage uses which, and in what colour.** New ones are in bold. One kind keeps one palette through the whole game. The second enemy palette, SP 2, is blue in stages 1 and 2 and green in stage 3, where only Clip uses it.

| Stage | Red enamel, SP 1 | SP 2 | Sandstone, straw and brass, SP 3 |
|---|---|---|---|
| 1 Terraces | **Snips** | Blue: **Nibs, Whirr, Magpie** | **Rolly** |
| 2 Washday Ridge | **Huff** | Blue: Nibs, Whirr, Magpie | **Straw Tom** |
| 3 Great Lawn | Snips, **Edger** | Green: **Clip** | Rolly, **Drencher** |

Stage 1 therefore shows three enemy colours, and red and blue meet in its second beat. The stage tool checks that the first 60 columns of stage 1 hold enemies of two palettes.

### 4.6 Stages

| # | Stage | Time of day and place | What only this stage does | Length | Beds | Boss |
|---|---|---|---|---|---|---|
| 1 | **The Terraces** 梯田 | Early morning. Stepped fields, stone banks, thatched barns, a wind pump | Teaches: wall leaf, bed, bud, tin. The Quilt Barn | 176 blocks | 40 | Old Flatfoot |
| 2 | **Washday Ridge** 晾衣岭 | Windy afternoon. A bare ridge with washing lines from pole to pole, sheets, shirts, kites | Wind. Gusts of 180 frames every 480 push everything in the air 0.5 a frame, shown first by the washing. Lines are platforms that sag; sheets hide Tansy from Straw Tom | 208 blocks | 48 | The Bellows Kite |
| 3 | **The Great Lawn** 大草坪 | Golden late afternoon. Perfect stripes, clipped hedges, brick walls, statues of the Baron | Nothing grows on baize. Cracks in it are soft, and Rolly and falling statues make new cracks. The stage starts empty and flat, and ends torn open and green | 160 blocks | 24 | Baron Baize |

**Stage beats.** Each line is a stretch of about 16 to 24 blocks. The builder draws the blocks; the beat says what the player should meet.

*Stage 1.* (1) The 20 seconds of section 2. (2) A red Snips below and a blue Whirr above: the first time to shoot diagonally. The wind pump turns behind them. (3) The first pit, **three blocks wide**, with beds on its far bank. (4) Rolly comes down three steps; stand on a leaf and let it pass. (5) Checkpoint. **The bud in three steps:** a bud that already grows throws her to a ledge with beds; the next patch of soft ground is bare and a small painted board shows an arrow pointing down and a seed, with a ledge above; then the same again without a board, with the watering cup on top. (6) **The Quilt Barn**, below. Nibs comes for the leaves she needs. (7) Whirrs over three small islands with pits of two and three blocks. (8) Checkpoint. The first Magpie, carrying gourds, with a soft bank beside it to grow a perch on. A long downhill run with twelve beds, for the joy of it. (9) The ground sinks to r8, and the last wall is **six blocks high**, climbed by leaves only. The boss gate is on top.

**The Quilt Barn** is the thing in stage 1 to stop and look at. A thatched barn, seven blocks wide and five high, has a giant flower painted on its wall in faded cloth colours. Eight of its nine middle squares are bare beds, in a ring around a small window. Each seed brings one petal back to colour. When the eighth opens, the whole flower glows through a palette cycle, a cat wakes in the window and stretches, the hens on the roof look up, and 500 points ring out. A player who runs past still sees a painted barn; a player who shoots makes the picture. The lowest three petals are at standing gun height, the next need a jump or a diagonal shot, the top ones a leaf on the barn's soft door post. It costs no sprites.

*Stage 2.* (1) Washing lines as steps, no wind. (2) The first gust, over solid ground. (3) Gaps to be crossed with the wind. (4) Straw Toms on two poles, with sheets to hide behind and a soft bank to catch a hat. Checkpoint. (5) Huff blowing against a climb: grow a leaf as a shield. (6) Kites as moving platforms. (7) A gust that comes the other way: dandelions given just before it. Checkpoint. (8) The highest line of the game, behind it one family's washing in order of size, with the longest row of beds. (9) Down the lee side, fast.

*Stage 3.* (1) Flat, empty, silent stripes; one crack. (2) Clips among real hedges. (3) A statue of the Baron falls and makes the only soft spot. (4) Rollys as tools: lead them to crack the ground. A Drencher waters what grows. Checkpoint. (5) A brick maze with Edgers: leaves as bait. (6) Drenchers on the statues' heads. (7) The long stair to the pavilion, planted from bottom to top.

**A row of water, wheels, vents and mirrors is not in 1.0.** The special things 1.0 needs, and who builds each, are in section 12.2.

### 4.7 Bosses

A boss has a warning (60 frames, the strip shows its name), parts that show damage, and a rest after every attack. Each one asks for the plant skill in a new way: be thrown onto it, climb beside it, climb **on** it. HP is in millet hits. An arena is a room 16 blocks wide with a floor at line 192.

| Boss | Look | HP |
|---|---|---|
| **Old Flatfoot** 老平脚 | A field roller, 64 wide and 64 high, two stone drums with faces worn into them, and an empty driver's seat in the middle of its deck | 18 |
| **The Bellows Kite** 风箱风筝 | A box kite of patched cloth with four bellows for legs, 32 by 40, tied to a winch | 24 |
| **Baron Baize** 平绒男爵 | A thin man in a flat green suit, on a mowing carriage 96 wide and 80 high hung with tassels; then without it | 20, then 12 |

**Old Flatfoot (start).** It rolls across at 1.0, rests 90 frames at the screen's edge, and rolls back. From half HP it rolls at 1.5 and rests 70.

- Drums and sides are hard, and touching them hurts. The deck is 64 px up: a jump (55) cannot reach it, a bud (94) can. The whole arena floor is soft. Jump, shoot down, land on the bud, and be thrown onto the deck.
- **The deck is safe and carries her along.** The seat's spring sits at gun height. After 6 hits or 90 frames it bucks and throws her off, 48 px, unhurt.
- At each end of the arena is a ditch two blocks wide, one block deep. A ducking Tansy in it is safe under the drums. This shows what ducking is for.
- It flattens the buds it rolls over. If no bud has grown for 600 frames, one comes up by itself in the middle, so nobody is stuck without the trick.
- Boarding window (model): start the jump when its front is 72 to 140 px away at speed 1.0, or 106 to 178 px at 1.5.
- Length: three rides win. A good player needs 15 to 25 seconds, a first-timer about 60 (estimate).

**The Bellows Kite (start).** It swoops along an arc for 150 frames, blowing Tansy across the arena and dropping pegs that cut plants, then hangs at the end of its rope for 90.

- The winch is what breaks. It stands on a mound of soft earth four blocks high in the middle of the arena, under a tin hood. The hood turns away every seed that does not come in level. The hood is open only while the rope is slack.
- From a leaf at the top of the mound's side (feet on line 128) level shots hit it for as long as it is open, up to 8 a window. From the ground a jump puts the gun at that height for 8 frames (model), so one seed a jump. Planting is five times faster, but not planting is never a dead end.
- The mound has two sides. The wind blows from one of them, so the leaf on the lee side is the one to use, and the kite changes sides every third swoop.

**Baron Baize (start).** *Phase 1.* The carriage mows from side to side at 0.75, blades in front (16 px high), and rests 60 frames at each end while the blades swing round. A flag is thrown from above every 150 frames.

- The front hurts. Three drains in the lawn, two blocks wide and one deep, let it pass over a ducking Tansy. Then she is behind it.
- The back is so dirty that it is soft. Leaves grow **on the machine** and ride with it. Four of them lead to the canopy, 80 px up, where he sits. After 8 hits or 120 frames he shakes her off.
- When the carriage turns, the blades cut the lowest leaf on what is now the front.

*Phase 2.* The carriage falls apart. He walks at 1.0 with a croquet mallet and knocks level seeds back along the ground for 60 frames, then is out of breath for 50.

- A seed that he knocks down cracks the lawn where it lands, and a crack is soft. A bud grown in a crack throws whoever steps on it. If it throws him, he is helpless in the air and on landing, 90 frames in all.
- Shots from above always count. So: from a bud, shoot down at him; or let him walk onto one.

A boss never needs a special seed. A tin is given just before it, and one drops at half HP.

**How each boss is won by script.** These become `test/plays/boss-*.play` (section 9.1).

| Boss | The script, repeated until its HP is 0 |
|---|---|
| Flatfoot | Wait in the ditch, ducking, until the boss is in REST. Stand in the middle. Until its front is 100 px away (140 px at 1.5): wait. Jump, Down + B at the peak, land on the bud, hold toward the machine until `hero_on_band`. Face the seat, hold B until thrown. Go to the nearer ditch |
| Kite | Stand on the lee side of the mound. Climb: shoot standing, hop, three times, last leaf in r3. Until the boss is in SLACK: duck. Hold B level while SLACK. If a peg has cut the leaf, climb again |
| Baron 1 | Duck in the drain nearest the middle until the carriage has passed. Jump out, face its back, shoot standing and hop four times, until the feet are on line 112. Hold B until thrown |
| Baron 2 | Shoot level twice while he guards, to make a crack. Stand so that the crack is between them. When he is 24 px from it, jump over it with Down + B. While he is in the air or down: hold B |

### 4.8 Scoring

| What | Points |
|---|---|
| Enemy | As in 4.5; doubled if it is hit from a plant or while Tansy is thrown by a bud |
| Bed | 50; a row of beds with no miss between them counts 50, 100, 150, up to 300. The Quilt Barn whole: 500 |
| Boss | 3,000, 5,000, 10,000 |
| Stage end | 500 a heart left, 100 for every 5 seconds under the stage's par, and 2,000 for GREEN (70% of beds), 5,000 for FULL BLOOM (all) |

**112 beds in the game** (40, 48, 24). The final result shows them out of 112. That is the reason to play a stage again.

### 4.9 Difficulty curve

| | Stage 1 | Stage 2 | Stage 3 |
|---|---|---|---|
| Awake at once, usual / most | 2 / 4 | 3 / 5 | 3 / 5 |
| Enemy shots at once, most | 0 | 4 | 5 |
| Pits, share of length | 8% | 30% | 5% |
| Leaves needed to pass | 4 | 6 | 8 |
| Checkpoints, plus the boss gate | 2 | 2 | 1 |
| Aim: falls for a first-time player | 0 to 2 | 3 to 6 | 4 to 8 |

No new enemy ever appears first over a pit. The first of each kind appears alone.

## 5. Art direction

### 5.1 The paragraph

Everything you see is a length of block-printed cotton hung in the morning sun. Hills, barns, water and leaves are flat shapes stamped onto pale cloth with carved wooden blocks: you can see the gouge lines inside each shape, the thin gap of bare cloth where two blocks do not quite meet, and a second colour that has landed one pixel off. Cloth is never black, so the scenery has no black in it, and there is no glow, no gradient and no outline around a hill. Only living things and machines carry a dark ink line, as if the printer cut them last and pressed them hardest. Sky is empty cloth with one or two big printed motifs, seen from far off as pattern and from near as picture; when a bed blooms, a new block has been pressed there. Turn the sound off and shrink it to a thumbnail and it still reads as folk textile, side-on, in daylight.

### 5.2 Style rules

1. **No black in the scenery.** `$0F` belongs to actors and their shots only. This one rule keeps players and threats readable on a busy background.
2. **A gap, not a line.** Two shapes that touch are parted by one pixel of backdrop colour.
3. **Gouge marks.** A filled shape wider than 12 pixels carries carved marks in its lighter colour. Each material has its own: earth has short slanted cuts, stone has corner nicks, foliage has veins, water has long waves, thatch has combs, baize has **none**. The Baron's lawn is the only flat fill in the game, and that is the story told in tiles.
4. **Off by one.** The accent colour of a large motif sits one pixel right and down of its shape.
5. **Motifs, not noise.** No dithering, no random speckle. Repeats of 32 or 64 pixels, as a real print block has.
6. **A standing edge is two lines:** one light line on top and, directly under it, one line in the **darkest** colour of that palette. The dark line does the work, because light on pale cloth does not show. `check-bg.mjs` compares the dark line with the cloth and refuses less than two brightness steps (the first digit of the colour number). Soft walls carry small root marks; hard walls carry none. The player can always tell which is which.
7. **No empty screen.** Every 64 by 64 pixel square of play area above the ground holds a printed thing: a tree, a pole, a barn wall, a motif in the sky. Stage 3 breaks this on purpose in its first 16 blocks only. A boss arena has its own rule (5.5).
8. **Every r8 block ends in one blank line of cloth** (line 223), pits and water included. The palettes differ there, so the cloth colour is the only line that is the same everywhere. The splits need it.

### 5.3 Palettes

Console colour numbers, start values. The backdrop is the cloth and is shared by all eight palettes. BG 0 is the status strip and sky, BG 1 foliage, open air and plants, BG 2 earth or building, BG 3 the accent (beds, water, cloth), and it is the one that cycles.

| Stage | Cloth | BG 0 | BG 1 | BG 2 | BG 3 | At thumbnail size |
|---|---|---|---|---|---|---|
| 1 Terraces | `37` cream | `01 21 30` | `09 1A 2A` | `07 17 27` | `05 16 28` | Cream, leaf green, brick |
| 2 Washday | `31` pale sky | `01 12 30` | `08 28 38` | `03 13 23` | `06 16 30` | Sky, dry yellow, red and white cloth |
| 3 Great Lawn | `38` golden evening | `04 14 30` | `0A 1A 2A` | `07 26 30` | `04 24 30` | Gold, flat green, plum |

| Sprite palette | Colours | For |
|---|---|---|
| SP 0 | `0F 28 26` | Tansy: ink, mustard coat, tanned skin. `26` is no stage's cloth, so her face never melts into the sky |
| SP 1 | `0F 16 30` | Red enamel: Snips, Huff, Edger; the Baron's trim |
| SP 2 | `0F 12 30` in stages 1 and 2, `0F 1A 3A` in stage 3 | Blue enamel, then hedge green |
| SP 3 | `0F 27 30` | Sandstone, straw, brass; shots, bits, pickups |

The still of step 1 decides whether `26` or `36` is the better skin. If `36` wins, no stage may ever use it as cloth.

### 5.4 Making enemies different at a glance

The owner found the first game's characters too similar: they shared a body. Here **no two enemies share a frame, a body or a way of moving.** The cast was chosen by outline first:

| Outline | Who |
|---|---|
| Tall and thin, an X | Snips |
| Low and long | Nibs |
| A full circle | Rolly |
| A wide flat bar over a dot | Whirr |
| Two diagonals, a V | Magpie |
| A T with a big brim | Straw Tom |
| A square that changes width | Huff |
| Round with one long arm | Drencher |
| A crescent | Edger |
| A soft-edged animal | Clip |

Checks for the artist: fill every enemy with one flat colour at real size and put all ten in a row; anyone must be able to name each. Two kinds that meet in a stage must differ in at least two of outline, height, palette and motion. Tansy is the only round-headed, two-legged, mustard-coloured thing in the game, with a wide straw hat and a satchel that swings.

### 5.5 Dense and alive

The owner found the first game's scenes too simple. What each screen carries:

- **Depth, honestly counted.** Two thin strips at the top move slower than the ground: clouds (24 lines, 1/8 speed) and far hills (28 lines, 1/4). The hem of grass or reeds at the bottom (16 lines) moves faster, 1.5. Everything behind Tansy in the 140 lines between them moves **with** the ground, so its depth must be drawn, not scrolled: pale far shapes, mid shapes, near shapes, overlapping. The first still is judged on exactly this.
- **The border.** The hills and the fields meet at a row that has one tile repeated right across (row 10). It must not look like a ruled line. It is drawn as a printed border, as cloth has at its edge: in stage 1 a hedge with a scalloped lower side, in stage 2 bunting, in stage 3 a clipped box hedge. Its middle line is one flat colour, because the split falls there.
- **Four frames of the animated play tiles**, changed every 12 frames: grass leans, leaves nod, sails turn, washing swells, water runs. It costs nothing per tile. At least a third of a stage's animated tiles must differ between frames.
- **Palette cycles.** Two per stage at most: water, the light edge of leaves, the quilt flower.
- **Set pieces.** Two or three a stage, 4 to 7 blocks wide, not repeated, each inside a cap of 20 tiles of its own (5.6); the rest comes from the stage's wall and ground sets. The statue is two pictures, standing and fallen, and has 26.
- **The player's own marks.** Beds in bloom, leaves, cracked lawn. A stage must look different behind you than ahead of you. This is the strongest answer to "too simple", and it is also the game.
- **Small life**, drawn as tiles: hens, a sleeping dog, bees over a blooming bed.
- **Boss arenas.** Where a machine is made of background, its band (lines 84 to 191) can hold nothing else. That band is bare cloth by design, a stage for the machine. The far strips above it and the floor and hem below it are drawn at their densest there, and the machine itself is the picture.

### 5.6 Tiles: what fits on one screen

This is the limit that decides how rich a scene can be. **The font does not take room from the play area.** The status strip is its own band, so it shows its own tile bank in slot 1 (`bg-c-strip`: font, digits, hearts, seed pictures, bars). The split at line 28 then changes the bank, which row 3 already allows. So the play area has all of slot 0, 128 still tiles, and all of slot 1, 128 animated ones. One consequence for code: a letter's tile is its character code plus `$80`, so the strip and the cards use the game's own text call in `hud.c`, not the template's `pc_text`.

**Common tiles, the same numbers in every stage and arena.**

| Tiles | What | Count |
|---|---|---|
| `$00` | Cloth | 1 |
| `$01`, `$02` | Row 3 separator, row 10 border | 2 |
| `$80` to `$AB` | Leaf, left and right: opening 4, open 8, drooping 6. Gourd leaf's extra half, left and right 4. Bud opening 2, open 4. Bare bed 4, bloom 4. Checkpoint gate and ribbon 6. Two spare | 44 |

**Each stage's own tiles.** Slot 0: `$03` to `$7F`, 125 still. Slot 1: `$AC` to `$FF`, 84 animated.

| Stage 1, slot 0 | Tiles | Count |
|---|---|---|
| `$03` to `$12` | Ground: edge 4, earth 8, bank sides 4 | 16 |
| `$13` to `$1E` | Soft earth wall with roots | 12 |
| `$1F` to `$2A` | Stone bank (hard) | 12 |
| `$2B` to `$34` | Thatch (soft) | 10 |
| `$35` to `$40` | Barn timber and wall (hard) | 12 |
| `$41` to `$46` | Steps, posts, branch | 6 |
| `$47` to `$56` | Trunks, bushes, far terraces, crop rows | 16 |
| `$57` to `$64` | Sky motif: two swallows in a ring | 14 |
| `$65` to `$74` | Set piece: the Quilt Barn's painted wall, window, door | 16 |
| `$75` to `$7F` | Painted board 4, tool rack 7 | 11 |
| **Slot 1** | | |
| `$AC` to `$BB` | Tree crowns | 16 |
| `$BC` to `$C7` | Barley | 12 |
| `$C8` to `$CF` | Grass | 8 |
| `$D0` to `$D7` | Water in the terraces | 8 |
| `$D8` to `$E9` | Set piece: the wind pump's sails | 18 |
| `$EA` to `$F7` | The cat, hens, a dog | 14 |
| `$F8` to `$FF` | Hem 6, spare 2 | 8 |

| Stage 2, slot 0 | Count | Stage 3, slot 0 | Count |
|---|---|---|---|
| Dry grass and rock ground | 16 | Baize edge and flat | 8 |
| Soft bank | 12 | Torn earth, cracks | 12 |
| Hard rock | 12 | Brick (hard) | 12 |
| Poles, pulleys | 10 | Clipped hedge (soft) | 14 |
| Line, sagging line | 6 | Set piece: the Baron's statue, standing and fallen | 26 |
| Sheets and shirts, upper parts | 20 | Set piece: the pavilion | 20 |
| Set piece: the family's washing in order of size | 14 | Fences, flagpoles | 10 |
| Sky motif: kites | 12 | Sky motif: a crowned sun | 12 |
| Bent bushes, far ridge | 10 | Topiary, far lawns | 11 |
| Peg baskets, chimney, board | 13 | | |
| **Total** | **125** | **Total** | **125** |
| **Slot 1:** swelling cloth 24, running grass 12, set piece: a patchwork sail 20, thistles and bees 10, hem 6, spare 12 | 84 | **Slot 1:** flags 12, set piece: a fountain 16, nodding daisies 12, topiary 12, parasols 10, hem 6, spare 16 | 84 |

**Arenas** have their own two banks, because an arena is a separate room.

| Arena | The boss | Floor, walls, hem, props |
|---|---|---|
| 1 | Flatfoot 64: 40 still, 24 turning (both drums share one set) | 85 still, 60 animated |
| 2 | Winch and hood 16. The kite is sprites | 109 still, 84 animated |
| 3 | The carriage 72: 44 still, 28 moving. Its six side panels are two panels repeated, its wheels are one wheel, its fringe is 4 tiles | 81 still, 56 animated |

A boss is capped at 72 tiles. The screen's tiles cannot be mirrored, so a machine that looks the same from both sides is drawn with tiles that are symmetric themselves, or counts both halves.

**Cartridge totals.** 1 KB is 64 tiles. The cartridge holds 256 KB.

| Sheet (`assets/chr/`) | Content | KB |
|---|---|---|
| `bg-a-title` | Title: small tiles (2), logo (2), valley, 4 frames (8) | 12 |
| `bg-b-cards` | Eight pictures of 2 KB: three intro, three stage cards, two ending. A card shows its picture in slot 0 and the strip bank's font in slot 1 | 16 |
| `bg-c-strip` | Font `$A0` to `$DF`, status pictures and bars in the rest | 2 |
| `bg-s1-still`, `bg-s2-still`, `bg-s3-still` | Slot 0 of a stage | 3 x 2 |
| `bg-s1-far` ... | Clouds and far hills, 2 frames | 3 x 4 |
| `bg-s1-play` ... | Slot 1 of a stage, 4 frames | 3 x 8 |
| `bg-s1-room`, `bg-s1-xboss` ... | Slot 0 of the arena; its slot 1 with the boss's moving tiles, 4 frames | 3 x (2 + 8) |
| `spr-a-tansy` | Six pages of 64 tiles: run, air, aim, duck and hurt, story, title | 6 |
| `spr-b-common` | Shots, bits, pickups, digits, sparkle, the arena bud | 1 |
| `spr-s1-cast` ... | The stage's cast, 128 tiles, 2 phases | 3 x 4 |
| `spr-s1-xboss` ... | Moving parts of the boss, 128 tiles, 2 phases | 3 x 4 |
| **Total** | | **133 of 256** |

Two more stages at 32 KB each still fit.

Two tricks give the sprites more pictures than the table holds:

- **Tansy is paged by pose.** Sprite slot 2 shows only the page her pose needs. The runtime writes every slot in every blank anyway, so this costs nothing.
- **The cast is paged by phase.** Slots 4 and 5 swap between phase A and B every 12 frames. The same tile number then has two drawings, so wheels spin and legs walk without extra tables.

| Cast tiles (start, mirror images removed) | |
|---|---|
| Stage 1 | Snips 22, Nibs 14, Rolly 26, Whirr 18, Magpie 24: 104 of 128 |
| Stage 2 | Nibs 14, Whirr 18, Magpie 24, Straw Tom 30, Huff 24: 110 |
| Stage 3 | Snips 22, Rolly 26, Drencher 24, Edger 20, Clip 28: 120 |

### 5.7 Sprite sets

| Set | Frames |
|---|---|
| Tansy, legs and body | Stand 2, run 6, jump, fall, land, duck, hurt, tumble, climb-turn, cheer 2 |
| Tansy, arms and popper | Forward, up, diagonal, down; each with a recoil frame. Drawn over the body, so legs run while arms aim |
| Each enemy | 2 to 4 poses in 2 phases, a warning pose if it attacks, and shared bits when it breaks |
| Plants | Background tiles, not sprites. A sparkle of 2 frames |

## 6. Sound

Four channels: two pulses, triangle, noise. No samples. A small engine is written for this game. (Knuckle Lantern's engine is by the same owner under the same licence. The sound builder may start from its code, but not from its tunes, instruments or effects.)

The band of this world is a village one: a reed whistle (pulse 1), a plucked string (pulse 2, short decay), a skin drum and a bass string (triangle), shakers and a wooden clapper (noise). Major keys, a walking lilt. Nothing electronic, no driving fight beat.

| Song | Purpose | Tempo (start) |
|---|---|---|
| `SONG_TITLE` | Opening the shutters: calm, then the main tune | 104 |
| `SONG_TERRACES` | A run downhill. The main tune in full | 138 |
| `SONG_WASHDAY` | Long whistled notes over a fast shaker; leaves room for the wind | 144 |
| `SONG_LAWN` | A stiff, polite march; the main tune breaks through after the checkpoint | 116 |
| `SONG_BOSS` | One tune for bosses 1 and 2 | 152 |
| `SONG_BARON` | The march, twice as fast and going wrong | 160 |
| `SONG_CLEAR`, `SONG_LOST`, `SONG_OVER` | Short endings, played once | - |
| `SONG_END` | The main tune, slow, then dancing | 96, 132 |

| Effect | Moment |
|---|---|
| `SFX_POP` | A shot; short and dry, because it is heard thousands of times. Pitch alternates between two values |
| `SFX_TICK` | A seed on something hard |
| `SFX_SPROUT` | A leaf grows: three quick rising notes |
| `SFX_SPRING` | A bud throws someone |
| `SFX_BLOOM` | A bed opens. In a row without a miss it climbs a five-note scale |
| `SFX_QUILT` | The Quilt Barn is whole |
| `SFX_WILT` | A plant's last moments |
| `SFX_JUMP`, `SFX_LAND` | Soft |
| `SFX_HIT`, `SFX_BREAK` | An enemy hit; an enemy comes apart like dropped cutlery |
| `SFX_CLANG` | A shot turned away by armour |
| `SFX_HURT`, `SFX_FALL` | Tansy hit; Tansy in a pit |
| `SFX_TIN`, `SFX_BERRY`, `SFX_TRY` | Pickups |
| `SFX_GATE` | Checkpoint |
| `SFX_WARN`, `SFX_SHOT`, `SFX_GUST` | An enemy's warning, its shot, the wind |
| `SFX_BOSS_HIT`, `SFX_BOSS_DOWN` | Boss |
| `SFX_MENU`, `SFX_PAUSE` | Menus |

The main tune is written here as note data. A second model, then the owner, listen for resemblance to known tunes.

## 7. Technical design

### 7.1 Template: `nes-mmc3`

The plain template holds one screen and 8 KB of tiles. This game needs stages of 3,000 pixels, bands and moving tile banks. MMC3 gives the split screen, 256 KB of tiles and 8 KB of extra memory. **`tools/` and the runtime stay equal to the template; `cfg/mmc3.cfg` differs, see sections 15 and 16.** The one entry condition is in section 12.3, step 0: `pc_fx` must be in the template's `pcart.h`.

### 7.2 The picture

| Rows | Lines | Band | Scroll | Slot 1 bank | Split at line |
|---|---|---|---|---|---|
| 0 to 2 | 0 to 23 | Margin and status strip (text on row 2) | 0 | strip | - (top band) |
| 3 | 24 to 31 | Separator: one plain slot 0 tile | - | - | |
| 4 to 6 | 28 to 55 | Clouds | cam / 8 | far, 2 frames | **28** (bank changes) |
| 7 to 9 | 56 to 83 | Far hills | cam / 4 | same | **56** (scroll only) |
| 10 | 80 to 87 | The border: one slot 0 tile along the whole row, line 83 one flat colour | - | - | |
| 11 to 27 | 84 to 223 | Play area. Row 11 is always open air; blocks r1 to r8 are rows 12 to 27 | cam | play, 4 frames | **84** (bank changes) |
| 28 to 29 | 224 to 239 | The hem: grass, reeds, pots | cam x 1.5 | same | **224** (scroll only) |

In arenas 1 and 3 one more split at line 192 (scroll only) parts the boss's band from the floor. That is five of the ten splits the template allows.

- **Palettes in the fixed rows.** Colours come in squares of 2 by 2 tiles, so rows 2 and 3 use BG 0, rows 10 and 11 use BG 1, and clouds and hills must agree on each square of rows 6 and 7.
- **Seams.** A split spoils the line above its band. For the scroll-only splits at 56, 192 and 224 that line (55, 191, 223) must be the same in every pixel column. For the bank splits it is line 27, inside row 3, and line 83, inside row 10. The art checker tests all of them.
- **No vertical scrolling.** Stages climb by changing the height of the ground. Shake is sideways only.
- **Text in play** goes on the status strip only, so nothing in the play area has to be restored.

**The arena is a separate room.** Walking into the boss gate fades the palette over 16 frames, switches the picture off, loads the arena, and fades in. This settles four problems at once: both tile banks change with nothing on screen, the other half of the 512-pixel picture is drawn empty before a machine scrolls, the song changes with the screen off, and the stage's data and the boss's data are never in memory together.

**Machines made of background (arenas 1 and 3).** The whole band from line 84 to 191 scrolls against the still floor, so a machine 96 pixels wide crosses the screen with only a few sprites. It is drawn once, at picture x 80, in the first half; the rest of the band in both halves is cloth. Its band scroll is `(80 - screen x) & 511`. The bottom line of the machine is line 190; line 191 is cloth. Nothing else may be in that band, so those arenas have no walls and no platforms above the floor, and the screen's edges stop Tansy. When the Baron's carriage falls apart, the band is scrolled to its empty half: nothing has to be erased. The Bellows Kite is sprites over a still background with ordinary blocks.

### 7.3 Scrolling

The picture is 512 pixels wide and wraps. The camera keeps Tansy between screen x 96 and 136, moves at most 3 a frame, and may go back at most 96 pixels from the farthest point reached. Two rings follow it:

- **`map_ring`**, 256 bytes in work RAM: block numbers for 32 columns of 8 rows. It is the truth for collision. Plants, blooms and cracks are written into it.
- **The picture**, which always shows what the ring says.

When the camera nears a new column of blocks, the column is unpacked into the ring and drawn 32 pixels ahead of the right edge. The template's tile queue writes only across, never down. So a column 2 tiles wide is sent as 16 short rows of 2 tiles: 16 x 5 = 80 bytes, plus 4 attribute bytes at 4 bytes each: 96 bytes. It is cut into four parts of 24. At the top speed of 3 a frame a new column is due every 5.3 frames, so four parts always fit.

**What one frame's queue holds.** The queue is 72 bytes, and one of them is the zero that ends it: 71 to use.

| Job | Bytes |
|---|---|
| Column part | 24 |
| Plant, bloom or crack: two rows of two tiles | 10 |
| Status strip, one field | 5 to 11 |

A column part and four plant jobs are 64. A fifth plant job, or the strip, waits for the next frame. Order: column parts, plants and cracks, beds, strip. One entry of 2 tiles costs about 60 cycles in the blank (count of the code), so 14 of them cost less than the one long row the template was measured with.

Everything that changes a block in play calls `map_set(col, row, block)`. It writes the ring and adds a job. A plant's block uses the same palette as open air (BG 1), so no attribute has to change. Beds use BG 3 both bare and in bloom. Baize and its cracks both use BG 1.

### 7.4 Modules

| File | Language | What |
|---|---|---|
| `src/runtime.s`, `far.s`, `pcart.*`, `chr.s` | - | The template's |
| `src/main.c` | C | Screens, flow, pause, loading |
| `src/story.c` | C, runs from work RAM | Title menu, cards, results, ending |
| `src/scroll.s` | Assembly | Camera, bands, column unpacking, tile jobs, bank clock, palette cycles |
| `src/band.s` | Assembly | The moving boss band: its scroll, its block map, its leaves |
| `src/collide.s` | Assembly | Point and box against `map_ring` and the band; Tansy's six probes in one call |
| `src/hero.c` | C | Tansy: buttons, movement, states |
| `src/shots.s` | Assembly | Both sides' shots, movement, what they hit, seeds landing |
| `src/plants.c` | C | Growing, living, wilting, buds, beds. One plant a frame in turn |
| `src/foes.c` | C | Enemy thinking, one function a kind, driven by the table; shared states for walk, wait, warn, shoot, thrown |
| `src/foemove.s` | Assembly | Movement, gravity, edges, waking, leaving |
| `src/hit.s` | Assembly | Shots against enemies; enemies and their shots against Tansy |
| `src/special.c` | C | Wind, sagging lines, sheets, statues, cracks, the Quilt Barn |
| `src/boss.c` | C | Flatfoot, the Baron, the shared boss frame |
| `src/kite.c` | C, runs from work RAM | The Bellows Kite |
| `src/draw.s` | Assembly | Sprite list, line budget, order, drop counters |
| `src/fx.s` | Assembly | Bits, stars, puffs, score numbers |
| `src/hud.c` | C | The status strip, one field a frame |
| `src/sound.s`, `src/music.s` | Assembly | The engine and the note data |
| `src/tune.h` | C | Every number the owner may want to change. Plain `#define NAME number` lines, so tools can read them |
| `src/gen_*.s`, `.h`, `.inc` | Generated | From `data/`, `art/` and `tune.h`. Never edited by hand |

Rule: anything that runs for every shot, enemy or sprite in every frame is assembly. Decisions are C.

### 7.5 Data formats

**The order of the game**, `data/game.txt`: one line, `stages: terraces washday lawn`. A stage added later is one word here and one file. Code takes the number of stages from the generated header and never says 3.

**Stages are text files** the owner can edit: `data/stage-terraces.txt`, `stage-washday.txt`, `stage-lawn.txt`.

```
name: THE TERRACES
par: 120
song: TERRACES
wind: 0 0 0              push per frame in 1/256, frames on, frames between
roof: no
checkpoints: 72 128
gate: 174                column of the boss gate
arena: flatfoot
[map]                     8 lines, r1 to r8, one character a block, all the same length
........................
...............oo.......
[things]                  column  row  kind        option
12  6  snips       left
31  4  crate       mustard
40  2  magpie      gourd
[arena]                   8 lines of 16 characters; for a machine arena r1 to r6 are all '.'
................
[arena-things]
2   6  crate       mustard
```

**Thing kinds:** the ten enemies (option `left` or `right`; for the Magpie the tin it carries), `crate` (millet never; `mustard gourd dandelion berry`), `berry`, `cup`, `ribbon`, `tin` (a seed), `kite` (a moving platform; option its travel in blocks), `statue` (falls when Tansy is 40 px away), `quilt` (marks the left column of the eight beds), `bud` (a ready bud that never wilts), `leaf` (the same, option its side).

**Blocks**, two files with one key. `data/blocks.txt`, owned by Gameplay, gives each character's **properties**. `art/tiles-<stage>.txt`, owned by Scene art, gives the same characters' **four tiles and palette**. The converter joins them by character and refuses one that is in only one file.

```
# data/blocks.txt      char  kind     flags        note
[all]
.  air
[terraces]
#  solid   -              stone bank
e  solid   soft           earth wall
g  solid   soft           ground that takes a bud
t  oneway  -              branch
```

```
# art/tiles-terraces.txt   char  palette  four tiles, left to right, top to bottom
e  2  13 14 15 16
```

**Block property byte.** Bits 0 to 1 palette. Bits 2 to 4 kind: 0 air, 1 solid, 2 one-way, 3 hurts, 4 water, 5 bed, 6 plant, 7 special. For kinds 0 to 6: bit 5 soft, bit 7 breaks when shot, bit 6 kept free. For kind 7, bits 5 to 7 are the sub-kind: 0 line, 1 sheet, 2 crack, 3 checkpoint gate, 4 boss gate, 5 to 7 kept for later stages.

**Block numbers** that are the same in every stage: 0 air; 1, 2, 3 leaf opening, open and drooping, growing from a wall on the left; 4, 5, 6 the same from the right; 7, 8, 9 bud; 10, 11 the gourd leaf's extra half, left and right; 12, 13 bare bed and bloom; 14, 15 checkpoint gate before and after; 16 to 95 belong to the stage.

`data/make-data.mjs` checks the files and writes `src/gen_data.s`, `gen_data.h` and `tune.inc`. It refuses:

- a line of the wrong length, an unknown name, a surface above line 112, soft ground above r5, a checkpoint over a pit;
- more than 5 enemies within 20 blocks;
- two enemies on one row, starting within 80 pixels, whose line widths (7.7) add up to more than 5;
- a stage 1 without two enemy palettes in its first 60 columns;
- a block or a table that is larger than its room.

**Stage block.** One per stage in a far bank, at most 3,072 bytes, copied into work RAM while the screen is off:

| Part | Bytes |
|---|---|
| Header: length, checkpoints, gate, song, par, wind, banks | 32 |
| Palettes and two palette cycles | 64 |
| Column list: one pattern number per column | up to 208 |
| Column patterns: 8 block numbers each, repeats removed, up to 128 | 1,024 |
| Blocks: 4 tiles and 1 property byte each, up to 80 | 400 |
| Things: 4 bytes each, by column, up to 72 | 288 |
| Drawing tables of the stage's cast | up to 1,024 |

The largest case is 3,040.

**Arena block**, at most 1,408 bytes, copied into the same place when the boss gate is passed: header 32, palettes 64, map 128, blocks up to 48 x 5 = 240, things 24, drawing tables up to 896: 1,384. The arena's picture is a packed screen drawn straight from its far bank. The stage block is not needed again: a lost try returns to the boss gate, and CONTINUE loads the stage from its start.

**Thing.** `column`, `row and flags`, `kind`, `option`. The list is read once, from left to right. A thing that has come is not repeated when the camera goes back. After a try is lost, reading starts again from the checkpoint with the bed count and the score of beds of that moment. Beds left of the checkpoint are drawn bare again and no longer count.

**Enemy table**, `data/foes.txt`, one line a kind, 12 bytes: `hp, half width, height, speed low, speed high, score / 10, wake distance / 8, flags, wait, warn, shot kind, shot speed`. Flags: turns at edges, falls, plant habit (3 bits: cuts, eats, flattens, perches, waters), armour in front, safe to touch, flies.

**Seed table**, `data/seeds.txt`, 12 bytes a line:

```
# name      damage speed  rise   gravity rate alive tin grows    life lift
millet      1      5.0    0      0       10   3     0   leaf     480  6.75
mustard     1      4.5    1.25   0       14   6     30  leaf     480  6.75
gourd       4      2.5    3.0    0.2     24   2     12  gourd    900  7.5
dandelion   1      2.0    0      0       20   3     24  none     0    0
```

**Boss table**, `data/bosses.txt`, 24 bytes a line. Times in frames, speeds in pixels. `a` is used at first, `b` from the HP in `half`.

```
# name      hp half warn speed-a speed-b rest-a rest-b attack-a attack-b ride hits kick shot-every shot-speed score
flatfoot    18 9    60   1.0     1.5     90     70     0        0        90   6    48   0          0          3000
kite        24 12   60   1.5     2.0     90     70     150      120      0    0    0    50         2.0        5000
carriage    20 10   60   0.75    1.0     60     45     0        0        120  8    48   150        2.0        0
baron       12 6    30   1.0     1.25    50     40     60       60       0    0    0    0          0          10000
```

**Drawing tables.** A picture is a count `n`, then `n` parts of 4 bytes: dx, dy, tile, attribute, the same as in Knuckle Lantern. A part facing left is drawn at `x - dx - 8` with its flip bit changed.

### 7.6 Collision

- World x is 16 bits. For a line `y` from 96 to 223 the ring index is `((x >> 4) & 31) * 8 + (y >> 4) - 6`. **A line outside that range is never looked up**: `collide.s` returns air (or solid, above, when the stage has a roof). One lookup is about 40 cycles, about 60 more when a boss band is on (estimates).
- Tansy: two points at her feet, two at her head, two at her front; six lookups in one assembly call. Solid pushes her out. One-way (leaf, line, branch) counts only when she is falling and her feet were on or above its top in the frame before.
- Shots are points. A millet seed moves 5 a frame, less than half a block, so it cannot pass a wall.
- A shot remembers the block it was in. When it enters a soft solid block, the plant grows in the remembered block: a leaf if it came from the side, a bud if it came from above. The shot starts at Tansy's centre line, so there is always such a block, even with her nose on the wall.
- Enemies: feet and front only, two lookups each, on every second frame.
- Boxes against boxes: shots against enemies are tested for half of the shots in each frame. At 5 a frame a shot moves 10 between tests, and the smallest enemy is 8 wide with 4 added on each side. Enemies and enemy shots against Tansy: half of each list in each frame; nothing of theirs moves faster than 2.5.
- **The band.** While `band_on` is set, a line from 96 to 191 is looked up in `band_map` first: 8 columns of 5 rows (r2 to r6), of which the outer two columns are the open air beside the machine, where its leaves grow. World x is turned into band x by taking away `band_x`. Standing on a band block sets `hero_on_band`, and `hero_step` adds the band's movement to Tansy.
- **Buds in arena 1** would stand inside the moving band, so there they are sprites: two parts, 16 by 8, at most two buds alive. They are kept in the same plant list with the flag `PL_SPRITE`; `plants.c` does the rest as usual.

### 7.7 Sprites and flicker

**The ordinary line comes first.** The commonest moment of the game is Tansy running on flat ground, holding B, with something in front of her. That line is budgeted like this:

| On one line | Sprites |
|---|---|
| Tansy: body 2 wide everywhere; the popper adds a third only on the 8 lines of the gun row, only while she aims forward | 2, or 3 |
| Her millet: 3 alive. Seeds are drawn in two heights in turn: the odd ones in the bottom half of a tile that ends at the gun line, the even ones in the top half of a tile that starts there. The two never share a line, the dots are 4 pixels apart, and the path for hits stays exactly the same | 2 |
| Left for the enemy | **3** |

So one enemy, of any kind, never flickers in front of a firing Tansy. Two enemies on one row do, in turns.

**Hard width per line** (checked by `check-spr.mjs`):

| 2 on every line | 3, only on some lines |
|---|---|
| Snips, Edger | Nibs (8 lines, all of it), Rolly (24 lines), Whirr (its blur, 8 lines), Magpie (wings, 8), Straw Tom (hat, 8), Huff (open, 16), Drencher (spout, 8), Clip (bounding, 16) |

The kite boss is 4 wide. The Baron on foot is 2 wide, 3 on the mallet's row. A band boss uses at most 3 a line. Two enemies that start on one row within 80 pixels may not add up to more than 5.

**How lines are counted.** The way Knuckle Lantern proved: the top of every sprite is moved to an even line, and `draw.s` keeps one counter for every 2 lines. A sprite then touches exactly 4 counters and nothing is counted twice. (Strips of 4 lines, in the first draft, charged a line for sprites that were not on it.)

**Policy: 8 on a line is never passed, and what gives way takes turns.** The order of drawing decides:

1. Tansy. Never skipped.
2. Enemy shots. An unseen shot is unfair.
3. **One of Tansy's shots**, a different one each frame. This is the floor: while she has shots on screen, at least one is always drawn.
4. Enemies and boss parts, **starting with a different one each frame**. If a line is too full, two enemies share the loss and flicker at half strength, and none vanishes.
5. The rest of her shots.
6. Pickups, the arena bud, then bits and stars, which may simply go.

**The loss is counted, so a gate can see it.** `draw.s` adds one to `drop_part[class]` each time it skips a part: classes 0 enemy shots, 1 enemies, 2 her shots, 3 the rest, and 4 the wrecks of section 16, which only `profile.mjs` reads. It also sets `seed_gone` in a frame where she has shots on screen and none was drawn. The counters are in every build; they cost nothing when nothing is skipped. The recorder reads them each frame:

| Limit (start) | In a stage run | In `crowd` |
|---|---|---|
| `seed_gone` | 0 frames | 0 frames |
| Class 0 | 0 parts | 0 parts |
| Class 1 | At most 3% of enemy parts | At most 20%, and no enemy fully missing for more than 2 frames in a row |
| Class 2 | At most 5% | At most 35% |

**Sprites in all.** Planned for 40 in a busy frame, never over 64: Tansy 7, five enemies at 5, six shots of any owner, and what is left for bits. Bits stop at 40 sprites in the list, and at 48 while solids are live, because a solid takes more sprites than a picture (`DRAW_BITS_UNTIL` and `DRAW_BITS_LIVE` in `src/tune.h`). `drop_part` does not count what this limit leaves out.

### 7.8 Processor budget

A frame has 29,780 cycles and the gate allows 28,500. The aim for 1.0 is **26,000**, so that there is room to tune. Knuckle Lantern ended 319 cycles under the limit and could no longer grow.

The drawing figures are Knuckle Lantern's counted costs: about 185 a sprite. The blank is the template's measured 2,154 plus about 440 for switches and pads. The rest are estimates. "Low" is an ordinary busy frame: 3 enemies, 3 seeds, 30 sprites. "High" is everything at once: 5 enemies, 6 seeds, 5 enemy shots, a column part, a palette cycle, a full queue, 40 sprites.

| Module | Low | High |
|---|---|---|
| Vertical blank and `pc_frame` | 2,100 | 2,600 |
| Five splits | 383 | 383 |
| Split list, filled by `pc_split_add` each frame (the shorter `pc_split_reuse` cannot cross from one half of the picture to the other) | 520 | 680 |
| Camera, column part, tile jobs | 900 | 1,500 |
| Tansy, with six map lookups and 16-bit movement | 2,400 | 3,200 |
| Tansy's shots, 170 each | 450 | 1,020 |
| Enemy shots, 130 each | 220 | 650 |
| Shots against enemies, half a frame | 350 | 800 |
| Enemies and their shots against Tansy, half a frame | 250 | 500 |
| Enemy thinking in C, **2 enemies a frame** in turn, 600 to 900 each | 1,200 | 1,800 |
| Enemy movement | 1,100 | 1,400 |
| Plants, one a frame in turn, and specials | 150 | 250 |
| Reading the list of things | 100 | 200 |
| Bits and stars | 150 | 300 |
| Drawing: clearing, order, 30 or 40 sprites at 185 | 6,430 | 8,360 |
| Sound | 1,300 | 1,700 |
| Status strip | 80 | 150 |
| Main loop | 350 | 500 |
| **Total** | **18,433** | **25,993** |
| Under the gate | 10,067 | 2,507 |

In a boss frame there are no other enemies. The boss thinks (1,500), its band is moved and looked up (600), and its parts are at most 20 sprites. That is under the high column.

**These are paper numbers until step 1 replaces them.** `test/profile.mjs` runs the ROM in Mesen, watches the module entry points by their labels from the `.lbl` file, and prints cycles per module and the busiest frame. Step 1 must measure the **real** drawing routine with line counting on, 40 sprites, 5 dummy enemies, 6 seeds and 5 enemy shots in one frame with a column part, a palette cycle, a full queue and a song (if the sound engine is not joined yet, a 1,700-cycle wait stands in for it, and the frame is measured again when it is). The gate for that frame, without enemy thinking, is **23,500**. The measured table is written into this section before any gameplay code starts.

**Measured in step 1 (2026-12-25, Mesen, without enemy thinking):** the frame above takes 21,075 cycles in the middle and 22,746 at most, so the gate is met. With a seed taking root in the same frame it is 23,477. Camera and Tansy's shots cost 2,519 (planned 1,670), camera column and tile jobs 1,656 (1,500), enemy movement 1,513 (1,400), drawing 8,041 (8,360). Two parts were still stand-ins: Tansy at 2,675 instead of up to 3,200, and the song at 1,700. With Tansy at her full cost the most is about 23,270, and about 24,000 with a seed taking root.

**If the measured figure is over 23,500**, in this order, each with its cost: draw bits only every second frame (saves about 300); mustard with 3 alive instead of 6 (about 500, and mustard fires half as often); 4 enemies awake instead of 5 (about 1,900, and stage 3 loses its fullest beat); the grass hem without its own split (about 200, and one depth less).

**When one frame is too full in play:** the strip waits, the bank clock waits, bits are not drawn. Shots, Tansy and collision never wait.

### 7.9 Memory map

| Where | Use | Bytes |
|---|---|---|
| Zero page | Runtime and cc65 about 90, sound 16, drawing 20, scrolling and band 18, collision 10, Tansy 24, shots 12, foes 14 | 204 of 256 |
| `$0200` | Sprite list | 256 |
| `$0300` | Runtime, switches at `$03F8` | 256 |
| `$0400` to `$06FF` | cc65's own 37; enemies 6 x 23 = 138; shots 11 x 10 = 110; plants 4 x 8 = 32; Tansy and game state 70; boss 32; sound 60; pickups 12; strip 16; camera and flow 24; drop counters 5 | 536 of 768 |
| `$0700` | C stack | 256 |
| `$6000` work RAM, variables | Stage or arena block 3,072; ring 256; attribute copy 96; line counters 112; tile jobs 128; bits 48; things already met 16; band map and buffers 64; results 64; text buffer 128 | 3,984 |
| Work RAM, copied from far bank 3 at start (`XDATA`) | `story.c` with title, cards and results 2,000; `kite.c` 900; enemy, seed and boss tables 240 | 3,140 |
| Work RAM free | | 1,068 of 8,192 |

232 bytes of main memory are free on paper. Nothing in `$0400` is moved out later: the lists that could leave (bits, jobs, counters) are already in work RAM.

**Program.** Home is 32 KB. The aim is 26 KB on paper, and never more than 28.8 KB in fact, so that a tenth stays free. The figures are set against Knuckle Lantern's map file, where the drawing code is 2.6 KB, the scene code 1.1, the sound code and effects 1.9 and the runtime with the C library about 2.7.

| Home | KB (estimate) |
|---|---|
| Runtime, C library, far access | 2.8 |
| Scrolling 1.3, band 0.6, collision 0.5, shots 0.9, enemy movement 0.7, hits 0.6, drawing 1.6, bits 0.4 | 6.6 |
| Sound engine 2.2, effects 0.7 | 2.9 |
| Tansy 2.2, plants 1.4 | 3.6 |
| Ten enemies at about 340 bytes, shared states 0.7 | 4.0 |
| Shared boss frame 0.4, Flatfoot 0.6, the Baron 1.6 | 2.6 |
| Specials 0.5, main flow 1.4, strip 0.5 | 2.4 |
| Tansy's and shared drawing tables | 1.0 |
| **Total** | **25.9** |

If every line of C comes out a fifth larger, home is 28.4 KB and still inside the limit.

| Far bank, 8 KB | Use | KB (estimate) |
|---|---|---|
| 0 | Stage blocks 1 and 2 | 6.0 |
| 1 | Stage block 3; arenas 1 and 2 (block and packed picture, about 1.9 each) | 6.8 |
| 2 | Songs 4.0 (read a few bytes at a time by a short routine in `FIXED`, so no copy in memory); title picture 0.7; arena 3 1.9 | 6.6 |
| 3 | `XDATA` 3.1; far strips and hems of three stages 1.3; eight card pictures 2.8 | 7.2 |

**Fallbacks.** Each fits in bytes on both sides and needs no change to the linker file.

| If home passes 28.8 KB | Frees at home | Needs |
|---|---|---|
| 1. Flatfoot's code to `XDATA` | 600 | 600 of the 1,068 free in work RAM and of the 0.8 KB free in bank 3 |
| 2. The effect tables to far bank 1 | 700 | 700 of the 1.2 KB free there, and 40 bytes of `FIXED` for the reader. No work RAM |
| 3. The Baron's second phase goes | 700 | He falls with his carriage. The story still works |
| 4. Huff goes | 340 | Stage 2 keeps the wind |

### 7.10 Where the known pitfalls bite

Numbers are from `docs/NES-PITFALLS.md`.

| Pitfall | Here |
|---|---|
| 7, 30 The tile queue and the blank | Column parts, plants and beds share 71 bytes. `map_set` is the only way to change a block |
| 8 Sprites on a line | 7.7 |
| 9 Backdrop colour | It is a light colour here. All eight copies must change together at a stage load, and the margin round the picture shows it |
| 10 One palette per 16 by 16 | Blocks are 16 by 16, so each has one palette. The far hills and row 3 have fixed attributes |
| 13 Safe area | The status strip is on row 2, columns 2 to 29. The ground's surface is at line 192, well inside |
| 14 C is slow | 7.4 says what is assembly |
| 15 Stack | No recursion, no local arrays |
| 17 Randomness | Enemies use no random numbers at all. Only bits do, from a fixed seed. Recorded runs then survive small changes of timing |
| 25, 26 Splits | 7.2; checked by `art/check-bg.mjs` |
| 28 Even bank numbers | Background sheets sort before sprite sheets by name, and each is a multiple of 2 KB |
| 29 Late frames | The runtime repeats the bands. A bank or a scroll is never written outside the split list |
| 32 Far copies | Only with the screen off. Songs are read in place |
| New: ring edges | The camera may go back 96 pixels. 96 + 256 + 32 is 384, under the ring's 512. A test runs back and forth over a column edge for 600 frames |
| New: a leaf on a column being drawn | `map_set` for a column not yet drawn only writes the ring; the column's own parts then carry the plant |
| New: reads outside the map | 7.6. A test throws Tansy over the top of the map on every column kind |

### 7.11 Link 3

`pc_event`, `pc_haptic` and `pc_fx` (Round 4 contract, section 2). The game never waits for them or reads them back.

| Event | When |
|---|---|
| `$01` to `$04` | Title, start, win (final results), lose (game over). Every CONTINUE sends `$02` again |
| `$10` | Checkpoint |
| `$11` | Boss beaten |
| `$12` | Stage results shown |
| `$13` | A try is lost |
| `$14` | FULL BLOOM |
| `$15` | A pickup of any kind |
| `$16` | The first leaf of a stage |
| `$17` | The boss gate: the arena is on screen |
| `$18` | The Quilt Barn is whole |

## 8. The package

- **Cartridge shell:** frosted, soft leaf green, with a green board showing through, like a pressed leaf. Not Knuckle Lantern's glossy red.
- **Cover:** drawn by `art/make-cover.mjs`: Tansy in mid-jump between two leaves on a tall brick-coloured bank, the title printed on the sky, everything in the block-print style.
- **Panel tints** follow the stage's cloth and accent. They are calm, one per stage. Bursts and shakes are for bosses and FULL BLOOM only.

This was the first draft; `game.json` has the texts of the released game.

```json
{
  "package": 1,
  "title": { "en": "Tansy Runs Wild", "zh": "籽弹花开" },
  "authors": [{ "name": "lywedo", "github": "lywedo" }],
  "year": "2026",
  "version": "1.0.0",
  "license": "GPL-3.0-only",
  "shell": { "color": "#8CBF5A", "material": "frosted", "board": "green" },
  "tagline": {
    "en": "Run, jump, shoot seeds. Your misses grow into the way up.",
    "zh": "跑、跳、射种子。打偏了也不亏：种子落地，长成你的路。"
  },
  "description": {
    "en": "Baron Baize has mown the hills flat. Tansy, a seed courier with a brass popper and very poor aim, is going to fix that.\nRun to the right through three bright stages, from the Terraces to the Great Lawn, and break the machine at the end of each. Seeds that hit take the Trim Crew apart. Seeds that miss take root: an earth wall grows a leaf to climb, soft ground grows a bud that throws you high.\nFour kinds of seed, ten enemies, three bosses and 112 flower beds to bring back. Checkpoints are close and continues are free.",
    "zh": "平绒男爵把山头都剃成了草坪。送种子的姑娘艾菊背着铜嘴弹籽枪出发了，她枪法很差，不过没关系。\n一路向右跑过三关，从清晨的梯田到男爵的大草坪，每关尽头都有一台大机器等着你。打中了，修剪队就散架；打偏了，种子就生根：土墙上长出能踩的叶子，松土里冒出能把你弹上天的花苞。\n四种种子，十种敌人，三个大块头，一百一十二个等你种满的花坛。复活点很密，续关不限次数。"
  },
  "controls": [
    { "input": { "en": "Left, Right", "zh": "左、右" }, "action": { "en": "Run", "zh": "奔跑" } },
    { "input": { "en": "A", "zh": "A" }, "action": { "en": "Jump; hold for a higher jump", "zh": "跳跃，按久一点跳得更高" } },
    { "input": { "en": "B", "zh": "B" }, "action": { "en": "Shoot seeds; hold to keep shooting", "zh": "发射种子，按住连发" } },
    { "input": { "en": "Up + B", "zh": "上 + B" }, "action": { "en": "Shoot up; with Left or Right, diagonally", "zh": "向上射，加左右就斜着射" } },
    { "input": { "en": "Down + B in the air", "zh": "下 + B（空中）" }, "action": { "en": "Shoot down: soft ground grows a spring bud", "zh": "向下射，松土里长出弹跳花苞" } },
    { "input": { "en": "Shoot an earth wall", "zh": "射向土墙" }, "action": { "en": "Grow a leaf you can stand on", "zh": "长出一片可以踩的叶子" } },
    { "input": { "en": "Down", "zh": "下" }, "action": { "en": "Duck", "zh": "蹲下" } },
    { "input": { "en": "Down + A", "zh": "下 + A" }, "action": { "en": "Drop through a leaf or a washing line", "zh": "从叶子或晾衣绳上跳下去" } },
    { "input": { "en": "Select", "zh": "Select" }, "action": { "en": "Swap between millet and the tin you carry", "zh": "在小米和罐装种子之间切换" } },
    { "input": { "en": "Start", "zh": "Start" }, "action": { "en": "Start, pause, skip the story", "zh": "开始、暂停、跳过故事" } }
  ],
  "capabilities": ["haptics", "effects"],
  "cheats": [
    { "id": "evergreen", "name": { "en": "Evergreen", "zh": "四季常青" }, "description": { "en": "Tansy never loses a heart. Falls still put her back.", "zh": "艾菊不再掉心，掉进坑里仍会回到岸上。" }, "code": ["03F8:01"] },
    { "id": "deep-roots", "name": { "en": "Deep roots", "zh": "根深叶茂" }, "description": { "en": "Plants do not wilt with time. Enemies can still cut them.", "zh": "植物不会自己枯萎，但敌人仍能剪断它们。" }, "code": ["03F9:01"] },
    { "id": "full-tins", "name": { "en": "Full tins", "zh": "满罐种子" }, "description": { "en": "Special seeds never run out once you have found a tin.", "zh": "捡到罐装种子后，怎么射都用不完。" }, "code": ["03FA:01"] },
    { "id": "pick-a-stage", "name": { "en": "Pick a stage", "zh": "任选关卡" }, "description": { "en": "On the title, Left and Right choose the stage a new game starts in, Up and Down the gate, up to the boss.", "zh": "在标题画面按左右键选关卡，按上下键选起点，可以直接去打大块头。" }, "code": ["03FB:01"] },
    { "id": "one-pop", "name": { "en": "One pop", "zh": "一籽到底" }, "description": { "en": "Any seed breaks any enemy. Bosses lose four at a time.", "zh": "一颗种子放倒任何小兵，打大块头一次顶四次。" }, "code": ["03FC:01"] }
  ],
  "haptics": {
    "16": [12],
    "17": [18, 14, 30],
    "18": [10, 24, 10, 24, 40],
    "19": [60, 40, 60],
    "20": [120, 60, 200]
  },
  "effects": {
    "16": { "kind": "tint", "color": "#F2D9A0" },
    "17": { "kind": "tint", "color": "#A9C8F0" },
    "18": { "kind": "tint", "color": "#F0C46A" },
    "21": { "kind": "burst", "color": "#F28CB0", "ms": 1600 },
    "22": { "kind": "pulse", "color": "#FFF1C2", "ms": 500, "strength": 1 }
  }
}
```

If the game ships in 2027, change `year`. `艾菊` is the Chinese name of the tansy plant and is Tansy's Chinese name.

**Cheat switches in code.** 0: `hero_hurt` skips the heart. 1: `plants` does not count life down. 2: firing does not take a seed. 3: read on the title only. 4: `hit.s` uses the enemy's full HP, or 4 for a boss.

| Haptic cue | Moment |
|---|---|
| `LIGHT` 1 | A shot damages an enemy that survives |
| `SLAM` 3 | The lawn cracks |
| `KO` 4 | An enemy breaks |
| `BOSS` 5 | A boss's warning |
| `PICKUP` 6 | A pickup |
| `HURT` 7 | Tansy loses a heart |
| `WIN` 8 | Stage results; the ending |
| 16 | A leaf grows |
| 17 | A bud throws Tansy |
| 18 | A row of five beds; the Quilt Barn |
| 19 | A boss loses a part; a boss bucks |
| 20 | A try is lost |

At most one cue a frame; the order is 20, 7, 19, 4, 5, 8, 3, 17, 18, 6, 16, 1. A cue that repeats within 6 frames is dropped, so holding B does not buzz without end.

| Effect code | Moment |
|---|---|
| 16, 17, 18 | The tint of stages 1, 2, 3, at the stage card. `FX_CLEAR` on the title. 19 and 20 are kept for later stages |
| 21 | FULL BLOOM, the Quilt Barn, and the ending |
| 22 | A checkpoint |
| `FX_SHAKE` 2 | Old Flatfoot stops at the screen's edge; a statue falls |
| `FX_QUAKE` 3 | A boss falls |
| `FX_DANGER` 4 | A boss's warning; Tansy down to her last heart |
| `FX_POWER` 5 | A new tin |

After `FX_CLEAR` or a pause nothing is sent again until the next moment in the table.

## 9. Test plan

Written before the code. `test/gates.json` holds these runs. Enemies are not random, so the same buttons always give the same run.

### 9.1 How a run is made: a scripted player that looks

`test/play.mjs` is a **closed-loop** recorder. It never computes where Tansy will be; it looks, every frame, and decides. It is built with the grey stage (step 1) and every later run depends on it.

- It opens PocketCart the way `pcart-check` does, by importing `tools/lib/site.mjs` and `browser.mjs` from the `pocketcart-game-maker` folder beside the games repo. It copies no code from there.
- It opens a bench and, once a frame, calls `run(1)`, reads `ram()` and `events()`, and picks the buttons for the next frame.
- It finds the variables by label in `build/tansy-runs-wild.lbl`, so nothing has to be at a fixed address and the linker file stays as it is. The labels are the "published" names of section 12.2. They must be in main memory (`$0400` to `$06FF`), because `ram()` shows only that.
- It saves what it pressed as plain steps in `gates.json`, equal frames joined. `pcart-check` then replays plain steps and knows nothing of scripts.

A script is a text file, `test/plays/<run>.play`:

```
cheats pick-a-stage
until screen TITLE limit 300
press start
until screen PLAY limit 900
right until x 31 limit 240            # x in blocks
jump full right until ground limit 60
shoot 3
climb right to row 2 limit 600        # shoot standing, hop, repeat
bud limit 120                         # jump, down + B at the peak, land on it
until boss REST limit 600
hold b while on-band limit 200
expect hearts >= 2
shot first-leaf
```

| Word | Meaning |
|---|---|
| `until <condition> limit n` | Wait. Conditions: `screen`, `x`, `row`, `ground`, `air`, `on-plant`, `on-band`, `hearts`, `boss <state>`, `boss-gap < n`, `foe-gap < n`, `event n` |
| `left`, `right`, `hold <buttons>` ... `until` or `while` | Hold buttons until a condition |
| `jump full`, `jump hop`, `shoot n`, `press <button>` | One action |
| `climb`, `bud`, `avoid` | Small built-in habits. `avoid` hops over or shoots what comes within 32 pixels and is on by default while running |
| `expect`, `shot`, `cheats` | A check, a screenshot, a cheat |
| `look <x,y,w,h> least n for <frames> [buttons]` | Plays on for so many frames, at most 600, and wants at least n different pictures of that part of the screen. The camera has to stand still. It becomes a `views` step of `gates.json`, which proves that a solid turns |

- Every wait has a limit. When it runs out, or an `expect` fails, the tool stops and says the **file, the line, the stage, Tansy's block, her hearts and the boss's state**, and saves a picture.
- `play.mjs --record-all` records every script again and rewrites `gates.json`: one command after a tuning change. `play.mjs <run> --watch` prints a line a second.
- It also checks the drop limits of section 7.7 in every run.
- Every boss has a winning script of its own (4.7).

### 9.2 The runs

| Run | What it does | Main events |
|---|---|---|
| `boot` | Title, song plays, logo and valley move | `01` |
| `story` | Three intro cards page by page, then a second start skipped with Start | `01 02 ...` |
| `first-20-seconds` | The path of section 2, with the wall of 4.3 | `01 02 16 15` |
| `wall-needs-leaf` | The same wall: 300 frames of jumping without a shot do not pass it | `01 02` |
| `moves` | A shot of each: run, hop, full jump, duck, five aims, drop through, swap | `01 02` + |
| `wall-leaf` | A six-block wall: a leaf grows in the block she fills, a fifth wilts the oldest, standing keeps a leaf | `... 16` |
| `bud` | A bud, its throw with A held and not held (the same height), a gourd bud, the ceiling at line 52 | |
| `seeds` | Each tin: shot, growth, running out | `... 15 15 15` |
| `beds` | A row of ten beds: rising score, the berry at the tenth | `... 15` |
| `quilt` | The Quilt Barn whole | `... 18` |
| `foes-1`, `foes-2`, `foes-3` | Every kind of the stage: its warning, its attack, its defeat | |
| `plant-habits` | Each of the ten answers to a plant (4.5), one after the other | |
| `reach-agrees` | Ten jumps and throws on the grey stage; the tool compares where she lands with `reach.mjs --table` | |
| `pit` | A fall costs one heart and returns to firm ground | |
| `checkpoint` | Passed, a try lost, play goes on from there with the bed count of that moment | `... 10 13` |
| `washday-wrong` | A player who gets it wrong: jumps against the gust, stands on a line until it sags, meets the hat. He falls, and can still go on | `... 13` |
| `lawn-wrong` | Shoots baize, lets the Rolly pass without a crack, misses the statue. There is still a way on | |
| `no-way-stuck` | In every stage, waits until all plants have wilted in the deepest hole and climbs out with millet | |
| `arena-lost-1`, `-2`, `-3` | A try lost inside each arena: play starts at the boss gate, the boss is whole, no leaf or bud is left over | `... 17 13 17` |
| `boss-1`, `boss-2`, `boss-3` | Each boss alone, from its gate, with the script of 4.7 | `... 17 11 12` |
| `stage-1`, `stage-2`, `stage-3` | Each stage from card to results, with its boss. Uses `pick-a-stage` | `... 10 10 17 11 12` (one `10` in stage 3) |
| `win` | The whole game, no cheat, to the final results | `01 02`, the three stages, `03` |
| `win-millet` | Stage 1 with no tin picked up | |
| `lose` | No input until the tries are gone (a Snips is placed to reach a player who stands still), game over, CONTINUE | `01 02 13 13 13 04 02` |
| `game-over-title` | The other choice | `... 04 01` |
| `pause` | Silent, the same picture after it, back to title with Select | |
| `scroll-edge` | Back and forth over a column edge for 600 frames, leaves on both sides | |
| `crowd` | The worst floor of stage 3: 3 enemies in a row, held mustard, Tansy in the middle | |
| `cheat-evergreen` | The presses of `lose`: no `13`, no `04` | `01 02` |
| `cheat-deep-roots` | A leaf still there after 900 frames | |
| `cheat-full-tins` | 40 volleys from a tin of 30 | |
| `cheat-pick-a-stage` | Starts at the boss gate of stage 2 | |
| `cheat-one-pop` | A Snips, and a Rolly from the front, fall to one seed each | |
| `turns-title`, `turns-tansy`, `turns-flatfoot` | The live solids of section 16: the large Tansy goes once round; the small one turns to you, and a beaten Snips tumbles away; Old Flatfoot turns back and his clock runs. Each wants more different pictures than the flat art gives | `01`; `01 02`; `01 02 17` |
| `soak` | 7,200 frames of mashing in stage 1, and the same in stage 3 | not listed |

The event column shows the main events. Where a path also passes a pickup, a first leaf, the barn or a full bloom, `15`, `16`, `18` and `14` join the exact list when the run is recorded.

Every run: no late frame, at most 8 sprites on a line, repeatable, the same for every memory fill. `expect.haptics` in `first-20-seconds`, `win`, `lose` and the boss runs; `expect.fx` in the stage runs (their tint) and `win`. Busiest frame 28,500 at most, aim 26,000, measured with `test/profile.mjs` over `win`, `crowd` and the boss runs.

**Checks outside the emulator**, run before each build:

| Tool | Refuses |
|---|---|
| `data/make-data.mjs --check` | Bad stage files (7.5); generated files that are older than their source |
| `data/reach.mjs` | A stage that cannot be passed. It reads the constants from `src/tune.h`, moves Tansy with the same formulas as `hero.c`, and searches from start to gate with run, jump, leaf, bud and drop, millet only. It lists every wall where a leaf is needed, so 4.9 can be checked, and every place from which there is no way on. Run `reach-agrees` compares ten of its jumps with the game |
| `art/check-bg.mjs` | Seam lines that differ by column; `$0F` in the scenery; a standing edge without contrast; a play bank with too few moving tiles; a set piece or a boss over its cap; wrong separator rows |
| `art/check-spr.mjs` | A part wider than its hard width; a cast over its 128 tiles. Writes the row of plain outlines of 5.4 |

**What no script can judge**

- Whether the first leaf is found without being told. Watch someone who has not read this. If two of three people need more than 60 seconds, change the place, not the text.
- Whether shooting down in the air is found in stage 1. The boss needs it.
- Whether a jump feels right and whether losing feels fair.
- Whether the flicker in a crowd is annoying.
- Whether the stages look rich and the ten enemies look different: the owner's two complaints. Put a still of each stage beside each other, and the outline row.
- Whether the tunes are pleasant after an hour and resemble nothing.
- Whether anyone plays stage 1 again for FULL BLOOM.

During the build the lead answers what a picture can answer, by looking. The owner's own playtest is listed as **open** in `PLAYTEST.md` and blocks no step.

## 10. Out of scope for 1.0, and where the owner tunes

**Not in 1.0:** two players, saving or passwords, vertical scrolling, vehicles, forced scrolling, water to swim in, ropes, more than one tin carried, difficulty choice, Chinese text inside the ROM beyond the logo, leaves on ceilings, the two stages of section 13.

**Where the owner tunes.** No code has to be read for any of these.

| To change | File |
|---|---|
| Run, jump, hearts, tries, safety time, forgiveness | `src/tune.h`, block HERO |
| How long plants live, how many, the gap between leaves, whether held fire plants, what cuts them | `src/tune.h`, block PLANTS |
| Seeds: speed, rate, damage, count, growth, bud height | `data/seeds.txt` |
| Enemies: health, speed, waits, warnings, score | `data/foes.txt` |
| Bosses: health, speeds, rests, length of a ride | `data/bosses.txt` |
| Where everything stands; soft and hard ground; checkpoints; pickups; arenas | `data/stage-*.txt` |
| What a character in a map does, and how it looks | `data/blocks.txt`; `art/tiles-*.txt` |
| The order of the stages | `data/game.txt` |
| Wind | The header of each stage file |
| Colours and palette cycles | `art/palettes.mjs` |
| Scores and stamps | `src/tune.h`, block SCORE |
| What gives way when a line or frame is full | `src/tune.h`, block DRAW |
| Songs | `src/music.s` (a text of note names) |
| How a cue or a glow feels | `game.json`; no new build of the ROM needed |

After a change: `./pcart node <game>/data/make-data.mjs`, `reach.mjs`, the build, `test/play.mjs --record-all`, then `pcart-check`. If a script no longer wins, the recorder names the line where it stopped; that is information about the change, not only about the script.

## 11. Originality

### 11.1 Borrowed habit, our twist

| Borrowed genre habit | Our twist | Side |
|---|---|---|
| Run and jump to the right through scrolling stages | Hills with flat ground on purpose, because the player adds the platforms | Mechanic |
| Hold to shoot, five aiming directions | A miss matters as much as a hit | Mechanic |
| Special shots collected on the way, a fan among them | Each seed also changes the ground in its own way; one tin at a time, with a count; real garden seeds | Mechanic; names and pictures are new expression |
| Platforms made by the player | They grow only where a missed shot meets soft earth, live 8 seconds, and every enemy has its own answer to them | Mechanic |
| Things to collect along the path | Never touched, only planted, by shooting beds; eight of them make a picture on a barn | Mechanic; the barn is new expression |
| Hearts, tries, checkpoints, free continue | Ordinary, and kept forgiving | Mechanic |
| A boss at the end with a weak point | The weak point is out of reach until something grows; two of the three are boarded | Mechanic |
| Walkers, a surface crawler, a diving bird, a thrown thing that returns | Ordinary movements. What is ours is the second half of each: one cuts and gets stuck, one eats and falls asleep, one perches, one is caught by a leaf, one waters what you plant, one becomes a plant | Mechanic; the cast is new expression |
| Layers that scroll at different speeds | Printed cloth, with a hem in front | Technique; the look is new expression |
| Wind that pushes | A leaf is a windbreak | Mechanic |
| Title, hero, Baron, machines, places, text, music, art | All new, made here | Expression |

**Changed after the critique.** A glass bell with eyes that bounced shots while shut and opened to fire was in the first draft. Its look and its rule together were too close to one very well-known enemy, so it is **gone**. If a glass bell returns with the glasshouse stage, it has no eyes and no opening: it traps plants, a leaf it covers grows huge and lifts it off, and the player beats it by planting (section 13).

**Kept clear of on purpose.** Games about plants and gardens exist, and one large series sets plants against the undead on a lawn. This game has no undead, no lanes, no planting from a menu, no collected sunlight, no plants that fight and no shooter that is itself a plant. The basic seed is millet, not a pea. The seeds come in tins, not packets. A sunflower must not appear in the art, and no mower is on the player's side. A fan-shaped shot is a genre habit; it must not come with a letter in a badge or a flying capsule. Tansy wears no overalls and no cap, enemies are never beaten by jumping on them, and no block is hit from below. A greedy man in green who fells a forest is a known picture-book figure: the Baron mows and does not fell, his hat is low and flat, his moustache and eyebrows are clipped hedges, and no text speaks of trees.

Small independent games were found that share one part of the idea (11.3). None is a full run-and-shoot game built on it, and none was used as a source.

### 11.2 Name check, 2026-12-24

Candidates: "Tansy Volley", "Tansy Runs Wild", 籽弹花开.

| Where | Query | Result |
|---|---|---|
| Web | "Tansy Volley" game | No game of that name; only volleyball games. **Rejected** for that reason: it reads as volleyball |
| Steam, GitHub | Tansy Volley | 0 and 0 |
| Web | "Tansy Runs Wild" game OR book OR toy | No match. Nearest: the books *Tansy Magill* (Penguin NZ, 2012) and *Tansy's Picture Path* |
| Web, second pass | "Tansy Runs Wild" homebrew game itch.io | No match; unrelated comment pages only. The critic's own searches for both titles also found no game with either name |
| Steam | Tansy Runs Wild | 2,499 loose matches on single words. None of the first 50 has the name; nearest is *Wild Runs* |
| GitHub | "tansy runs wild" | 0 repositories |
| itch.io | Web search limited to itch.io, "Tansy Runs Wild" | No game of that name. One small browser game, *Springfen: Lily Pad Bounce Climber* (PN Scripts), has a fox called Tansy. Only the first name is shared |
| itch.io | The site's own search page, tried twice | **Not readable by the tool**: each time the front page came back. A filtered page of tagged games for "tansy" showed no title with that word on its first page of 699. Open: a person types the name once |
| Homebrew lists | Web searches for homebrew games with Tansy, garden, seeds | No game of that name |
| Homebrew list, Wikipedia | *List of homebrew video games*, whole page read in two parts for: Tansy, Wild, Seed, Garden, Bloom, Leaf, Flower, Baize | No game with Tansy, Wild, Garden, Bloom, Leaf or Baize. Only *Dottie Flowers*, in a footnote |
| Homebrew list, NES World | The same words, two parts read; the text was cut after titles in S | No match in what was read. The end of the list (after S) was not seen |
| IPONZ, case search | TANSY, word, all classes | 1 case: 980464 "TANSY by design", class 42 (fashion design), **expired** |
| IPONZ | TANSY, classes 9, 28, 41 | 0 cases |
| IPONZ | "TANSY RUNS WILD", exact phrase | 0 cases |
| IPONZ | TANSY RUNS WILD, any word | 965 cases, nearly all for WILD. None can have all three words, because TANSY alone has one case |
| IPONZ | RUNS AND WILD, all classes | 1 case: 1176982 "WHERE FLAVOUR RUNS WILD", registered, not in 9, 28 or 41 |
| IPONZ | RUNS WILD, any word, classes 9, 28, 41 | 216 cases. The only one with both a form of "run" and "wild" on the first page (50) is "RUNNING WILD", Polaroid, class 9, cancelled. The other pages were not opened; the search above covers "runs" with "wild" |
| IPONZ | 籽弹花开 | 0 cases |
| IPONZ | BAIZE (the villain) | 0 cases |
| IPONZ, control | KNUCKLE LANTERN; a nonsense word | 34 cases, the same as in the first game's check; 0 cases. So the search was working |
| Web | "籽弹花开" 游戏, and its parts | No game of that name. Nearest in idea is *BulletGarden* on Steam, a vertical shooter |
| Steam | 籽弹花开 | 10 loose results, none with the name |
| GitHub | 籽弹花开 | 2 loose matches (a list of books and an unrelated repository), none is a game of that name |
| Web | "Baron Baize" character OR game OR villain | No match |
| WIPO Global Brand Database | - | **Left for the owner.** It has a robot check that an agent must not pass. Search TANSY RUNS WILD and 籽弹花开, classes 9, 28, 41 |

**Chosen:** Tansy Runs Wild / 籽弹花开. **Still open:** itch.io's own search box, the last part of the NES World list, and WIPO. None blocks the build, because the owner cannot be reached. The logo is one module (`art/logo.mjs`), drawn in step 4, so a change of name costs one picture, the cover and the texts. WIPO is left for lywedo to search by hand; version 1.0 was released with it open, as the first game was.

### 11.3 Nearest neighbours in idea: stay clear

Query: platformer, shoot seeds that grow into platforms when they hit walls, run and gun, garden; and a second pass for climbing vines. Seen as titles and snippets only; no builder opens their art, maps, music or text.

| Game | What it shares | How this one stays apart |
|---|---|---|
| *Last Garden* (itch.io, jam) | Seeds bounce and grow platforms, as puzzles | Ours is a running game with enemies; seeds do not bounce |
| *There Was a Garden* (itch.io) | Shooting plants with jump puzzles | |
| *Gardening Gun* (itch.io, jam) | A gun that gardens | |
| *Garden Gunner* (itch.io, named by the critic; not found again in a second search) | The name's idea | No "garden" and no "gun" in our title or texts |
| *Climb a Vine*, *Vine Climber*, *Vine Climb* (itch.io) | Climbing plants upward | Ours scrolls sideways; there are no vines in 1.0 |
| *GunWorld* | Seeds grow guns | |
| *Starseed Pilgrim* | Seeds grow the ground | |

The mechanic of seeds that become platforms is therefore not claimed as a first.

## 12. Build plan

### 12.1 Builders and files

At most five work at once. Any of them may be cut off partway, so:

- **Every step ends with a game that builds and passes its gates.** Nothing is left half-joined at the end of a step; a module that is not ready stays an empty function.
- Each builder keeps `notes/<builder>.md` in the game folder, at most 30 lines, rewritten in place: **done, in progress, next**, and any number measured. It is updated before each hand-over and whenever something works for the first time. Another builder must be able to go on from it.

| # | Builder | Owns |
|---|---|---|
| 1 | **Engine** | `src/scroll.s`, `band.s`, `collide.s`, `shots.s`, `foemove.s`, `hit.s`, `draw.s`, `fx.s`, `load.c`; `data/make-data.mjs`, `data/reach.mjs`; the grey stage `data/stage-grey.txt` with its tiles; `test/profile.mjs` |
| 2 | **Gameplay** | `src/main.c`, `hero.c`, `plants.c`, `foes.c`, `special.c`, `boss.c`, `kite.c`, `hud.c`, `story.c`, `tune.h`; everything in `data/` except the two tools, `blocks.txt` included; `test/play.mjs`, `test/plays/`, `test/gates.json` |
| 3 | **Scene art** | `art/make-bg.mjs`, `bg-lib.mjs`, `palettes.mjs`, `scene-terraces.mjs`, `scene-washday.mjs`, `scene-lawn.mjs`, `room-1.mjs` to `room-3.mjs`, `cards.mjs`, `logo.mjs`, `check-bg.mjs`, `make-cover.mjs`, `art/tiles-*.txt`, `assets/chr/bg-*`, `src/gen_bg.*` |
| 4 | **Sprite art** | `art/make-spr.mjs`, `tansy.mjs`, `foes.mjs`, `bosses.mjs`, `check-spr.mjs`, `assets/chr/spr-*`, `src/gen_spr.*` |
| 5 | **Sound** | `src/sound.s`, `sound.h`, `music.s` |
| - | Lead | `src/engine.h`, `SPEC.md`, `game.json`, `README.md`, `PROVENANCE.md`, `PLAYTEST.md`, integration, release |

When Sound is finished (after step 2) its place can go to a second scene artist; each scene is one file.

### 12.2 Contracts

**The full header, `src/engine.h`.** The lead writes it in step 0. A change needs the lead, and is written here.

```c
/* One frame, in this order. main.c calls them; each may be empty at first. */
void hero_step(void);        /* C   Gameplay */
void shots_step(void);       /* asm Engine   */
void things_step(void);      /* asm Engine: wakes the next things as the camera moves */
void foes_think(void);       /* C   Gameplay: two slots a frame, in turn */
void foes_move(void);        /* asm Engine   */
void special_step(void);     /* C   Gameplay: wind, lines, statues, quilt */
void boss_step(void);        /* C   Gameplay: empty outside an arena */
void hits_step(void);        /* asm Engine: fills hit_foe[], hero_hit */
void plants_step(void);      /* C   Gameplay: one plant a frame, in turn */
void scroll_step(void);      /* asm Engine: camera, column parts, tile jobs, split list, band */
void draw_all(void);         /* asm Engine   */
void hud_step(void);         /* C   Gameplay */
/* then pc_frame(); snd_update(); */

/* ---- Sizes ---- */
#define FOES    6            /* 5 and one for a boss part */
#define SHOTS   6
#define FSHOTS  5
#define PLANTS  4
#define PICKUPS 2

/* ---- Tansy. World x is 16 bits, 8.8 speeds. Written by hero.c. "P" = published: play.mjs reads it by label ---- */
extern unsigned int  hero_x;            /* P  pixels */
extern unsigned char hero_xs, hero_y, hero_ys;   /* hero_y P: the line under her feet; xs, ys: 1/256 pixels */
extern int           hero_vx, hero_vy;  /* 8.8 */
extern unsigned char hero_st;           /* P  HS_STAND RUN AIR DUCK HURT DOWN CHEER */
extern unsigned char hero_face, hero_aim;        /* 0 right, 1 left; AIM_FWD UP DIAG DOWN */
extern unsigned char hero_air, hero_on_plant, hero_on_band;   /* P  on_plant: slot + 1, or 0 */
extern unsigned char hero_safe;         /* frames of safety left */
extern unsigned char hero_hidden;       /* set by special.c behind a sheet; foes.c reads it */
extern unsigned char hero_pic, hero_arm;         /* pictures for draw.s */
extern unsigned char hearts, tries, seed, tin, tin_n;         /* hearts, tries P */
#define hero_w 5             /* half the hit box */

/* ---- Flow, all P ---- */
extern unsigned char screen_id;         /* SC_TITLE CARD PLAY ARENA RESULT OVER END */
extern unsigned char stage_no, gate_no, boss_st, boss_hp;
extern unsigned int  boss_x, cam_x;     /* world x of the boss's left edge; camera */
extern unsigned char boss_w;            /* its width: with boss_x it gives boss-gap */

/* ---- Map ---- */
unsigned char __fastcall__ map_prop(unsigned int x, unsigned char y);   /* property byte (7.5); air outside the map */
unsigned char hero_probe(void);         /* PR_FEET_SOLID FEET_ONEWAY HEAD FRONT HURT WATER; also fills probe_col, probe_row */
extern unsigned char probe_col, probe_row, probe_prop;
void __fastcall__ map_set(unsigned char col, unsigned char row, unsigned char block);   /* the only way to change a block */
extern unsigned char wall_hint;         /* set by hero.c: draws the bud mark on the wall */

/* ---- Shots. Owner: shots.s ---- */
extern unsigned char shot_on[SHOTS], shot_kind[SHOTS], shot_y[SHOTS], shot_was[SHOTS], shot_t[SHOTS];
extern unsigned int  shot_x[SHOTS];
extern signed char   shot_vx[SHOTS], shot_vy[SHOTS];                    /* 1/16 pixel */
extern unsigned char fshot_on[FSHOTS], fshot_kind[FSHOTS], fshot_y[FSHOTS], fshot_t[FSHOTS];
extern unsigned int  fshot_x[FSHOTS];
extern signed char   fshot_vx[FSHOTS], fshot_vy[FSHOTS];
extern signed char   shot_push;         /* added to every shot's x speed: wind. special.c writes it */
unsigned char __fastcall__ shot_fire(unsigned char seed, unsigned char aim);            /* 0 when none is free */
unsigned char __fastcall__ foe_shoot(unsigned char slot, unsigned char kind, unsigned char dir);
/* shots.s calls these in C. side: LAND_WALL_L, LAND_WALL_R, LAND_GROUND, LAND_BED, LAND_BAND */
void __fastcall__ seed_landed(unsigned char col, unsigned char row, unsigned char side);
void __fastcall__ fshot_on_plant(unsigned char shot, unsigned char plant);              /* hat caught, drop waters */

/* ---- Enemies. Position and speed: foemove.s. State, timer, picture: foes.c ---- */
extern unsigned char foe_kind[FOES], foe_st[FOES], foe_t[FOES], foe_hp[FOES], foe_flags[FOES], foe_pic[FOES];
extern unsigned char foe_xl[FOES], foe_xh[FOES], foe_xs[FOES], foe_y[FOES], foe_ys[FOES];
extern unsigned char foe_vxl[FOES], foe_vyl[FOES];
extern signed char   foe_vxh[FOES], foe_vyh[FOES];                      /* 8.8 with the low bytes above */
extern unsigned char foe_face[FOES], foe_opt[FOES], foe_mem[FOES][3];   /* mem: free for the kind */
extern unsigned char foe_bump[FOES];    /* set by foemove.s: BUMP_WALL EDGE LAND PLANT */
extern unsigned char foe_plant[FOES];   /* the plant it touches, slot + 1, or 0 */

/* ---- Hits. Filled by hit.s, read in the same frame ---- */
extern unsigned char hit_foe[FOES];     /* damage taken this frame; bit 7: from behind or above */
extern unsigned char hero_hit;          /* 0 none, 1 enemy, 2 shot, 3 thief, 4 boss */
extern unsigned char hero_hit_by;       /* its slot */
extern unsigned char boss_hits, boss_hit_dir;    /* damage on the boss's weak box; HD_LEVEL DOWN UP */
extern unsigned int  weak_x;            /* the weak box, set by the boss each frame; weak_w 0 = none */
extern unsigned char weak_y, weak_w, weak_h;

/* ---- Plants. Owner: plants.c ---- */
extern unsigned char plant_on[PLANTS];  /* P: PL_LEAF PL_GOURD PL_BUD PL_GBUD, plus PL_SPRITE, PL_BAND, PL_READY */
extern unsigned char plant_col[PLANTS], plant_row[PLANTS], plant_age[PLANTS], plant_side[PLANTS];
extern unsigned int  plant_life[PLANTS];
unsigned char __fastcall__ plant_add(unsigned char col, unsigned char row, unsigned char what);
void __fastcall__ plant_cut(unsigned char slot);
unsigned char __fastcall__ plant_at(unsigned char col, unsigned char row);              /* slot + 1, or 0 */

/* ---- Pickups. Owner: special.c ---- */
extern unsigned char pick_kind[PICKUPS], pick_y[PICKUPS], pick_t[PICKUPS];
extern unsigned int  pick_x[PICKUPS];

/* ---- The boss band. Engine owns the scroll, the lookups and the tiles; boss.c only moves it ---- */
#define BAND_COLS 8          /* column 0 and 7 are the open air beside the machine */
#define BAND_ROWS 5          /* r2 to r6 */
extern unsigned char band_on;                    /* 0 off, 1 on, 2 shows the empty half */
extern int           band_x;                     /* world x of column 1's left edge; may be negative */
extern signed char   band_dx;                    /* pixels moved this frame; hero_step adds it when hero_on_band */
extern unsigned char band_map[BAND_COLS * BAND_ROWS];    /* loaded from the arena map's [band] */
void __fastcall__ band_set(unsigned char col, unsigned char row, unsigned char block);  /* map and picture */

/* ---- Bits, loading, counters ---- */
void __fastcall__ fx_add(unsigned char kind, unsigned int x, unsigned char y);
void __fastcall__ stage_load(unsigned char stage, unsigned char gate);   /* screen off. gate 0: start; GATE_BOSS: the arena */
extern unsigned char drop_part[4], seed_gone;    /* P. play.mjs reads the change from frame to frame */
```

An arena file for a machine has a `[band]` part of 5 lines of 8 characters after `[arena]`. The converter puts its tiles into the packed picture at x 80 and blanks the rest of the band in both halves. **Nobody blanks anything at run time.**

**Special things and who builds each** (all in `special.c`, Gameplay, unless noted):

| Thing | Hook |
|---|---|
| Wind | Sets `shot_push` and an addition to Tansy's and enemies' speed in the air. The washing shows it: `scroll.s` (Engine) runs the bank clock at double speed while `gust` is set |
| Washing line | One-way block, sub-kind 0. After 40 frames of standing on it the block becomes its sagging version, 4 pixels lower, for as long as she stands there. Collision of the lower top: `collide.s`, Engine |
| Sheet | Sub-kind 1. Sets `hero_hidden` |
| Moving kite | An enemy slot with the flags "flies", "safe to touch", "can be stood on". Riding: `foemove.s`, Engine |
| Statue | A thing. Falls in 24 frames as sprites, then two `map_set` calls: rubble and a crack |
| Crack | Sub-kind 2, soft ground. Made by `map_set` when a Rolly's weight or a knocked seed meets baize |
| Checkpoint and boss gate | Sub-kinds 3 and 4. `main.c` |
| Quilt Barn | Counts the eight beds from the `quilt` thing's column; at eight starts the palette cycle, wakes the cat with one `map_set`, sends `$18` |

**Tile numbers** are in 5.6, **block numbers** in 7.5.

**Art to engine (`src/gen_bg.h`, `gen_spr.h`).** For each stage and each arena: `CHR_*` bank numbers from the build, frame counts and rates, far picture and hem as packed screens, palettes and cycles. For sprites: `PIC_*` numbers, one table of pointers for shared pictures and one per stage, `pic_page[]` for Tansy's page by pose, `foe_pal[]` (the table in 4.5).

**Sound (`src/sound.h`).** `snd_init`, `snd_update`, `music_play(song)`, `sfx_play(id)`, `snd_pause(on)`. The song reader sits in `FIXED` and reads far bank 2 in place.

### 12.3 Order of work

| Step | Who | Done when |
|---|---|---|
| 0 | Lead | **Entry condition:** `pc_fx` and the `FX_*` names are in the template (they are in its working copy today). If they are late, a `pc_fx` that does nothing goes into `main.c` and is noted. Then: `new-game --template nes-mmc3`, `engine.h` complete, every module as an empty function, `notes/`, `game.json`. The build and the run `boot` pass |
| 1a | Engine; Gameplay | **Engine:** `make-data.mjs`, the grey stage (176 blocks, stage 1's beats in plain tiles), scrolling both ways with all bands, `map_set`, collision, `reach.mjs`. **Gameplay:** Tansy in `hero.c`, leaves and buds in `plants.c`, and the recorder `play.mjs`. Gate: `first-20-seconds`, `wall-needs-leaf`, `wall-leaf`, `bud`, `scroll-edge` pass in grey |
| 1b | Engine | Shots, drawing with line counting, dummy enemies, `profile.mjs`. **Gate: the heavy frame of 7.8 measures 23,500 or less without thinking; the measured table replaces the estimates in 7.8** |
| 1, at the same time | Scene art; Sprite art; Sound | **Outline sheet first:** the ten enemies and Tansy as plain shapes. Then three pictures of stage 1 made of **real converted tiles** within the tables of 5.6: the first screen, the Quilt Barn, the arena with Flatfoot; one frame of Tansy and one each of a red, a blue and a sandstone enemy on them. **Stop: the lead looks at these pictures and decides. No other art is drawn before that.** Sound: the engine, the effects and `SONG_TERRACES` |
| 2 | Gameplay, Engine | Stage 1 complete in grey: five enemies, Old Flatfoot, gates, results. The masher script of 4.3 decides `PLANT_RULE`. Lengths are measured and section 1 is corrected. **Stop: the lead judges by scripted play and stills.** Is there a choice in at least five places? Does each scripted player (planned path, masher, idle, careful) end where it should? If the leaf adds nothing, the design changes here, before content |
| 3 | All | Stage 1 finished with art and sound, in the look the lead accepted. Every run that touches it passes, drop limits included. **This is a game that could be shown.** The owner's playtest is asked for and listed as open; work goes on |
| 4 | Scene art, Sprite art, Gameplay, Engine | Stage 2 with the Bellows Kite, to the end. Then stage 3 with the Baron. One stage at a time is joined and passes before the next. Title, logo, cards and ending pictures are drawn beside stage 3 |
| 5 | Gameplay, lead | Story, ending, cheats, cues, effects, cover, package. `win` passes |
| 6 | Lead | Full gates, Mesen, tuning, "As built". Open: the owner's playtest, WIPO, itch.io's search box |

If the work is cut off after step 3, stage 1 with title and results is a playable game. If it is cut off within step 4, the last joined stage is the end of it: `data/game.txt` lists only the stages that are finished, and the ending follows the last one.

### 12.4 Risks

| Risk | Sign | Fallback |
|---|---|---|
| **The leaf is not a choice**: players climb everything by mashing, or get stuck | The masher passes; `reach.mjs` finds a dead end | `PLANT_RULE 1`; more hard walls (one character in a stage file); 3 plants, 6 seconds of life |
| **Processor time runs out** | Over 23,500 in step 1b, or any frame over 26,000 at step 3 | The priced list in 7.8 |
| **The scenes still look simple** | The stills of step 1; the lead compares them with a still of Knuckle Lantern | Fewer kinds of wall per stage, more tiles for motifs (soft and hard walls share fills, only the marks differ: about 10 tiles). Two set pieces a stage instead of three |
| The home program does not fit (25.9 KB on paper) | Under 4 KB free at step 3 | The four fallbacks in 7.9, each checked in bytes |
| Printed cloth on a light backdrop looks pale, or Tansy is lost on it | The still in step 1 | The no-black rule makes room: darken BG 1 and BG 2 by one step, thicken the ink line to 2 pixels on the underside |
| Crowded lines flicker too much | The drop limits; `crowd` looked at frame by frame | Stage files: at most 2 enemies on one floor |
| A moving machine shows a torn line, or a leaf on it drifts | Arena stills at lines 83 and 191; run `boss-3` | The carriage stands still and moves in jumps between two places. Flatfoot as sprites 5 wide |
| Shooting down in the air is not found | Playtest | Old Flatfoot's own bud comes after 300 frames instead of 600; a second painted board in the arena |
| Someone says it looks like another game | - | The steps in ORIGINALITY.md. Most likely about plants on a lawn: 11.1 lists what to stay clear of |

## 13. Roadmap

| Version | Idea |
|---|---|
| 1.0.x | What the first playtests ask for. Numbers only, no new art |
| 1.1 | **The Mill Race** 水车渠, between stages 1 and 2. Noon, a canal. Wheel paddles to ride, lilies that sink after 40 frames; a leaf over water is often the only step. New enemies: Dibber (a peg that stabs up from soft soil and spears the plant above it) and Hosey (a hose on a tap that aims in five directions; its jet makes plants last). Boss: Gulp the Dredger, a bucket-chain boat; its mud makes stone posts soft |
| 1.2 | **The Glasshouse** 玻璃房, before the Great Lawn. High sun, a roof, hard tile with a few soft baskets. A bed in sunlight grows double-size plants. The glass bell in its new form: no eyes, never opens, traps plants; a leaf it covers grows huge, lifts it off and shows the machine beneath. Boss: Auntie Boiler, three valves at three heights |
| 1.3 | **Hard rows**: a second set of `things` lists for the same maps, after the ending. A few hundred bytes a stage |
| Later | Seeds that react to each other. Hanging vines from ceilings. A second player as Tansy's brother, if the processor reserve is still there |

**What each new stage needs (estimates):**

| Room | One new stage | Free after 1.0, on paper |
|---|---|---|
| Tiles | 32 KB | 123 KB: enough for both |
| Home program | 1.3 KB for its enemies and boss | 2.9 KB up to the tenth-free line: enough for both, just |
| Far banks | 3.0 KB for its block, 1.9 for its arena | 5.4 KB, but in four pieces of 2.0, 1.2, 1.4 and 0.8 |

The far banks are the tight one. 1.1 fits only if the real stage blocks come out about a tenth under their limit and the arenas are moved between banks. 1.2 needs packed stage blocks or another place for the songs. That is a decision for then, and the sizes in "As built" will settle it.

What is already ready for them: the number and order of stages come from `data/game.txt`; block sub-kinds 5 to 7, property bit 6, the `roof` flag and effect codes 19 and 20 are kept free; `band_*` serves any machine up to 6 blocks wide.

## 14. Points not taken

Everything else the critique asked for is in the sections above. These four were done differently.

| Point | What is done instead, and why |
|---|---|
| Two play banks a stage that swap at a narrow point | The font moved out of slot 0 into the strip's own bank, which doubles the still tiles of the play area (64 to 128) for 2 KB and no extra split. A swap point would need about 25 columns with no motif in view, which is exactly the plain stretch the owner complained about. Arenas do have their own banks |
| Fixed addresses for the published variables | They have fixed **labels**. The build already writes a label file, so the recorder finds them there. Pinned addresses would need a change to the linker file |
| Only a tapped or aimed shot plants | It was built as a switch that started off, because the first leaf is found by a player who holds B at a wall. A script that only mashes buttons then passed stage 1, so it is on |
| Boss code as an overlay | It was not planned, but the program did not fit. The code of each stage and of the cards now takes turns in work RAM; section 15 has it |

## 15. As built (2026-12-25)

Everything in sections 1 to 9 that is not named here was built as written. Numbers a player feels are in `src/tune.h` and `data/*.txt`; those files are right, not the "start" values above.

**The program is bigger than planned, so its parts take turns.** The code of the story cards and of the three stages waits in the data banks. One piece at a time is copied to `$6000`, with the screen off, whenever a card, a stage, a gate or an arena opens (`src/over.h`, `src/over.s`). For this `cfg/mmc3.cfg` differs from the template: a region of 3,584 bytes and 48 bytes of zero page that four segments share. The fallbacks of 7.9 were not needed.

| Room | Left |
|---|---|
| Home program (tables and code) | 2,332 bytes in 1.1. `data/` may take 906 of them; the data banks are full |
| The shared region: cards, stage 1, stage 2, stage 3 | 974, 1,552, 4 and 57 of 3,584 |
| Work RAM, main memory, zero page | 285, 241 and 85 |
| Data banks 0 to 3 | 105, 143, 67 and 104 |
| Bank 4, the live solids | 4,464 of 8,192. Banks 5 to 11 are empty |

A fourth stage fits only with packed stage maps or on a bigger board: the roadmap's reckoning in section 13 is too hopeful.

**Rules that ended differently**

| Section | As built |
|---|---|
| 4.3 | `PLANT_RULE` is 1: only the first seed of a press takes root. With 0 a script that only mashed buttons passed stage 1 |
| 4.7, Flatfoot | He throws Tansy 72 pixels, not 48: his deck is 64 wide |
| 4.7, Kite | Pegs fall at fixed places of its way. Its first swoop is aimed at her if she stands on the ground |
| 4.7, Baron | He turns 80 pixels after she has got past him. The front wheels of the carriage tear the first soft ground when it falls apart, so that ground never depends on her aim. A bud that he steps on is gone |
| 4.6, stage 3 | One checkpoint. Columns 17, 18 and 75 are torn from the start, and a second Rolly comes if the first is lost, so nobody can be stuck before a wall |
| 5.3 | Colours are in `art/palettes.mjs` |
| 5.6 | Tile numbers follow the scene files, not the tables |
| 7.4 | `src/story.c`, `special1.c`, `flatfoot.c`; `foes2.c`, `special2.c`, `kite.c`; `turf.s`, `statue.s`, `special3.c`, `thebaron.s` are the four pieces. Stage 3 is in assembly because C did not fit |
| 7.7 | A ridden kite is 4 sprites wide on 8 lines |
| 4.7, Flatfoot | Pressed between him and the edge of the picture, she loses a heart and is thrown over him |
| 9.2 | The runs are the files in `test/plays`. `win` is called `whole-game`. `win-millet` still picks up the tin that Flatfoot drops. `soak` was run outside the package: 44 runs of 7,200 frames of random play from every start, with no fault left |

**Measured**

| What | Result | Plan |
|---|---|---|
| Stage 1 with its machine, scripted | 0:58 | |
| Stage 2 with the Kite, scripted | 1:40 | |
| Stage 3 with the Baron, scripted | 1:43, all 24 beds | |
| Bosses alone, scripted | Flatfoot 0:14, Kite 0:23 (0:44 without a plant), Baron 0:26 | 0:15 to 0:25 |
| The whole game in one go, scripted | no lost try, no cheat, 40 of 112 beds; 4:20 on the game's clock, 5 minutes from title to title | 5 to 7 minutes |
| Busiest frame of a stage, boss or whole-game run | 24,174 cycles (`stage-3`) | 26,000 |
| Sprites on a line | 8 at most, in every run | 8 |
| Late frames | none, in every run | none |
| Pits in stage 2 | 24% of its columns | 30% |

**Not proven:** that a player can open all 48 beds of stage 2 in one go. How long a person needs, and everything else in 9.2 that only a person can judge.

## 16. Live solids (version 1.1, 2026-12-26)

PocketCart has a chip that draws a solid from any angle into the tiles of the game and lists the sprites that show it. Version 1.1 uses it. The rule of this section: **a solid only shows what the game has already worked out.** Nothing in the rules reads one, so speeds, hit boxes, timing and every recorded button press are those of 1.0. Without the chip, `solids_open` leaves `live` at 0 and `draw.s` draws the pictures of 1.0.

**What is live**

| Solid | Poses | When |
|---|---|---|
| `tansy-big` | 5 | On the title: looks to both sides, waves, goes once round |
| `tansy`, `tansy-rolls`, `tansy-popper` | 29, 1, 5 | She turns on her heel, somersaults, leaves the ground, lands, is thrown, is hurt, cheers, or waits for a while and looks at you |
| The ten enemies | 5 to 21 | Always. They glide round when they turn; beaten, they fly off, turn over and crumble |
| `kite`, which she rides | 4 | Always; it hangs under her feet |
| `cart-body`, `cart-drums`, `seat` | 16, 8, 7 | Old Flatfoot. He turns a little where he goes, his clock runs, and from half his health on he is cracked and dented |
| `kite-boss` | 38 | The Bellows Kite. It looks at her and turns over when it falls |
| `baron`, `blades` | 24, 1 | On the carriage and on foot he faces her; his knives come round the front |
| `chunk`, `leg-piece`, `wheel-piece`, `canopy-piece`, `crown-piece` | 1 each | What flies off the three machines |

**What stays flat, and why**

- **Tansy while she stands, runs, ducks or shoots.** At her size the drawing has the clearer profile, and she is on screen all the time. Her solid is grown from that drawing and is the same pixel for pixel when it is seen from the side, so the change between the two does not show.
- **The faces on Old Flatfoot's drums stay upright.** They are worn into the stone by design (4.7); only the iron lugs of the rim go round, as in 1.0.
- **The Baron's carriage.** It is the background band of the arena, seen face on, and leaves grow on its dirty side.
- **Berries, stars, tins, gourds, hats, pegs, drops and flags.** They are 8 pixels wide; a turn does not read at that size. Crates are blocks of the background.
- **Grass, dust, rope and puffs** have no solid shape.

**Where it is.** `art/stacks.mjs` lists the channels and the models, `art/solid-*.mjs` hold the shapes, and `src/solids.s` counts both in that order. The code did not fit beside the rest, so the program has 128 KB: the home banks are 12 to 15, bank 4 holds `solids.s`, which runs at `$8000` for the length of a call, and banks 5 to 11 are empty. That is the second reason why `cfg/mmc3.cfg` differs from the template.

**Rules for a solid**

- A new angle is a new picture to draw. Enemies turn in steps of 4 of 256, large solids take a new angle at most every second frame, and the first machine's body and drums take turns.
- The tilt of a model is at least 0.2. The `TIP` of -8 takes it back, so that a solid grown from a drawing shows that drawing.
- A solid gives way like a picture (7.7). With what was drawn before it, it never makes more than 8 sprites on a line; the wrecks come after everything that matters.
- `bg-s1-room` is empty from tile `$40` on: the machine of stage 1 is drawn there.

**Measured** in Mesen, with `profile.mjs <run> --chip --lists`, which answers as the chip with the lists that the chip gives. The figures for pictures are of the same ROM without the chip.

| Run | Busiest frame, solids | Busiest frame, pictures | Most sprites, solids and pictures | Small things that gave way, solids and pictures |
|---|---|---|---|---|
| `boss-1` | 21,541 | 19,066 | 27 and 22 | 12 and 1 |
| `boss-2` | 24,887 | 22,592 | 45 and 40 | 310 and 303 |
| `boss-3` | 25,808 | 22,183 | 55 and 41 | 371 and 195 |
| `stage-2` | 24,866 | 22,565 | 45 and 40 | 780 and 494 |
| `stage-3` | 26,682 | 24,225 | 55 and 41 | 1,249 and 509 |
| `crowd` | 23,317 | 18,715 | 44 and 32 | 880 and 293 |
| `whole-game` | 28,481 | 23,783 | 56 and 42 | 2,403 and 1,151 |

No late frame in any of them. The 28,481 is one single frame, the one in which the Baron's carriage breaks apart; the gate is 28,500 and a frame has 29,780. The next change to that moment should take something away first.

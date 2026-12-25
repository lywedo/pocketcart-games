# Emberpot (小炉守月): spec for 1.0 and 1.1

Status: this is the design that version 1.0 was built from. All 18 stages are in the ROM. Version 1.1 changes no rule: it lets PocketCart draw the pot, most of the enemies, the Cat's paw and tail and the large pictures of some cards as solids that turn (section 5.8). Game id `emberpot`, template `nes-mmc3`. Numbers marked "estimate" were not measured. The enemy, Cat, wave and score numbers here are where tuning started; the ones in the game are in `src/tune.c` and `levels/`.

**1.0 is three finished dishes:** 18 stages, 3 Cat fights, 8 enemies, an ending. What comes later is in section 10.

Words used here: a **cell** is a square of 16 by 16 pixels. The **field** is 14 cells wide and 12 tall. The **pot** is the player. A **jar** is one of the three things you guard. A **dish** is a world of six stages.

**Files beside this one.**

| File | What |
|---|---|
| `src/core.h`, `src/scene.h`, `src/sound.h`, `src/gfx_spr.h`, `src/game.h` | The contracts between builders. Section 12.2 says what every name means |
| `src/tune.h`, `src/tune.c` | Every number of the rules, and the layout of the tables |
| `levels/*.txt` | The 18 stage files. `1-1`, `1-6` and `2-3` came first, as examples: the first stage, a Cat stage, a stage with streams |

## 1. The game in five lines

1. **Goal.** You are a small fire-pot on wheels on a painted dish. Keep three sleeping moon jars from being carried off the edge.
2. **You win a stage** when every wave is beaten and at least one jar is left. You win the game after 18 stages on 3 dishes. The sixth stage of each dish is a visit from the Cat.
3. **You lose a stage** when the last jar goes over the edge, or when the pot breaks with no mends left. You can try the same stage again at once.
4. **One rule makes it new:** one ember bakes clay into porcelain, a second cracks it, a third smashes it. Your one gun is also your building tool.
5. **Length.** A script needs about 11 minutes for all 18 stages. For a person, 50 to 90 seconds a stage and 35 to 50 minutes for a first full run are estimates until somebody has played. One dish is one sitting.

## 2. Controls

| Button | Action |
|---|---|
| D-pad | Roll in four directions. The pot turns at once and lines itself up with the grid |
| B | Fire an ember. Hold to keep firing. With a jar on the lid: a dull puff, no ember |
| A, facing wet clay | Scoop it up (at most 5 lumps) |
| A, facing open floor | Set a lump down as a wet clay wall |
| A, facing a cracked wall | Press a lump into it: it is whole porcelain again |
| A, facing a jar on its stand | Lift the jar onto the lid |
| A, with a jar on the lid, facing open floor | Set the jar down. This cell is now its home |
| Start | Start; pause |
| Select | On the title: enter a potter's mark. In play: nothing |

**The first 20 seconds of stage 1-1.** The map is `levels/1-1.txt`. The pot stands in a short lane between two rows of clay. A single clay cell plugs the lane in front of it. The gate is at the other end.

| Second | What happens | What it teaches |
|---|---|---|
| 0 to 3 | The pot faces left, straight at the plug. The message line says `B: FIRE   A: CLAY` | The two buttons |
| 3 to 6 | The first B bakes the plug white with a "tink"; the second cracks it; the third smashes it | The main rule |
| 5 | A beetle climbs over the rim at the far end of the lane | Where danger comes from |
| 6 to 10 | The lane is open, so the beetle takes it. It rolls over the shards (1 damage) and into the line of fire | What the three shots were for |
| 10 to 14 | One more ember beats it. Wave 1 is over | Fighting |
| 14 to 20 | Clay lies on both sides of the lane. A press of A lifts it, another sets it down | Building |

This was checked with a small model of the distance map (7.5). With the plug smashed, the way through the lane costs 12 and the way round costs 13, so the beetle takes the lane. With the plug only baked or cracked, it goes round. So the player can also see that baking a wall **sends an enemy another way**.

**The other half of the rule, within the first minute.** Wave 3 of 1-1 starts with one seed cricket at gate 2. Between it and the jars stands one wall that is already porcelain. The cricket lines up, spits, the seed comes straight back and beats it. The message line says `RETURN!`. This happens without any help from the player. The ants follow three seconds later.

If no A press came by second 20, the message line blinks `A: TAKE OR SET CLAY` once, in 1-1 and 1-2 only. Moving jars is not taught in 1-1. The card of 1-3 says `A AT A JAR: CARRY IT`, because moths make it useful there.

**Feel.**
- When the pot is up to 6 pixels off a gap, it slides into line at 2 pixels a frame instead of stopping.
- A press of A or B is remembered for 6 frames.
- Setting clay or a jar on a cell with an enemy in it does nothing and keeps what you hold.

## 3. Screens and flow

```
title -> (Select: potter's mark) -> dish card -> stage card -> play -> stage result -> next stage card
                                                   |  ^                      \-> after stage 6: dish card
                                                 pause                         \-> after 3-6: ending -> title
                                                   play -> lost card -> same stage (Start) or title (B)
```

| Screen | Content |
|---|---|
| Title | A porcelain plate fills the screen. The name is brushed on it, with 小炉守月 as four hand-drawn characters. The pot rolls around the rim. `PRESS START`, one line of controls, `LINK EXTRAS ON` when Link is there |
| Potter's mark | Four boxes, eight brush symbols. **Every stage from 1-2 on has its own mark** (17 marks, 34 bytes). Any two differ in at least two boxes, so one slip never opens a wrong stage |
| Dish card | The new dish as a picture, its name, one or two lines of story |
| Stage card | `2-3  RING OF WATER`, its mark, small pictures of the enemies that will come. 90 frames, or a press |
| Play | The message line on top, the field below |
| Between waves | 4 seconds of calm. Arrows blink at the gates of the next wave. The message line shows `NEXT` and up to three enemy pictures |
| Pause | The message line says `PAUSE`; the field stays visible, because this is a game of planning. Silence |
| Stage result | The jars hop one by one and count points; the rim for this stage: clay (1 jar), glazed (2), gold (3 jars, pot never broken). Under 4 seconds, and a press skips it |
| Lost card | `THE LAST JAR IS GONE` or `THE POT IS IN PIECES`, the stage's name and mark, `START: AGAIN   B: TITLE`. A retry gives 3 mends and score 0 and takes under 1 second |
| Ending | After 3-6. Three pictures: dawn at the workshop window; the potter opens the kiln; the Cat asleep around the three jars. Final score and the number of gold rims |

On PocketCart the title, the stage card, the stage result and the lost card each show one large object that turns (1.1, section 5.8). The texts, the times and the buttons are the same.

**Story, told only on cards.** The potter is asleep. Three unglazed moon jars must last until the morning firing. At night the bugs, the wind-up toys from the box and the Cat all want them. The small fire-pot from under the bench rolls out to keep watch.

## 4. Content

### 4.1 The field and the ground

Enemies enter through **gates**: chipped places at any of the four edges, up to six in a stage. The jars' stand is somewhere else in almost every stage.

| Ground | What it does | Pot | Walkers | Ember | Enemy seed | Owner in code |
|---|---|---|---|---|---|---|
| Wet clay | A soft wall. A scoops it | Blocked | Chew through | Bakes it | Seed and clay are both gone | `shots.s`, `move.s`, scoop in `pot.c` |
| Baked porcelain | A hard wall. **Sends an enemy seed straight back**; each bounce cracks it | Blocked | Chew slowly | Cracks it | Bounces back; 2 damage to an enemy | `shots.s`, `move.s` |
| Cracked porcelain | One more hit breaks it. A lump mends it | Blocked | Chew | Smashes it | Smashes it | The same |
| Shards | What a smashed wall leaves, for 8 seconds. The first walker to cross takes 1 damage and uses them up | Rolls over | 1 damage | Passes | Passes | Timers and the hit: `move.s`; the damage: `foes.c` |
| Kiln brick | Never breaks. Used sparingly, never as a frame | Blocked | Go round | Stops | Stops | `shots.s` |
| Slant tile | A polished tile on edge. Turns any shot by 90 degrees, then flips to the other slant | Blocked | Go round | Turns | Turns | `shots.s` |
| Slip stream | Liquid glaze that flows. Carries the pot and every enemy that moves 0.5 pixel a frame along its arrow. An enemy that rests or aims stays where it is | Carried | Carried | Passes | Passes | `move.s` |
| Kiln vent | 3 seconds of rest, a 1 second warning glow, 1 second of steam. Steam hurts anyone in it and bakes wet clay next to it | Hurt | Hurt | Passes | Passes | `wave.c`, `vents_update` |
| Glaze pot | An unbaked pot. Three embers bake it (4.4) | Blocked until ready | Smash it | Bakes it | Smashes it | Touch: Core; states: `pot.c`, `glazes_update` |

At most 9 vents and 8 patches of shards are timed at once; a ninth patch replaces the oldest. A gate is plain floor that cannot be built on. No forest to hide in, no ice, no water that stops wheels: those are the genre's old set, and this game does without them.

### 4.2 The jars

A stage starts with 3 jars on a stand of 2 by 2 cells. The fourth cell of the stand is its foot. The jars are not only a target. They have two rules of their own.

**A jar's home is where you put it.** You can lift a jar onto the lid and set it down on any open floor cell except a gate. That cell becomes a stand of one, with a little cloth under it. So you can move the point you defend, split the jars up, or bring them nearer to the clay. The price: while a jar is on the lid the pot cannot fire and holds no clay in front, and a hit makes it drop the jar.

**A jar that is hit by an ember wakes up and shines.**
- It shines for 5 seconds. Everything within 24 pixels of it, on both axes, moves at half speed, the pot too. Then it sleeps soundly for 10 seconds and cannot be woken.
- Only one jar shines at a time. Waking another ends the first.
- On the stand this makes a slow ring round your jars at the moment you choose.
- **On a thief's back it slows the thief.** An ember that hits a thief with a jar hurts the thief **and** wakes the jar. A beetle already carries at half speed; now it crawls at a quarter.
- Embers never break a jar.

**Theft.**
- A **thief** that reaches a cell next to a jar lifts it, turns round and carries it to the nearest gate at half its normal speed.
- Beat the thief and the jar drops where it stood. Roll over a loose jar and it hops home by itself: +200 points. If its home cell is built over or taken, it goes to the nearest free stand cell, then to the nearest free floor.
- **Loose jars are goals too.** Thieves go for the nearest jar, on a stand or on the floor, because the distance map counts from every jar.
- A jar carried over the edge is gone for this stage.
- A **breaker** or a seed that reaches a jar knocks it off. It lies on the nearest free floor cell and is not lost yet.
- When every jar is on somebody's back, a walker without one turns to the nearest gate and leaves. It gives no points and counts as beaten.
- The next stage always starts with 3 jars.

**No wave can stall: the restless rule.** 40 seconds after the last enemy of a wave came in, everyone still there turns restless. Breakers and crickets now act as thieves. So a wave always ends, and hiding does not work.

### 4.3 The pot

| What | Starting number |
|---|---|
| Speed | 1.25 pixels a frame (20/16) |
| Body for touching things | 12 by 12 pixels in a 16 by 16 picture |
| Embers | 4 pixels a frame, at most 2 in flight, 12 frames between shots, 1 damage |
| Chips it can take | 2. A touch or a seed costs one; then 60 frames of safety |
| Lumps carried | At most 5. A stage's file says how many it starts with. Every fifth beaten enemy leaves one |
| Mends | 3 at the start, 1 more for each dish and for every 20,000 points, at most 9 |

**Mended with gold (金缮).** When the last chip goes, the pot bursts. If there is a mend left, the pieces roll together beside the stand after 90 frames, joined with gold. For 5 seconds the mended pot glows: it cannot be hurt, and its embers go through enemies. The gold seams stay visible until the stage ends. Breaking is a setback with a comeback in it.

### 4.4 Glazes (the power-ups)

Nothing falls from the sky and no flashing enemy carries a prize. A stage has 0 to 2 **glaze pots** at fixed places. You bake one with three embers (raw, warm, ready), then roll over it. While you do that you are not guarding. Walkers that pass smash it. A new raw pot appears in the same place 25 seconds after the old one was used or broken.

| Glaze | Effect | Lasts |
|---|---|---|
| Ox-red 红釉 | 4 embers in flight, 7 frames apart | 15 s |
| Oil-black 黑釉 | Heavy embers: 2 damage, and one ember smashes any clay or porcelain | 15 s |
| Ice-crack 冰裂釉 | The whole dish turns pale and its crackle lines go white; every enemy moves at half speed. This is a change of colours only (`LOOK_ICE`), so it costs one palette write | 6 s |
| Moon-white 月白釉 | Brings back one lost jar. If none is lost: +1 mend | At once |

One timed glaze at a time; a new one replaces it. The pot's own colours change with the glaze.

### 4.5 Enemies

"Chew" is the number of frames to break wet clay / baked / cracked; "none" means it goes round. Speed is in sixteenths of a pixel a frame at heat 0. "Line" is sprites on one screen line.

| Letter | Enemy | Look in one line | Behaviour | Health | Speed | Chew | Line | Points |
|---|---|---|---|---|---|---|---|---|
| A | Dust ant 尘蚁 | Tiny, three dark beads and thin legs | Comes in files of 3 to 6, 20 frames apart. Thief, and very slow with a jar | 1 | 10 | 60/180/60 | 1 | 20 |
| B | Roller beetle 滚甲虫 | A round red dome with one pale stripe | Walks to the jars and rams walls in its way. Thief. The everyday enemy | 2 | 12 | 30/60/30 | 2 | 50 |
| O | Lamp moth 灯蛾 | Wide brass wings, a thin body, always flapping | Flies over everything on a wavy line. Thief: the walls do not help you | 1 | 9 | none | 2 | 60 |
| M | Key mouse 发条鼠 | A long low wedge with a big turning key on its back | Dashes for 48 frames, then stands and winds for 50. Bursts through wet clay, stops dead at porcelain. Thief | 1 | 32 | burst/none/burst | 2 | 80 |
| S | Shellback 背壶蜗牛 | A tall spiral shell, higher than it is wide, two eye stalks | Very slow. Embers do nothing to the shell; only the head can be hurt, so you must be in front of it. Breaker | 3 | 5 | 40/90/40 | 2 | 100 |
| F | Tin frog 铁皮蛙 | A squat square toy, two huge eyes on top, legs folded wide | Hops two cells, over one wall, then rests 50 frames. Squashes wet clay it lands on. Thief: swallows the jar | 2 | hop | none, lands | 2 | 80 |
| C | Seed cricket 弹籽蟋蟀 | Thin, two high knees and long feelers, like a bent wire | Keeps five cells away, lines up with the pot or a jar, raises its head for 36 frames, spits a seed at 2.5 pixels a frame | 2 | 10 | 60/none/60 | 2 | 100 |
| K | Pincer 夹子蟹 | Wide and flat, two big raised claws, three sprites across | Fast sideways, slow up and down. Raises a claw for 40 frames, then breaks any wall except brick with one snap. Breaker | 4 | 16 / 6 | 40/40/40 | 3 | 150 |

- An enemy beaten by its own seed coming back gives double points, and the message line says `RETURN!`.
- Walkers follow the distance map (7.5), in which a wall costs extra steps. When two ways differ by no more than one step, a walker takes the one whose row holds fewer big enemies. That spreads a crowd, and sprites.
- **In the field at once: 5 big enemies and 3 ants.** The wave waits at the gate when it is full. The measurement in step 1 may raise this to 6 and 4 (7.7).

**Which numbers the grey box settles first, in this order.** Each depends on the ones before it, so do not tune out of order: 1. pot speed; 2. ember speed and gap; 3. shots to open a wall; 4. beetle speed; 5. a thief's speed with a jar; 6. chew times; 7. how long an awake jar shines. Everything else waits for step 3.

**Heat.** Each stage has a heat from 0 to 9. One table turns it into numbers:

| Heat | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 |
|---|---|---|---|---|---|---|---|---|---|---|
| Speed, sixteenths of the normal | 16 | 16 | 17 | 18 | 18 | 19 | 20 | 20 | 21 | 22 |
| Frames between two entries | 90 | 80 | 75 | 70 | 64 | 60 | 56 | 52 | 48 | 44 |
| Cricket's wait between shots | 150 | 140 | 130 | 120 | 110 | 100 | 90 | 85 | 80 | 75 |

### 4.6 The 18 stages

In "Waves", a slash starts a new wave and `B3` means three roller beetles. "Set" is the enemy sprite set (5.5).

**Dish 1: The Cobalt Plate 青花盘.** It teaches the basic rule.

| Stage | Name | What is different | Gates | Waves | Enemies | Heat | Picture | Set |
|---|---|---|---|---|---|---|---|---|
| 1-1 | First Firing | One wall to open, a lane, one cricket that beats itself | W N | B1 / B2 / C1 A3 | 7 | 0 | a: a carp | 0 |
| 1-2 | Two Doors | The jars sit between two openings of three cells; there is clay to fill one of them | W E | A4 / B2 A3 / B3 | 12 | 0 | a | 0 |
| 1-3 | Lamp Moths | High walls that moths ignore. The card teaches carrying a jar | N E | O2 / B2 O2 / O3 A4 | 13 | 1 | b: a fisher's boat | 0 |
| 1-4 | On the Slant | The first slant tiles; crickets in earnest: bake a wall and let the seeds go home | W N E | C1 B1 / C2 A4 / C2 B3 | 13 | 1 | b | 0 |
| 1-5 | The Carp Pool | Almost no walls: the wide picture and the first glaze pot (ox-red) | N S E W | B3 / O3 A4 / C2 B3 A3 | 18 | 2 | c: carp and waves, wide | 0 |
| 1-6 | The Paw | The Cat, one paw | W E | see 4.7 | | 1 | cat | 0 |

**Dish 2: The Celadon Pond 青瓷池.** Streams.

| Stage | Name | What is different | Gates | Waves | Enemies | Heat | Picture | Set |
|---|---|---|---|---|---|---|---|---|
| 2-1 | Slip Stream | One long stream runs from the gate to the jars; ants ride it | W E | A5 / B3 A4 / B3 O3 | 18 | 2 | a: ducks and lotus | 1 |
| 2-2 | Wound Tight | Long straight lanes and key mice; porcelain stops them dead | N S | M2 / M2 A4 / M3 B2 | 13 | 2 | a | 1 |
| 2-3 | Ring of Water | A square stream circles the stand; you ride it on patrol | N S E W | B3 / S1 A5 / M3 B3 | 15 | 3 | b: a heron | 1 |
| 2-4 | Slow and Sure | Shellbacks in narrow lanes; you have to get in front of them | W W E | S2 / S2 A5 / S3 C2 | 14 | 3 | b | 1 |
| 2-5 | Lotus Gate | Three rooms, two streams running against each other | N S E | M3 O2 / S2 C2 / B4 M3 A4 | 20 | 4 | c: a lotus pond, wide | 1 |
| 2-6 | The Tail | The Cat sweeps two whole rows with its tail | N S | see 4.7 | | 3 | cat | 0 |

**Dish 3: The Three-Colour Road 三彩道.** Vents.

| Stage | Name | What is different | Gates | Waves | Enemies | Heat | Picture | Set |
|---|---|---|---|---|---|---|---|---|
| 3-1 | Breathing Kiln | Three vents beside clay walls: the kiln bakes for you | W E | B4 / B3 A5 / C3 B3 | 18 | 4 | a: a horse | 2 |
| 3-2 | Tin Frogs | Rings of walls one cell thick, which frogs clear, so you need walls two thick | N S | F2 / F2 A5 / F3 C2 | 14 | 4 | a | 2 |
| 3-3 | The Brickyard | Mostly kiln brick, very little clay, four slant tiles: long bank shots | N W E | C3 / M2 B2 / C3 S2 | 12 | 5 | b: a loaded camel | 3 |
| 3-4 | Crab Road | One long winding road, two gates near its start, and the first pincers, who cut their own way | W N | B4 A4 / K1 B3 / K2 M3 A4 | 21 | 5 | b | 3 |
| 3-5 | Nine Vents | Nine vents in three rows blow in turn like a wave | N S E W | F3 O4 / K2 A4 / K1 C3 F2 B4 | 23 | 6 | c: a caravan, wide | 2 |
| 3-6 | Eyes in the Dark | The Cat's paw and its eyes. The last night | W E | see 4.7 | | 5 | cat | 0 |

231 enemies in the 15 ordinary stages. Every enemy appears in at least two stages. Each picture serves two stages; the second uses the other **tone**, a second set of 16 background colours (evening, then late night), so the pair does not look alike.

**Two stages drawn out** (the letters are in 7.9):

```
1-1 First Firing    2-3 Ring of Water
..........2...      ......1.......
..............      ..##......##..
..............      ..#..>>>>..#..
..........W...      .....^..v.....
.........#.#..      .p...^..v...p.
..#####.......      2....^SSv....3
1.....#P..SS..      .....^SSv.....
..#####...SS..      ..#..^..v..#..
..............      ..#..^..v..#..
...##.....#...      ..#..^<<<..#..
....#....##...      ..##......##..
..............      ....P..4......
```

### 4.7 The Cat

One character, three fights. A ginger house cat, much bigger than the dish. It is never hurt: it shakes its paw, looks offended and goes away.

**The paw is seen from above and always reaches in from the top edge.** So one drawing serves every fight and every column. An arm three cells wide joins it to the rim, so it never floats.

| Fight | Stage | What attacks | New habit | Hits to win |
|---|---|---|---|---|
| 1 | 1-6 | One paw | Marks 3 by 3 cells, slaps, rests | 8 |
| 2 | 2-6 | The tail, from the left or the right | Sweeps two whole rows; porcelain two cells thick stops it | 10 |
| 3 | 3-6 | The paw, and two eyes painted into the dark near the top of the field | The eyes look at the target first. One look in four is a bluff, and a bluff always blinks before it looks. From hit 7 on, two slaps in a row | 14 |

**States** (`cat_state`), with the start numbers of `cat_moves` for fights 1 / 2 / 3, in frames:

| State | What happens | Paw | Tail | Eyes |
|---|---|---|---|---|
| `CS_AWAY` | Nothing in view. The target is chosen: the pot, then a jar, in turn | 60 | 60 | 45 |
| `CS_LOOK` | Only fight 3: the pupils move to the target's column | - | - | 40 |
| `CS_MARK` | Four corner sprites blink round the cells that will be hit. `SFX_MARK` | 50 | 60 | 40 |
| `CS_REACH` | Paw: the arm comes down at 2 rows a frame, then the paw. At most 6 frames. Tail: 1 column every 4 frames | 2 | 4 | 2 |
| `CS_HOLD` | It lies there and can be hit | 70 | 50 | 60 |
| `CS_JERK` | It landed on shards: pose 1 (claws out), counts as 3 hits, then leaves | 20 | 20 | 20 |
| `CS_LEAVE` | The way back, with everything drawn again as it now is | 2 | 3 | 2 |

**What it does to what lies under it, on the frame the paw lands (or the tail enters a column):**

| Under it | Result |
|---|---|
| Wet clay | Gone |
| Baked porcelain | Cracked. A full column of two porcelain cells also takes one of the tail's two strengths; with none left it stops and holds |
| Cracked porcelain | Shards |
| Shards | Used up; `CS_JERK` |
| Kiln brick, slants, streams | Nothing changes. Cat maps have none under the paw's reach |
| The pot | Loses one chip |
| Enemies | Beaten, no points |
| A jar on a stand or on the floor | Shoved one cell: up for the paw, onward for the tail. A jar shoved over the edge is gone. A wall in the way breaks |

- **The arm does nothing.** Bugs and the pot roll over it, drawn on top. Only the paw and the tail hit.
- **The clever way to win** is to break your own porcelain where the paw will land.
- At every fourth hit the next group in the stage's wave list comes in, so there are lumps to earn. After the last group the list starts again. So a Cat stage never has more than 2 big enemies and 3 ants.
- Embers that reach any part of the Cat report `R_CAT`.

**How it is drawn.** All sizes are from a count, not from a drawing.

| Bank plan, for each half of the field (128 tiles) | Paw (1-6) | Tail (2-6) | Eyes (3-6) |
|---|---|---|---|
| Rim, still in Cat stages | 16 | 16 | 16 |
| Paw, 3 by 3 cells: outline, pads, one fur fill used many times | 30 | - | 30 |
| Arm, one row of 3 cells | 8 | - | 8 |
| Tail: body 8, tip right 16, tip left 16 | - | 40 | - |
| Eyes, open, upper half only | - | - | 16 |
| Painting left in the upper / lower half | 74 / 74 | 72 / 72 | 58 / 74 |

- There are two **poses**, not a clock: pose 0 calm, pose 1 claws out. A pose is a bank for each half, so 4 banks (8 KB) a fight. The painting has two versions too, so the painted fish flinch when the paw lands. This costs nothing.
- The eyes are in field row 1 (screen rows 6 and 7), never in the separator row. The pupils are 2 sprites. Closed eyes are the painting's own cells put back.
- **Stamp.** `field_row(cell, block)` draws up to 3 blocks side by side: 26 bytes of the picture queue. Two calls a frame, 52 bytes. The deepest slap is 10 rows of arm and paw above the last row: 6 frames.
- **Sweep.** One step of the tail is two calls: body, tip, tip in both rows. 14 columns take 56 frames.
- **Restore.** The same calls with block `0xFF` draw what the rules say now: a wall that broke under the paw comes back as shards.
- **The hit test.** Play fills one or two boxes of cells (`cover_`): the paw or tail, and the arm. `field_flush` leaves cells in a box alone. An ember that enters a box ends and reports `R_CAT`, before it meets the ground there.

### 4.8 Score

| For | Points |
|---|---|
| An enemy | See 4.5; double when beaten by its own seed, by shards or by steam |
| A jar brought back | 200 |
| Each jar left at the end of a stage | 500 |
| Each porcelain wall still standing | 10 |
| A gold rim (3 jars, pot never broken) | 1,000 |
| The Cat chased off | 3,000 |

The best score lasts until power off. There is no time bonus: slow and careful play is a good way to play.

### 4.9 The difficulty curve

- Each dish starts one step easier than the last one ended, so there is a breath every six stages.
- A new thing is shown alone in a safe place first, then mixed.

| Player | Goal |
|---|---|
| Does nothing | Loses 1-1 within 100 seconds |
| Beginner: shoots, never uses A | Clears dish 1 with at most 4 lost stages; stops somewhere in dish 3 |
| Good script | Clears each stage with 2 or 3 jars and at least 1 mend per dish left over |
| **Ring script:** builds porcelain all round the stand, stands inside, turns and fires | Must **not** win more than 2 of these 5 stages: 1-3, 1-5, 2-2, 3-2, 3-5. If it does, the safe plan is too strong: raise what walkers pay less for (chew of baked down to 40), or send moths and frogs earlier |

## 5. Art direction

### 5.1 The paragraph

You are looking straight down at a glazed dish that someone painted by hand, and the paint is alive. The ground is the glaze itself, white or jade or cream, with fine brushwork, pooled colour at the edges and a crackle that catches the light. A carp longer than eight wall blocks turns slowly under your wheels, a heron lifts one foot, waves run round the rim. Walls stand on the painting as real, small, thick objects with a lit top and a dark side: brown clay with thumb prints, then gleaming porcelain with its own blue border. The enemies are not painted at all: they are solid, glossy, warm-coloured bugs and tin toys that plainly do not belong on this dish. There is no sky, no horizon, no street, no neon, no scrolling and no human being.

### 5.2 Rules of style

1. The picture is seen from straight above. Objects show their top and 4 pixels of front side; light comes from the top left.
2. **An object's shadow lies inside its own cell:** the last 2 lines of its 16. No shadow falls on the next cell. So a wall never cuts a second hole in the painting, needs no shadow tiles, and every change of ground is exactly one cell.
3. Painted things (floor, rim, pictures) have **no outline and only pale colours**. Solid things (walls, pot, enemies) have **a dark outline and strong contrast**. This keeps a rich floor readable.
4. No flat area larger than 24 by 24 pixels in the field.
5. Cool colours are the dish. Warm colours are danger. Good news (a jar on its way home, a mend, points) is gold **with a white core and a twinkle**, never plain yellow.
6. Letters look brushed: thick and thin strokes, in capitals.

### 5.3 The painted floor

**The rule: in every stage at least 42 of the 168 cells (25%) show art that appears nowhere else on the screen, counted when the stage starts.** The level checker counts it and refuses less.

How that fits in a console that knows 256 background tiles at a time:

- The field is cut into two halves by a second bank switch, on the first tile line of **field row 6**. Each half has its own 128 tiles in slot 1. So the picture has 256 live tiles plus the 128 of slot 0.
- This switch moves nothing sideways: both halves have the same scroll. So the only thing that can go wrong on the one disturbed scanline is a tile that differs between the halves. **In the tile row of the seam (screen row 16, the top half of field row 6), a cell may use slot 0 tiles, or slot 1 tiles that are the same in both halves (rim, streams, vents).** Painting that crosses the seam uses 16 slot 0 tiles there, so it crosses up to 8 cells wide. This was read out of `runtime.s`, where a split writes the scroll, the control byte and the bank; step 1 must measure it.
- Slot 0 is a sheet **for each picture**, not for each dish.

| Tiles of slot 0 (128) | Number | | Tiles of slot 1, each half (128) | Number |
|---|---|---|---|---|
| `$00`, `$01` empty, separator | 2 | | `$80`-`$8F` moving rim | 16 |
| `$02`-`$1D` wet (two looks), baked (two looks), cracked, brick, shards | 28 | | `$90`-`$93` glaze pot, ready | 4 |
| `$1E`-`$2D` jar asleep, jar awake, empty stand, foot | 16 | | `$94`-`$A7` this dish's moving ground | 20 |
| `$2E`-`$31` gate | 4 | | `$A8`-`$FF` painting | 88 |
| `$32`-`$3D` still rim and table cloth | 12 | | | |
| `$3E`-`$4D` painting on the seam | 16 | | | |
| `$4E`-`$55` glaze pot, raw and warm | 8 | | | |
| `$56`-`$5D` slants | 8 | | | |
| `$5E`-`$7D` floor motifs: 8 different cells | 32 | | | |
| `$7E`, `$7F` plain glaze | 2 | | | |

Tiles a dish does not need become painting. A table in each picture's record says which tiles a block uses, so nobody has to remember tile numbers.

| Picture | Moving ground | Cells of unique painting | Share of the field | May be covered by walls at the start |
|---|---|---|---|---|
| Dish 1: a, b, c | None, so 20 more tiles a half go to painting | 27 above + 8 on the seam + 23 below = **58** | 34.5% | 16 |
| Dish 2: a, b, c | Streams, 16 of the 20 | 22 + 8 + 18 = **48** | 28.6% | 6 |
| Dish 3: a, b, c | Vents: rest, warning, steam, 12 to 20 | **48** | 28.6% | 6 |
| Cat: 1-6, 2-6, 3-6 | None; no slants, no glaze pots | 18 + 8 + 14, and 4 from slot 0 = **44**; in 3-6 the eyes are 4 of them | 26.2% | 2 |

Four cells of dish 2 may use the 8 slant tiles for two more motifs. Dish 1 and 3 keep the slants, because 1-4 and 3-3 use them.

- **Ordinary pictures (a, b)** are one figure about 8 cells wide and 6 tall, 128 by 96 pixels, trimmed at the corners, crossing the seam in the middle. That is a quarter of the screen's height taken by one carp.
- **Wide pictures (c)** run right across the field in rows 4 to 8, 224 pixels from rim to rim.
- The rest of the floor is not wallpaper of one tile: 8 motif cells (brush clouds, reeds, crackle, waves) join into groups of 2 by 2, and the generator refuses the same motif twice in a row.
- The picture has a fixed place. A stage's walls are drawn round it.

**The proof comes first.** `art/mock.mjs` makes the still of 1-5 in step 0 as a **console-legal** picture: it is composed of the tiles above, prints the tile count of each bank, the unique cells, the four palettes and the palette of each 16-pixel block, and refuses to write a picture that breaks a limit. A free drawing does not count.

### 5.4 Colours

Console colour numbers, a first set. "Floor" is the shared backdrop.

| Dish | Floor | 0: rim, text | 1: painting | 2: clay, glaze pots, the Cat | 3: porcelain, brick, slants |
|---|---|---|---|---|---|
| Cobalt | `30` | `21 12 02` | `31 21 11` | `37 27 17` | `31 12 0F` |
| Celadon | `3B` | `2B 1B 0B` | `3C 2B 2C` | `37 27 17` | `30 1C 0C` |
| Three-colour | `37` | `2A 1A 0A` | `38 39 29` | `27 17 07` | `30 1A 0A` |
| Black glaze (1.2) | `0F` | `10 30 22` | `01 02 12` | `17 27 37` | `11 10 30` |
| Enamel (1.2) | `3C` | `25 15 05` | `2C 34 24` | `37 27 17` | `30 14 04` |

| Sprite palette | Use | Cobalt, celadon, three-colour, enamel | Black glaze |
|---|---|---|---|
| 0 | The pot. Its middle colour changes with the glaze; gold when mended | `30 12 0F` | `30 12 21` |
| 1 | **Red lacquer:** ant, beetle, mouse, pincer | `26 16 0F` | `26 16 36` |
| 2 | **Brass and wine:** moth, snail, frog, cricket | `28 05 0F` | `28 05 38` |
| 3 | Embers, sparks, jars, seeds, arrows | `30 28 17` | `30 28 17` |

Both enemy palettes are warm on every dish. **A machine check in the art script:** the light and the middle colour of palettes 1 and 2 may not be the floor colour, nor any colour of the painting, clay or porcelain palettes of that dish. The table above passes this check. It cannot tell whether 28 on 30 is easy to see; that is for eyes, in step 0. On the black dish the third colour is light, because dark outlines would vanish.

### 5.5 How enemies are told apart at a glance

- **Shape first.** Each has its own outline and its own size: a dot, a dome, a wide cross, a long wedge, a tall spiral, a square, a bent wire, a wide bar. No two share a body part.
- **Then movement.** File, roll, flutter, dash and stop, crawl, hop, step and aim, sidestep. With all colours removed you can still name them.
- **Then colour.** Four are red, four are brass. In each group the light and the middle colour are used in different amounts: the dome is red with one pale stripe, the mouse is pale with a red key.
- **A machine check** in the sprite generator: every frame is filled in black, centred and compared with every frame of every other enemy. Two that share more than 65% of their area stop the build.
- **The step 0 sheet** shows all eight in black, and all eight in colour on all five floors, at the console's real size, side by side.

**Tiles, frame by frame.** Sprites are 8 by 8. "m" means one half is drawn and the other is its mirror image. LEFT is SIDE flipped. The second step up or down is the same frame flipped.

| Enemy | SIDE | SIDE_2 | UP | DOWN | SPECIAL | HURT | Sum | Sprites |
|---|---|---|---|---|---|---|---|---|
| Ant, 8 by 8 | 1 | 1 | 1 | 1 | 1 chewing | 1 | 6 | 1 |
| Beetle | 4 | 4 | 2m | 2m | 4 ramming | 4 | 20 | 4 |
| Cricket | 4 | 4 | 4 | 4 | 4 aiming | 4 | 24 | 4 |
| Moth | 4 | 4 | 2m | 2m | as UP | 2m | 14 | 4 |
| Mouse | 4 | 4 | 2m | 2m | 4 winding | 4 | 20 | 4 |
| Shellback | 4 | 4 | 4 | 4 | 4 head in | 4 | 24 | 4 |
| Frog | 4 | 4 crouched | 2m | 2m | 4 in the air | 4 | 20 | 4 |
| Pincer, 24 by 16 | 4m | 4m | as SIDE | as SIDE | 6 one claw up | 4m | 18 | 6 |

A stage loads one **set** of 128 tiles with only the kinds it uses:

| Set | Kinds | Tiles | Stages |
|---|---|---|---|
| 0 | A B C O | 64 | 1-1 to 1-6, 2-6, 3-6 |
| 1 | A B C O M S | 108 | 2-1 to 2-5 |
| 2 | A B C O F K | 102 | 3-1, 3-2, 3-5 |
| 3 | A B C M S K | 112 | 3-3, 3-4 |

The free tiles (16 to 64 a set) go to the frames that need them after the first look. No stage mixes frogs with mice or shellbacks in 1.0.

### 5.6 How a scene is made dense and alive

| Layer | What moves |
|---|---|
| Painting | The half with the creature has 4 frames, the other 2 (dish 2: both 4, because streams flow in both). Switched as banks; no tile is rewritten and no sprite is used |
| Glaze | A shine crosses the crackle lines: a palette cycle on one colour, 6 steps, about every 4 seconds |
| Rim | A pattern band all the way round, 2 phases: waves, lotus leaves, drips of glaze |
| Ground | Streams flow (4 frames), vents breathe, a ready glaze pot shines |
| Objects | Clay and porcelain have two looks each, chosen by place, so a row of walls is never a row of copies |
| Traces | Shards, a scorch mark where an ember died (a sprite, 20 frames) |
| Beyond the rim | The table cloth of each dish at the picture's edge, with a crumb, a brush, a thimble |

With 4 frames above and 2 below, the lower half shows frame `f AND 1`. The rim's two phases are drawn A B A B, so the rim stays in step across the seam.

### 5.7 Tile sheets

The cartridge has 256 KB of tiles in 1 KB banks of 64 tiles.

| Sheet | What | Size |
|---|---|---|
| `bg-hud` | Message line and text: 64 letters and signs, 64 icons and big digits | 2 KB |
| `bg-solid-1a` to `-3cat` | Slot 0, one for each of the 12 pictures | 24 KB |
| `bg-live-1a` to `-1c`, `-3a` to `-3c` | Slot 1: 4 frames of one half, 2 of the other: 12 KB each | 72 KB |
| `bg-live-2a` to `-2c` | 4 frames of both halves: 16 KB each | 48 KB |
| `bg-cat-1` to `-3` | 2 poses of both halves: 8 KB each | 24 KB |
| `bg-title` | Slot 0, and 2 frames of slot 1 | 6 KB |
| `bg-card` | 3 dish pictures and 3 ending pictures, 2 KB each. Text comes from `bg-hud` | 12 KB |
| `spr-pot`, `spr-fx` | Pot, embers, jar, lump; sparks, arrows, marks, rays, points | 2 KB |
| `spr-foe-0` to `-3` | The four sets | 8 KB |
| **Total** | | **198 KB of 256** |

As built, 1.0 took 210 KB: the vents of dish 3 needed 12 KB more. The live solids of 1.1 took 34 KB, so **244 of 256 KB are used and 12 stay free**:

| Sheet of 1.1 | What | Size |
|---|---|---|
| `bg-catlive-1` to `-3` | The Cat's sheets with empty tiles where the solid paw or tail is drawn | 24 KB |
| `bg-title`, now 12 KB | A second title with room for the big pot, and the frame for the large solid of the cards | 6 KB |
| `bg-kettle` | The tiles of the big pot, empty | 2 KB |
| `spr-foe-live` | A fifth set: ant, cricket, moth and mouse, which go flat, and empty tiles for ten solid enemies | 2 KB |

### 5.8 Live solids (1.1)

PocketCart has a helper chip that draws an object made of small blocks from any side, while the game runs, into ordinary tiles. Emberpot asks once, at power on, whether the chip is there (`live_ready`). Without it the game shows the flat pictures of 1.0. The rules, the speeds and the random numbers are the same in both cases, and only the drawing knows which one it is.

| Where | What is solid | How it moves |
|---|---|---|
| Title | The big stove and its lid | It turns, slower while it faces the player, and blinks. About once a second its lid rattles and a spark flies out. A presses it down, B also throws the lid up with five sparks, left and right turn it |
| Play | The pot, beetle, shellback, frog, pincer; the moth once it is beaten | They turn into a new direction in a few steps, are pressed flat for a moment when they start or stop something, and tumble and fall apart when they are beaten. The pincer and the frog always face the player: one sways, the other leans the way it goes. The shellback always shows its side |
| Cat stages | The paw with its toes, the tail | The paw comes down stretched, is pressed flat on the table, puts its claws out, kneads and shakes, and lifts. The tail twists round its own axis. The arm behind the paw stays part of the flat picture |
| Stage card | The enemy that the player has met least, 48 to 60 pixels wide and with its own large model; the paw or the tail before a Cat fight | One turn; then the beetle hops and opens its wing case, the frog leaps, the moth beats its wings and the shellback stretches. The pincer only sways and snaps |
| Stage result | A large moon jar, awake and smiling. Its rim turns gold when the stage earns a gold rim | One turn, then a hop |
| Lost card | The moon jar asleep and cracked, or the stove | It shivers, breaks open and sways |

**What stays flat, and why.** The moth in flight (its flat drawing is already a view from above, and its slanted flap is easier to read at 16 pixels than any solid that was tried), the mouse (four tries never read as a mouse from every side), the ant and the cricket (one tile, and thin legs), a carried or loose jar, embers, seeds and lumps (at 8 pixels a turn cannot be seen, and the flat jar has a clearer face). The dish cards use 115 to 127 of their 128 tiles, so a large solid has no room there; the endings were left as they are.

**Rules for a solid.** At most 16 pixels wide with its dark rim, so two sprites on a line; the pincer is 24 wide, as its flat drawing is. A direction is shown a little from the side, never straight, because that shows the depth. An animal with one clear view keeps to it: the frog to its face, the shellback to its coil. A model of 16 pixels holds three ideas: one body, one face, one thing that sticks out. Anything thinner than two blocks disappears, except lines that are drawn on a flat side and hardly turn.

**Rules for speed, on the player's device.** The chip keeps every picture it has drawn, so a picture that comes again costs nothing. Small solids use angles in steps of 4 of 256. A large one gets a new angle in every second frame at most, never two large ones in the same frame, and only one thing about it changes at a time.

## 6. Sound

The sound is small and hard: plucked strings, wood blocks, a music box, the "tink" of a glazed bowl. No rock drums; that is the first game. All songs are written here as note data. No sampled sound.

**8 songs.**

| Song | Purpose | Length (estimate) |
|---|---|---|
| `SONG_TITLE` Night Bench | Title. A slow music box in three-four time | 16 bars |
| `SONG_COBALT`, `SONG_CELADON`, `SONG_ROAD` | One loop for each dish. The last wave plays the same loop with the noise channel's tick doubled (`snd_tense`) | 16 to 24 bars each |
| `SONG_CAT` Someone Is on the Table | The Cat. Sneaking bass, sudden stops before a slap | 16 bars |
| `SONG_CLEAR`, `SONG_LOST` | Stage won, stage lost | 3 seconds each |
| `SONG_DAWN` | Ending | 24 bars, once |

**33 effects**, in the order of strength in `sound.h`. A running effect gives its channel up only to an equal or a stronger one.

| Effect | When |
|---|---|
| `SFX_EMBER` | A shot: a short puff. Must not tire the ear; it plays hundreds of times |
| `SFX_BAKE`, `SFX_CRACK`, `SFX_SMASH` | The three states of a wall. "Tink", "tick", a bright crash. Each must be told from the others with eyes closed |
| `SFX_BOUNCE` | A seed sent back: a rising ping |
| `SFX_SCOOP`, `SFX_SET`, `SFX_PATCH`, `SFX_LIFT` | Clay: a wet pop, a wet pat, a rub. A jar onto the lid |
| `SFX_WAKE` | A jar wakes: a soft glassy chord |
| `SFX_HIT`, `SFX_BEAT`, `SFX_SHELL` | An enemy hurt, beaten, or an ember that does nothing |
| `SFX_SEED`, `SFX_HOP`, `SFX_WIND`, `SFX_SNAP` | Cricket, frog, mouse and pincer. Each is also a warning |
| `SFX_TAKEN`, `SFX_HOME`, `SFX_GONE` | A jar lifted by a thief (alarm, two notes), brought home, lost |
| `SFX_CHIP`, `SFX_BURST`, `SFX_MEND` | The pot hurt, broken, joined with gold |
| `SFX_READY`, `SFX_GLAZE`, `SFX_STEAM` | A glaze pot is ready, taken; a vent |
| `SFX_WAVE`, `SFX_MARK`, `SFX_SLAP`, `SFX_MEOW` | Next wave, the paw's mark, the slap, the Cat gives up |
| `SFX_MOVE`, `SFX_OK`, `SFX_PAUSE` | Menus |

## 7. Technical design

### 7.1 Template

`nes-mmc3`. The game has one screen, but it needs far more than 8 KB of tiles, animated backgrounds by bank switching, a bank switch in mid-field, and room for 18 stages (30 later), 8 songs and the later editor. `nes-nrom` could hold about 6 plain stages in one look; that is the game the owner said he does not want. The game uses 2 splits, not 8.

### 7.2 The picture

| Rows (8 pixels each) | What | Slot 1 holds |
|---|---|---|
| 0, 1 | Table cloth, outside the safe area | `bg-hud` |
| 2 | The message line: 28 letters or icons, columns 2 to 29 | `bg-hud` |
| 3 | Separator: one slot 0 tile, the same in every column of both screens, one palette | changes at line 28 |
| 4 to 15 | Field rows 0 to 5 | upper half |
| 16 | Top half of field row 6: the seam | changes at line 132 |
| 17 to 27 | The rest of the field | lower half |
| 28, 29 | Rim and cloth | lower half |

Rows 0 and 1 use only tiles of `bg-hud` and slot 0. Columns 0, 1, 30 and 31 are rim and cloth beside the field. The field is 14 cells wide in columns 2 to 29; a cell is exactly one colour block.

- **No scrolling.** Split 1 at line 28 (row 3 starts at line 24; the rule is start + 4). Split 2 at line 132 (row 16 starts at line 128). Both keep the same scroll below. A shake moves the field at most 2 pixels sideways, both halves together; the message line never shakes. The second screen's outer columns hold the same cloth, so a shake shows no seam.
- **The message line in play:** three jars, mends, lumps, the glaze and its time, the wave as three dots, the score, the stage. 28 columns: 3, gap, 2, gap, 2, gap, 3, gap, 3, gap, 6, gap, 3, with one free. Messages (`PAUSE`, `NEXT`, `JAR TAKEN!`, `RETURN!`) replace the line, so no text is ever drawn on the painting. A part of the line is at most 13 letters, 16 bytes of the queue.
- A north gate is a cell of the field's first row, not part of row 3.

### 7.3 Changing the ground

One cell takes 14 bytes of the picture queue: two entries of 2 tiles (5 bytes each) and one colour byte (4 bytes). The queue holds 71 bytes and one end mark.

- **At most 4 cells a frame** (56 bytes). The rest is for the message line, one part a frame.
- `field_set()` changes the rule map at once and puts the cell in a ring of 32 waiting cells. The picture follows within 1 to 4 frames. A cell that is already waiting is not added twice. If the ring is full, the next flush draws the whole field again, 4 cells a frame (42 frames); this must never happen in a test run.
- What a cell shows is a **block**: four tile numbers and a palette from the picture's table. The order of choice: `special[cell]` (jars, glaze pots, gates, steam), else the ground's block, else for floor `under[cell]`.
- Colour blocks are addressed as rows 30 and 31 of `pc_tiles()`: `address()` gives `$23C0` for x 0, y 30. This needs no change in the template. A copy of the 64 colour bytes is kept in memory.
- **The Cat** draws rows of three cells: two rows of 6 tiles (18 bytes) and two colour bytes (8 bytes), 26 bytes. On a frame with two such rows no other cell is drawn.
- Vertical blank time: a queue full of short entries costs less than one long entry, because fewer real bytes fit (about 850 against 1,050 cycles by count of `runtime.s`, estimate).

### 7.4 Movement and collision

- Positions are a pixel byte and a sixteenths byte.
- **Movers against ground:** two corner checks in the direction of travel. `cell = ((y - 32) & 0xF0) | (x >> 4)`: the map is stored 16 cells wide, so no multiplication.
- **Shots against ground:** the shot's middle point. An ember is checked twice a frame, every 2 pixels, but stops checking after its first event of the frame. What happens is one table lookup: `shot_rule[ground * 2 + kind]`.
- **Shots against movers:** boxes, with an early exit on y.
- **Movers against each other:** enemies pass through each other but do not choose a cell that another big enemy has claimed.
- **Per-frame states are in assembly** (`move.s`): timers, chewing, dashes, hops, the climb over the rim. C only decides: at most 2 enemies that stand on a cell's middle get a new direction in one frame, the others wait a frame. A timer that ends or a hop that lands is answered in the same frame; at most 2 of those can fall together, because the wave gap keeps enemies out of step. If more do, the rest wait too.

### 7.5 The distance maps

Walkers read a map that says, for each cell, how much it costs to reach a jar. The cost to enter a cell (`step_cost`): floor 1, stream 1, shards 3, vent 3, wet clay 4, glaze pot 4, cracked 5, baked 8. Brick and slants: never. A second map counts from the gates and guides thieves home.

**The algorithm, exactly.** `path.s`, the level checker and `test/play.mjs` all use it.

1. Start a build: every cell of the building buffer is 255 ("no way"); every goal cell is 0. Goals of the home map are the cells that hold a jar; if no jar is on the ground, all stand cells.
2. A **sweep** goes through the 12 rows, down the field, the next one up. In each row, first left to right, then right to left, each cell that is not a goal becomes the smallest of itself and `cost + the smallest neighbour`. A neighbour of 255 does not count. A sum above 254 becomes 254. A cell whose cost is 255 stays 255.
3. When a whole sweep changes nothing, the map is finished and is copied into view. **An unfinished map is never shown.**
4. A change of ground or jars during a build does not restart it. The build ends, then another starts. So a map can be one change old, but it always arrives.
5. The home map is built first, then the map to the gates, then the game waits for the next change.

**Time.** A sweep is 12 rows. A row costs about 850 cycles (estimate). Normal frames do 2 rows, **busy frames 1, never 0**. A busy frame has more than 2 reports or more than 4 waiting cells.

| | Sweeps, with the last one that finds nothing | Home map | Both maps |
|---|---|---|---|
| 1-1, 1-6, 2-3 as drawn (counted) | 3 to 4 home, 3 out | 18 to 24 frames | 36 to 42 frames, 0.7 s |
| A long winding road, as in 3-4 (counted on a draft) | 5 home, 3 out | 30 frames | 48 frames, 0.8 s |
| The limit the checker allows | 8 and 8 | 48 frames, 0.8 s | 96 frames, 1.6 s |
| The limit, if every frame were busy | 8 and 8 | 96 frames, 1.6 s | 192 frames, 3.2 s |

An enemy that is a second slow to notice a new wall looks natural. Before play starts both maps are built at once with the picture off.

**What a walker does.** At a cell's middle it looks at its four neighbours and takes the lowest number; a wall there is chewed. It does not turn back unless nothing else is as low. When two differ by no more than `slack` (1), the one whose row has fewer big enemies wins, then the one straight ahead. **On a cell where every neighbour is 255** it goes straight on, turns right when it is stopped, and asks again at each cell. That can only happen if it was carried or shoved into a pocket of brick; the checker refuses a map where a floor cell has no way.

The level checker runs the same algorithm on every stage with clay and porcelain as they are drawn, and fails a stage that needs more than 8 sweeps for either map.

### 7.6 Sprites and the flicker policy

| Object | Sprites | On one line | At most |
|---|---|---|---|
| Pot, with a lump or a jar on its lid | 5, with a jar 6 | 2 | 1 (2 later) |
| Big enemy | 4; pincer 6 | 2; pincer 3 | 5, of them 2 pincers |
| Ant | 1 | 1 | 3 |
| A jar carried or lying | 2 | 1 | 3 |
| Embers and seeds | 1 | 1 | 4 + 4 |
| Sparks, rays, marks, arrows, points | 1 to 4 | 1 to 2 | 12 sprites in all |

The worst case is 6 + 24 + 3 + 6 + 8 + 12 = 59 of 64 sprites, less when the pot carries one of the three jars.

**Policy: never more than 8 on a line, never half an object.** The gate stays at 8.
- Every object asks for its lines first. The screen is counted in **strips of 2 lines**, as the first game does: 120 bytes. An aligned object of 16 lines asks for 8 strips, one on an odd line for 9, so at most one line at each end is counted too much. If any strip would go above 8, the whole object is skipped for this frame. The cost against strips of 4 lines is about 1,500 cycles (estimate) and is in the budget.
- Order: the pot, seeds, a thief with a jar, loose jars, embers, then the other enemies, then effects.
- The other enemies are asked starting with the first one that was left out in the last frame. With the pot and five big enemies on one line, three are drawn in one frame and two in the next: each is missing for at most one frame at a time.
- Danger is never hidden: the pot, seeds and thieves with a jar are asked first.
- **Prevention comes first.** Walkers prefer the row with fewer big enemies; claimed cells keep them apart; no more than two big enemies enter through gates on the same row within 60 frames; stages have at least two ways in from 1-2 on.
- Objects of one sprite (ants, shots) have their own short way through `draw.s`.

### 7.7 Processor budget

A frame has 29,780 cycles and the gate allows 28,500. **Every number is an estimate until it is measured.** The drawing line comes from the first game, whose assembly renderer costs about 185 cycles for each drawn sprite and 780 to clear the list.

| Module | 6 big, 4 ants | 5 big, 3 ants | Language |
|---|---|---|---|
| Vertical blank, two splits, pads, `pc_frame` | 3,000 | 3,000 | Assembly (template) |
| Sound | 1,300 | 1,300 | Assembly |
| Pot: input, movement, scoop and set | 900 | 900 | C, with assembly for moving |
| Moving enemies: corners, lining up, streams | 2,600 | 2,100 | Assembly |
| Enemy states: timers, chew, dash, hop, rim, slow | 900 | 720 | Assembly |
| Enemy decisions, 2 a frame | 1,200 | 1,200 | C |
| Waves, vents, shards, restless timer | 500 | 500 | C |
| Jars and thieves | 300 | 300 | C |
| 8 shots against the ground | 1,100 | 1,100 | Assembly |
| Shots and pot against enemies and jars | 1,700 | 1,500 | Assembly |
| Answering the reports | 500 | 500 | C |
| Changing 4 cells | 1,300 | 1,300 | Assembly |
| Distance map, 1 row on a busy frame | 850 | 850 | Assembly |
| Building the sprite list and the line count | 9,000 | 8,000 | Assembly |
| Effects | 800 | 800 | C and assembly |
| Message line, one part | 400 | 400 | C |
| Bank clock, colours | 250 | 250 | C |
| **Sum** | **26,600** | **24,720** | |

- In a Cat stage the Cat costs about 900 more (states, two rows drawn, boxes), but there are at most 2 big enemies, which saves about 5,000.
- **The design number is 5 big enemies and 3 ants.** The first column is above the working limit of 25,000 and only 1,900 below the gate.
- **The first measurement is in step 1,** before any stage or sprite is made to a number: a synthetic scene with 6 enemies of four sprites, 4 ants, 8 shots and 3 loose jars, all moving, one wall changing each frame, sound off. Add 1,300 for sound.

| Measured, with sound added | Decision |
|---|---|
| 25,000 or less | 6 big enemies and 4 ants |
| 25,001 to 27,000 | 5 and 3, as designed |
| More than 27,000 | 5 and 3, and the first fallback of risk 4 at once |

- **Nothing is promised about a second player.** It needs about 1,600 cycles more for its pot and shots (estimate). Whether that fits is measured after 1.0, not before.
- **With live solids (1.1)** six built crowds, each of five big enemies, three ants, eight shots, three loose jars and a wall changed in every third frame, need 27,416 to 28,328 cycles in their worst frame; 1.0 needs 26,828 to 28,142 on the same bench. A solid mostly takes four sprites in two rows, as the flat enemy does; a tall view takes a third row. When a line is full it waits a frame like every flat object. The table is in `notes/play.md`.
- A frame over 25,000 before the art is in means stop and measure. A build switch `PROFILE=1` colours the border by module, for looking only. Its frames are never used as a gate.

### 7.8 Memory

| Where | Use | Bytes (estimate) |
|---|---|---|
| Zero page | Template and cc65 | about 90 |
| | Shots, renderer and distance map pointers and counters | 60 |
| | Sound | 16 |
| `$0400`, 768 bytes | 12 movers, 15 arrays (slot 1 is the second player's) | 180 |
| | 8 shots, 6 arrays | 48 |
| | Reports, change log, goals, cover boxes | 118 |
| | Jars, glaze pots, vents, shards, waves, cat, effects | 170 |
| | Game state, message line, cue rings | 90 |
| `$6000`, 8 KB | `field`, `under`, `special` | 576 |
| | Distance maps: 2 in view, 1 in work | 576 |
| | Block tables, 104 blocks | 520 |
| | Colour bytes, waiting ring, line strips, object list | 280 |
| | Stage record | 176 |
| | Code and tables that run from here | 2,560 |
| | **Kept for the editor:** one stage in edit, 8 packed stages | 1,300 |
| | Free | about 2,200 |

`log_`, `m_`, `s_`, `j_`, `goal_`, `cover_` and the state variables must stay in main memory, because the test bench can read only that (9.2).

**Which C goes to `$6000` is decided from the start,** so nobody has to move it later: `cards.c` (title, marks, all cards, ending: about 2,200 bytes) with `#pragma code-name (push, "XDATA")`. If the home program passes 28 KB, `cat.c` follows only after `cards.c` has been made smaller; the room there is 2,560 bytes.

| Program | Content | Estimate |
|---|---|---|
| Home, 32 KB | Code 20 KB, tables 3 KB, sprite part lists 2 KB | 25 KB; limit 28.8 KB (a tenth free) |
| Far 0, 8 KB | Packed screens: title and cards | 4 KB |
| Far 1, 8 KB | 12 picture records of 616 bytes | 7.3 KB |
| Far 2, 8 KB | 8 songs | 5 KB |
| Far 3, 8 KB | 18 stage records (about 120 bytes each, at most 176), dish colours, card texts, what runs from `$6000` | 6 KB |

**As built in 1.1.** The home bank ends at `$F04B`: 1,972 bytes are free, 1,242 less than the tenth of this table. `$6000` has 1,322 bytes free, enough for the editor's 1,300. Main memory has about 68 bytes free. Far 0 now also holds the colour tables of the dishes, and far 2 the two pieces of code that turn the large solids of the title and the cards. Those two run from `$7CC0`, where the tables of the distance maps are during play; `card_load` copies the right one there.

### 7.9 Data formats

**A stage is a text file**, `levels/2-3.txt`. This is the file the owner edits. A `;` starts a comment.

| Key | Value | Needed |
|---|---|---|
| `name` | Up to 18 capitals | Yes |
| `heat` | 0 to 9 | Yes |
| `lumps` | 0 to 5 at the start | Yes |
| `paint` | `a`, `b`, `c` or `cat` | Yes |
| `tone` | `0` or `1`: the picture's first or second colours | No, 0 |
| `face` | Where the pot looks: `right down left up` | Yes |
| `glaze` | One or two of `red black ice moon`, for the glaze pots in reading order | With `p` on the map |
| `vents` | `together`, `rows` (one row of vents after the other) or `columns` | With `o` on the map |
| `song` | `cobalt celadon road cat` | Yes |
| `cat` | `1` paw, `2` tail, `3` paw and eyes | Only in a Cat stage |
| `wave` | Enemy letter, gate number, frames after the entry before (a multiple of 4, up to 1,020; 0 is the heat's own gap) | At least one |
| `next` | The next `wave` line starts a new wave | |
| `map` | 12 rows of 14 letters follow | Yes |

| Letter | Ground | Letter | Ground |
|---|---|---|---|
| `.` | Floor | `S` | Stand. The first three in reading order hold jars |
| `#` | Wet clay | `o` | Vent |
| `W` | Baked | `p` | Glaze pot |
| `X` | Cracked | `P` | The pot starts here |
| `T` | Brick | `1` to `6` | A gate with this number, on an edge |
| `/` `\` | Slants | `<` `>` `^` `v` | Streams |

`K` is kept for the wheel's knob in 1.2. A first wave starts 60 frames after play starts, plus its first number.

**The packed record.** `art/make-levels.mjs` reads the text files and writes `src/levels.s`.

| Bytes | Content |
|---|---|
| 0 | Heat (low 4 bits), lumps (high 4 bits) |
| 1 | Picture (bits 0-1), tone (bit 2), vents: 0 none, 1 together, 2 rows, 3 columns (bits 3-4), Cat fight (bits 5-6) |
| 2 | Enemy set (low 4 bits; the script picks the first set that holds every kind), song (high 4 bits) |
| 3 | The pot's cell |
| 4 | Facing (bits 0-1), first glaze (bits 2-4), second glaze (bits 5-7) |
| 5 to 10 | Six gates: the cell, or `FF` |
| 11 | Number of entries in the wave list, at most 40 |
| 12 to 95 | The ground: 168 cells by rows, 4 bits each, the left cell in the high bits |
| from 96 | 2 bytes an entry: enemy (bits 0-2), gate less 1 (bits 3-5), last of its wave (bit 6), last of the stage (bit 7); then frames divided by 4 |

Ground codes: 0 floor, 1 wet, 2 baked, 3 cracked, 4 brick, 5 `/`, 6 `\`, 7 to 10 streams right, down, left, up, 11 vent, 12 glaze pot, 13 shards, 14 stand, 15 kept. Enemies: 0 ant, 1 beetle, 2 cricket, 3 moth, 4 mouse, 5 shellback, 6 frog, 7 pincer. Songs as in `sound.h`.

**Worked example: `levels/1-1.txt`** packs to these 110 bytes. The packer's first test is that it gives exactly this.

```
10 00 20 68 02  61 0B FF FF FF FF  07
00 00 00 00 00 00 00
00 00 00 00 00 00 00
00 00 00 00 00 00 00
00 00 00 00 00 20 00
00 00 00 00 01 01 00
00 11 11 10 00 00 00
00 00 00 10 00 EE 00
00 11 11 10 00 EE 00
00 00 00 00 00 00 00
00 01 10 00 00 10 00
00 00 10 00 01 10 00
00 00 00 00 00 00 00
41 3C  01 00 49 1E  0A 00 00 2D 00 05 C0 05
```

Read: heat 0, one lump; picture a; set 0, song 2 (cobalt); the pot in cell `68` (row 6, column 8); facing left; gate 1 in cell `61`, gate 2 in `0B`; 7 entries. The last line is the waves: a beetle from gate 1 after 240 frames, last of its wave; two beetles; a cricket from gate 2, then three ants, the last with both end bits.

`levels/1-6.txt` packs to 108 bytes that start `31 23 50 77 03 51 5E FF FF FF FF 06` and end `00 00 00 05 40 05 08 00 08 05 C8 05`. `levels/2-3.txt` packs to 126 bytes.

**The level checker** runs in the same script and refuses:
- a wrong size, an unknown letter or key, a missing key;
- a gate not on an edge, a gate number used twice or left out, a `wave` line that names a gate the map does not have;
- a floor cell with no way to a jar or to a gate; more than 8 sweeps for either map (7.5);
- fewer than 42 visible cells of unique painting at the start (it reads the picture's record);
- clay within one cell of a gate (diagonals too);
- more than 40 enemies, more than two glaze pots, more than 9 vents, a stand with fewer than 3 or more than 4 cells;
- a set of enemies that no sprite set holds;
- two gates on one row that let in more than two big enemies within 60 frames;
- a map equal to another map or to its mirror image.

**A picture's record** is 616 bytes: bank of slot 0; bank of the upper half; bank of the lower half; frames above (low 4 bits) and below (high 4 bits), each 1, 2 or 4; how long a frame stays; the field row of the seam (6); then `block_tile` (416 bytes), `block_pal` (26 bytes, four to a byte, the first in the low bits) and `under` (168 bytes, by rows).

### 7.10 Modules

| File | What | Language |
|---|---|---|
| `runtime.s`, `far.s`, `pcart.c` | The template, with Link 3 | Unchanged |
| `field.s` | Ground map, cell changes, rows for the Cat, the change log | Assembly |
| `path.s` | Distance maps | Assembly |
| `shots.s` | Embers and seeds, bouncing, reports, touch tests | Assembly |
| `move.s` | Movement, states and timers, streams, chewing, shards, claims, slow | Assembly |
| `draw.s` | Objects, line count, sprite list | Assembly |
| `tune.c` | Tables of numbers | C data, read by both |
| `play.c` | The frame's order, reports, score, cues, stage start and end | C |
| `pot.c` | The player, clay, glazes, mending, carrying jars | C |
| `foes.c` | Minds, thieves, `jars_` | C |
| `wave.c` | Gates, waves, heat, vents, restless | C |
| `cat.c` | The three fights | C |
| `main.c`, `hud.c`, `cards.c` | Flow, message line, screens (`cards.c` runs from `$6000`) | C |
| `scene.c`, `gfx_bg.s` | Picture loading, bank clock, colours, cards | C and data |
| `sound.s`, `songs.s` | Sound | Assembly |
| `live.s`, `live_place.s` | The solids of play: angles, squash, tumble, and their places in the sprite list (5.8) | Assembly |
| `live_cat.s`, `live_title.s`, `live_card.s` | The large solids: paw and tail, title, cards | Assembly |
| `gfx_spr.s`, `levels.s` | Written by scripts | Data |

### 7.11 Where the known pitfalls bite

| Pitfall | Where it bites here | Answer |
|---|---|---|
| 7: at most 72 bytes of tiles a frame | Smashing many walls at once, the Cat | The ring of 7.3; the rules never wait for the picture |
| 8: 8 sprites a line | Enemies in one row of cells | 7.6 |
| 9, 10: colours by 16 pixel block | Clay and porcelain have different palettes | A cell is a block, so a cell can change colour alone |
| 13: safe area | A field 224 pixels wide reaches columns 2 and 29 exactly | Gates' arrows are drawn inside the field |
| 14: program size | C for eight minds and many screens | `cards.c` at `$6000` from the first day; read the map file at every step |
| 15: small stack | C functions for many enemies | No recursion, no arrays on the stack |
| 17: random numbers must repeat | Moth paths, wave jitter, bluffs | One generator with a fixed seed at every stage start, stepped once a decision |
| 18: no sampled sound | The meow | Made with a pulse sweep |
| 22 to 26: split rules | Lines 28 and 132 | Row 3 is one slot 0 tile in all 64 columns; the seam row has no tile that differs between the halves. The art script checks both |
| 28: even bank numbers | Animation adds 2 for each frame | All `bg-` sheets are whole 2 KB banks |
| 29: late frames | A bank clock that runs in the game loop | The clock counts `pc_frames`, so a late frame does not slow the painting |
| 32: far copy costs 17 cycles a byte | Songs, stages, pictures | Copied with the picture off, at the stage card |

## 8. The package

This was the first draft; `game.json` has the texts of the game. Since 1.1 its description also says that the pot, most enemies and the Cat's paw turn in live 3D on PocketCart. The block follows `PACKAGE.md`. `haptics` patterns are in milliseconds.

```json
{
  "package": 1,
  "title": { "en": "Emberpot", "zh": "小炉守月" },
  "authors": [{ "name": "lywedo", "github": "lywedo" }],
  "year": "2026",
  "version": "1.0.0",
  "license": "GPL-3.0-only",
  "shell": { "color": "#EAF1FA", "material": "frosted", "board": "blue" },
  "tagline": { "en": "One ember bakes the wall. Two more smash it.", "zh": "一粒火星烧成瓷，再来两粒就打碎。" },
  "description": {
    "en": "The potter is asleep, and three moon jars must last until morning. Roll a little fire-pot over three painted dishes and guard the jars from ants, moths, tin frogs and one very curious cat.\nYour embers bake soft clay into porcelain that sends enemy seeds back. Hit it again and it cracks, then shatters. Scoop up clay, carry a jar to a safer place, and chase any thief before it reaches the rim. An ember wakes a stolen jar, and its light slows the thief.\n18 stages, 8 kinds of enemy, 4 glazes, 3 visits from the cat. The game's own text is in English.",
    "zh": "陶工睡着了，三只月光罐得平安等到天亮。你就是那只小火炉，在三只彩绘大盘上守住它们：来偷罐子的有蚂蚁、飞蛾、铁皮蛙，还有一只好奇的猫。\n火星打在软泥上，泥就烧成瓷，能把敌人的种子弹回去；再打会裂，三下就碎。铲起泥团补墙，把罐子搬到稳妥的地方；罐子被偷了，趁小偷还没翻出盘沿，追回来。火星能唤醒罐子，月光会拖慢小偷。\n共 18 关、8 种敌人、4 种釉、3 场猫戏。游戏内文字为英文。"
  },
  "controls": [
    { "input": { "en": "D-pad", "zh": "方向键" }, "action": { "en": "Roll in four directions", "zh": "向四个方向移动" } },
    { "input": { "en": "B", "zh": "B" }, "action": { "en": "Fire an ember; hold to keep firing", "zh": "发射火星，按住连发" } },
    { "input": { "en": "A at wet clay", "zh": "面对软泥按 A" }, "action": { "en": "Scoop up a lump", "zh": "铲起一团泥" } },
    { "input": { "en": "A at open floor", "zh": "面对空地按 A" }, "action": { "en": "Set a clay wall, or the jar you carry", "zh": "放下一堵泥墙，或放下头顶的罐子" } },
    { "input": { "en": "A at a cracked wall", "zh": "面对裂墙按 A" }, "action": { "en": "Mend it with a lump", "zh": "用泥团补好" } },
    { "input": { "en": "A at a jar", "zh": "面对罐子按 A" }, "action": { "en": "Carry it on the lid; you cannot fire", "zh": "顶在头上搬走，此时不能发射" } },
    { "input": { "en": "Start", "zh": "Start" }, "action": { "en": "Start and pause", "zh": "开始、暂停" } },
    { "input": { "en": "Select on the title", "zh": "标题画面按 Select" }, "action": { "en": "Enter a potter's mark to reach a later stage", "zh": "输入窑印，直达后面的关卡" } }
  ],
  "capabilities": ["haptics", "effects"],
  "cheats": [
    { "id": "iron-pot", "name": { "en": "Iron pot", "zh": "铁打的炉" }, "description": { "en": "The pot never chips or breaks.", "zh": "小炉不会受损，也不会碎。" }, "code": ["03F8:01"] },
    { "id": "stuck-jars", "name": { "en": "Stuck jars", "zh": "粘牢的罐" }, "description": { "en": "Nobody but you can lift a jar or knock one off its stand.", "zh": "除了你，谁也拿不走罐子，也碰不掉。" }, "code": ["03F9:01"] },
    { "id": "endless-clay", "name": { "en": "Endless clay", "zh": "用不完的泥" }, "description": { "en": "You always carry five lumps.", "zh": "身上永远有五团泥。" }, "code": ["03FA:01"] },
    { "id": "always-red", "name": { "en": "Always ox-red", "zh": "一直红釉" }, "description": { "en": "The pot wears the fast-firing glaze the whole time.", "zh": "小炉一直披着连发的红釉。" }, "code": ["03FB:01"] },
    { "id": "open-shelf", "name": { "en": "Open shelf", "zh": "全部开放" }, "description": { "en": "Left and right on the title pick any stage. Takes effect at the title.", "zh": "在标题画面按左右选任意一关。只在标题画面生效。" }, "code": ["03FC:01"] }
  ],
  "haptics": { "16": [12], "17": [20, 15, 20], "18": [60, 40, 60], "19": [40, 30, 40, 30, 160], "20": [20, 40, 80], "21": [120] },
  "effects": {
    "16": { "kind": "tint", "color": "#2456A6" },
    "17": { "kind": "tint", "color": "#6FA88F" },
    "18": { "kind": "tint", "color": "#C98A3C" },
    "19": { "kind": "tint", "color": "#A8521E" },
    "20": { "kind": "pulse", "color": "#FF6A3D", "ms": 700, "strength": 2 },
    "21": { "kind": "pulse", "color": "#FFC93C", "ms": 900, "strength": 3 },
    "22": { "kind": "pulse", "color": "#CFE8FF", "ms": 500, "strength": 1 }
  },
  "screenshots": ["dish-1-carp-pool", "dish-2-ring-of-water", "dish-3-nine-vents", "cat-1-slap"]
}
```

**The cartridge.** Frosted, very pale blue shell over a blue board: the board shows through like cobalt under a glaze.

| Switch | Cheat | Exact rule |
|---|---|---|
| 0 | `iron-pot` | No chip is ever taken off |
| 1 | `stuck-jars` | No enemy, seed, paw or tail moves a jar. A thief that arrives turns round and leaves; it counts as beaten without points. So waves still end and stages are won |
| 2 | `endless-clay` | The number of lumps is 5 on every frame |
| 3 | `always-red` | **The pot has the ox-red glaze whenever the switch is on**, even if none was taken. Another glaze pot still gives its effect on top: moon-white at once, ice-crack for its time; oil-black does nothing |
| 4 | `open-shelf` | On the title only |

| Haptic cue | Moment |
|---|---|
| `$01` light | An enemy is hurt |
| `$04` KO | An enemy is beaten |
| `$05` boss | The Cat arrives |
| `$06` pickup | A glaze or a lump is taken; a jar is lifted onto the lid or comes home |
| `$07` hurt | The pot loses a chip |
| `$08` win | A stage is won |
| `$10` bake, `$11` smash | A wall turns to porcelain; a wall breaks |
| `$12` jar taken, `$13` pot broken, `$14` mended, `$15` slap | As named |

One cue a frame at most; the order is slap, pot broken, jar taken, hurt, KO, smash, bake, light. Bake is sent only for the pot's own embers.

| Panel effect | Moment |
|---|---|
| `FX_CLEAR` (8), then a tint | **At every stage start, on the stage result, on the lost card and on the ending cards.** `panel_scene()` does both, one frame apart. Tints: 16 to 18 for the dish, 19 (ginger) in a Cat stage |
| `FX_CLEAR` alone | Whenever the title appears |
| `FX_DIM` (7) | 3-6 starts: two frames after its tint. The next `panel_scene()` always ends it, whether the stage is won, lost or left |
| 20 pulse | A thief lifts a jar |
| 21 pulse | The pot is mended with gold |
| 22 pulse | A glaze pot is ready |
| `FX_SHAKE` (2), `FX_QUAKE` (3) | The pot is hurt; the paw slaps |
| `FX_POWER` (5) | A glaze is taken |
| `FX_PARTY` (6) | A gold rim; the ending |

No white flash is used anywhere.

**Pictures.** Cover: the plate filling the label, a carp, the pot rolling at the front with one ember in the air, the Cat's paw reaching in from the top right. The four screenshots are named above.

## 9. Test plan, written before the code

Fixed seed, so the same presses always give the same game. Every run: no late frame, at most 8 sprites a line, the same twice over, the same for every memory fill, then again in Mesen.

### 9.1 Events and how a run is written

| Code | When |
|---|---|
| `$01` title, `$02` start, `$03` win, `$04` lose | Start: play begins, from the title or from the lost card. Win: the ending. Lose: the lost card |
| `$10` | A wave is beaten |
| `$11` | A stage is won |
| `$12` | A thief lifts a jar |
| `$13` | A jar is lost |
| `$14` | A jar comes home |
| `$15` | The pot breaks |
| `$16` | The pot is mended |
| `$17` | A glaze is taken |
| `$18` | The Cat gives up |
| `$19` | The first wall of a stage is baked by an ember |
| `$1A` | The first seed of a stage is sent back |
| `$1B` | The first jar of a stage is woken |

`pcart-check` compares the whole list, in order. There is no "contains". So there are two kinds of runs:

- **Exact.** The list follows from the rules and is written before the code. It is given below in full.
- **Recorded.** The list depends on play. `test/play.mjs` plays the run once, checks the **claims** in the table on the list it got, and only then writes the list into `gates.json`. A person or the lead reads it once and looks at the shots. From then on the gate is exact. If a claim fails, nothing is written. After a change of tuning the run is recorded again and the claims are checked again.

| Run | What it does | Kind | Events, or claims |
|---|---|---|---|
| `boot` | Title, 10 seconds, two shots: the rim has moved | Exact | `01` |
| `first-20` | The table of section 2, 1,000 frames, a shot after each step | Exact | `01 02 19 10` |
| `wall` | 1-1, the first 270 frames, before anyone has come far: bakes and cracks the plug, scoops a lump, patches the plug | Exact | `01 02 19` |
| `clay` | 1-1, the first 290 frames: scoops to 5 lumps, a sixth is refused, sets one | Exact | `01 02` |
| `carry` | 1-1, 290 frames: lifts a jar, B gives no ember, sets it down on the floor; shot of the new stand | Exact | `01 02` |
| `pause` | 1-1, pause at frame 200 for 120 frames: silence, then the same game goes on for 60 | Exact | `01 02` |
| `mark` | A wrong mark is refused, the mark of 3-1 opens it; 100 frames | Exact | `01 02` |
| `lose-jars` | No input in 1-1 | Recorded | Ends `04`; exactly three `13`; three or more `12`; no `11`; the pot breaks at most three times; over within 100 seconds |
| `lose-pot` | Cheats `open-shelf` and `stuck-jars`, stage 3-5: the pot drives to the gates and does not fire | Recorded | Exactly four `15` and three `16`; no `12`, no `13`; `04` once, directly after the last `15`; then Start: `02` |
| `seed-back` | 1-1, wave 3, no shot fired after wave 2 | Recorded | `1A` once, after two `10` |
| `rescue` | A beetle takes a jar, one ember wakes it, the next beats the thief; the pot brings it back | Recorded | `12 1B 14` in this order; no `13` before `14` |
| `wake` | Wakes a jar on the stand; shots of the light and of a beetle beside it. The beetle's way in 60 frames is at most 60% of what it was before | Recorded | `1B` |
| `mend` | The pot breaks once and beats an enemy while golden | Recorded | `15 16`, then `10` |
| `glaze-red`, `-black`, `-ice`, `-moon` | One run for each glaze | Recorded | `17` once |
| `stream`, `vent` | Carried along; steam bakes and hurts | Recorded | Shots; `vent`: a wall changed with no ember fired, by the log |
| `foe-ant` to `foe-pincer` | Eight short runs: each enemy's own habit, with shots | Recorded | At least one of the kind is beaten or leaves |
| `restless` | 1-4, a wave of crickets; the pot hides behind brick or porcelain and does nothing | Recorded | The wave ends (`10` or `12`) within 90 seconds of its last entry |
| `cat-1` to `cat-3` | Each fight, and the shards trick once | Recorded | `18 11` at the end |
| `crowd` | 3-5 with five big enemies herded into one row | Recorded | None late, never above 8; no enemy missing for more than 2 frames in a row, read from the sprite list |
| `many-cells` | An oil-black glaze and a slap in the same second | Recorded | None late; at the end the picture equals the map, by shot and by the log |
| `dish-1`, `dish-2`, `dish-3` | The scripted player, a whole dish from its first stage | Recorded | Six `11`, one `18`, no `04`; `dish-3` ends `18 11 03 01` |
| `win` | The mark of 3-5, two stages, the ending, back to the title | Recorded | `01 02` ... `11` ... `18 11 03 01` |
| `cheat-iron-pot` | **The same presses as `lose-pot`**, with `iron-pot` added to its two cheats | Recorded | No `15`, no `16`, no `04`. This is the only difference from `lose-pot` that matters |
| `cheat-stuck-jars` | No input in 1-1, twice as long as `lose-jars` | Recorded | No `12`, no `13`; see below |
| `cheat-endless-clay` | Sets 6 lumps in a row in the first 290 frames of 1-1 | Exact | `01 02`, shot of six walls |
| `cheat-always-red` | Four embers in flight at second 3, no glaze taken | Exact | `01 02 19`, 200 frames, a shot |
| `cheat-open-shelf` | Right, right, Start on the title: the card of 1-3, then 60 frames of play | Exact | `01 02`, shot of the card |
| `live-turn` (1.1) | The enemy on a stage card and the pot in play turn: enough different pictures (`views`) in their places | Exact | `01 02` |
| `live-cat` (1.1) | The paw on its card and over the field | Exact | `01 02` |
| `live-saved`, `live-lost` (1.1) | The large jar of the result and of the lost card | Exact | By hand |
| `live-crowd` (1.1) | 60 seconds of random buttons in 3-5 with all cheats | Recorded | None late, never above 8 |
| `soak` | 14,400 frames of random buttons from 1-1 on | Not checked | |
| `soak-late` | The same with `open-shelf` in 3-5 | Not checked | |

**As built.** `crowd`, `many-cells`, `soak` and `soak-late` are not in `gates.json`, because the first two need built scenes and the last two have no fixed result. `restless` plays 3-3 and `foe-pincer` 3-5; `notes/stages.md` says why. They were replaced by a bench of four crowds (five big enemies, three ants, a wall changed in every frame: at most 27,507 cycles, no late frame), a soak of all 18 stages (36 of 36 runs reach an end, no late frame), and 160,000 frames of random play (no stop, no late frame, the picture always equal to the map). Two claims were not measured: that no enemy of the crowd is missing for more than 2 frames in a row, and an oil-black glaze in the same second as a slap.

**As built in 1.1.** `boot` and the five `live-` runs need PocketCart's chip, because they count the pictures of a solid. They are written by hand, and `test/play.mjs` leaves them alone. In Mesen the same presses run with the flat pictures. The 40 recorded runs of 1.0 were not recorded again: without the chip they give the same events, and their 89,724 pictures equal those of 1.0 except for one pixel in 5 of them, on the line where the picture is split.

**A run with no input and `stuck-jars` does not stand still.** Thieves come, turn and leave; each counts as beaten, so waves end with `10` and 1-1 is won with `11`. The same goes on in 1-2. But thieves touch the pot, so after enough stages the pot may break: `15 16` and at last `04` are allowed. The claims are only: no `12`, no `13`, and at least one `11`.

- `win`, `cat-3` and `glaze-moon` also count haptic cues and panel effects (`expect.haptics`, `expect.fx`).
- **Dim always ends.** `expect.fx` can only count, not order. So `play.mjs` also reads `bench.fx()` with its frames when it records `cat-3` and `win`, and refuses to write the run if a 7 is not followed by an 8 before the next stage's tint. In `gates.json` both runs count 7 once and 8 as often as there were stage starts, results, ending cards and titles.
- A test-only build option is not allowed. Runs reach later stages with marks or the `open-shelf` cheat.
- **On the desk, not on PocketCart:** the level checker (7.9), the silhouette, colour and seam checks and the tile count (5), all in the art scripts and all before the build.
- Total: 45 runs in 1.1, 40 of them from 1.0. If the tool takes too long, the enemy runs are joined in pairs.

### 9.2 The scripted player, `test/play.mjs`

It plays through PocketCart's own test interface and writes fixed steps into `gates.json`. It is a recorder, never a proof: only `pcart-check` decides whether the game passes.

**What it reads.** `bench.ram()` gives only `$0000` to `$07FF`, and the ground map lies at `$6000`. So:
- Main memory by name, from `build/emberpot.lbl`: `state`, `stage`, `wave`, `lumps`, `chips`, `mends`, `glaze`, all `m_`, `s_`, `j_`, `goal_`, `cover_` arrays, `cat_state`, `cat_timer`.
- **The ground:** it starts from the stage's text file and applies the change log (`log_n`, `log_cell`, `log_ground`), which holds the last 8 changes. It reads after every frame, and at most 8 cells can be written by one frame outside a slap. A slap writes 9, so after `CS_REACH` it works the nine cells out by the table of 4.7. A shot of the field at the end of each stage is compared with its own map in the `many-cells` run.
- Events, cues and effects from the bench.

**How it decides.** Every 12 frames it makes a list of at most 6 plans. For each one it saves the state (`bench.save()`), plays the plan 48 frames ahead, scores the result, and goes back (`bench.load()`). Then it plays 12 frames of the best plan and asks again.

| Plan | When it is on the list |
|---|---|
| Go to a line of fire with the nearest thief that has a jar, and fire | A jar is carried |
| Roll over the nearest loose jar | A jar is loose |
| Go to a line of fire with the enemy nearest to a jar, by its own copy of the distance map, and fire | Always |
| Step out of the line of a seed or out of the mark | A seed or a paw is on its way |
| Bake a wet wall between a cricket and the jars | A cricket is in the field |
| Set clay in the narrowest open way to the jars | At least 2 lumps, between waves |
| Bake and take the glaze pot | Between waves |
| Stand still | Always |

Score of a result: +1,000 for each jar at home, +500 for each on the lid or loose, -30 for each step a carried jar has come nearer to a gate, -400 for a chip lost, +60 for each point of damage done, -1 for each step to the nearest enemy.

**Its other characters.** `--player idle`, `beginner` (never A), `ring` (4.9). They use the same reading and simple rules without looking ahead. Their results are printed as a table; they are not gates.

**What it writes.** Steps with `frames` and `hold`, joined when the buttons stay the same, with the shots of the run. At most 1,500 steps a stage. It refuses to write a run that breaks a claim.

**Versions.** 0, in step 1: the reading, the log and the idle player on the grey box. 1, in step 2: plays 1-1 to 1-5. 2, in step 3: the Cat and glazes. Nobody makes 12 more stages before version 1 wins dish 1.

**If it fails** (risk 7): each stage gets its own run, reached with its mark, instead of whole dishes. A stage the script cannot win is played by a person or an agent step by step in the same bench, and those steps are recorded. The claims stay the same.

### 9.3 What no script can judge

- Is "one shot bakes it" clear in the first 10 seconds, or annoying?
- Is a stolen jar exciting, or unfair? Does anyone carry a jar without being told twice?
- Can you tell the floor from the objects on a small phone, on all three dishes?
- Can you name each enemy from two metres away?
- Does `SFX_EMBER` tire the ear after ten minutes?
- Is the blinking in a crowd acceptable?
- Does the Cat make people smile?
- Did the player press Start again without being asked?

These stay open until the owner has played. They are listed in `PLAYTEST.md` and never block a step.

## 10. After 1.0

**Not in 1.0:** dishes 4 and 5, the potter's wheel, the second player, the level editor, saving, difficulty settings, Chinese text in play.

### 10.1 Roadmap, in this order

1. **1.1: live solids on PocketCart.** Done, section 5.8.
2. **1.2: two more dishes and the wheel.** Stages 4-1 to 5-6, two Cat fights, two songs, 12 more marks. The ending moves behind 5-6.
3. **1.3: the second player.** A cream jug on wheels (奶壶), controller 2, shared mends. Mover slot 1, `shot_fire(mover)` and the sprite count have room. **The processor time is not proven;** measure first.
4. **1.4: the bench, a level editor.** One stage in edit, eight in memory until power off, tested with one button. A stage prints as a code to share. Uses the 1,300 bytes kept in 7.8. Keeping stages after power off needs a battery in the template: a question for the lead then.
5. **Later:** all stages again with heat + 3; a daily stage made from a seed; a mode with one jar and no end.

**What is ready for 1.2.** Ground code 15 and map letter `K` for the wheel; heat 7 to 9; colours for both dishes (5.4). **Tiles are not ready:** 12 KB are free and the two dishes need 56. The three `bg-catlive` sheets take 24 KB; they could go if the chip painted over the Cat's own tiles, which the packer allows with `replaces: true`, but that was not tried. The rest would have to come from fewer pictures in a dish. A dish with two pictures (2 frames above, 2 below: 10 KB each), a Cat with one bank for both halves (2 poses and slot 0: 6 KB) and a card (2 KB) needs 28 KB, so two dishes 56 KB. The six more picture records, 3,696 bytes, no longer fit into one far bank: bank 0 has 2,928 bytes free, bank 1 800, bank 2 3,477 and bank 3 1,757. They have to be split. The enemy sets are used again.

The wheel (转盘) is a 3 by 3 turntable with a knob in the middle. A shot that hits the knob turns the eight cells around it, and everything on them, a quarter turn; then 2 seconds of rest. Drawing it is 8 cells, 2 frames. If its odd cases stay a problem, it carries only walls and slants and does not turn while anyone stands on it.

| Stage | Name | Idea | Waves | Heat |
|---|---|---|---|---|
| 4-1 | The Wheel | One wheel holds the only door to the stand: turn it shut | B4 / C3 A5 / F3 B3 | 5 |
| 4-2 | Thick Walls | Thick porcelain that pincers cut; slants on a wheel | K1 B2 / K2 A5 / K2 C3 | 6 |
| 4-3 | Twin Wheels | Two wheels, each with a stream on it: route the stream | M4 / F3 C3 / K2 S2 O4 | 6 |
| 4-4 | Bare Table | No walls at all, five lumps | B4 O3 / C4 M3 / K2 F3 A6 | 7 |
| 4-5 | The Crane | Moths by the dozen round the painted moon | O5 / O4 F3 / K2 O4 C3 | 7 |
| 4-6 | Two Paws | Two paws in turn; the second drags a jar with it | cat | 6 |
| 5-1 | Three Stands | The jars stand apart in three corners | B4 / M3 A6 / F3 C3 B2 | 7 |
| 5-2 | The Treadmill | Streams and a wheel that turns their direction | S2 M3 / K2 A6 / B5 F3 | 7 |
| 5-3 | The Chimney | Vents and slant tiles in one tall lane | C4 / F4 O4 / K3 C3 | 8 |
| 5-4 | Old Crackle | Every wall is cracked from the start; lumps are plenty | B5 M2 / S3 C3 / K3 F3 A6 | 8 |
| 5-5 | The Last Shelf | Four waves | A6 B3 / O4 M4 / S3 C4 / K3 F4 B3 | 9 |
| 5-6 | The Cat | Paw, tail, and the face at the top of the field | cat | 8 |

Some of these waves need enemies from different sets. In 1.2 a set can be changed between two waves, because the slots are written in every vertical blank anyway.

### 10.2 What the owner changes to tune the game

| To change | File | Needs |
|---|---|---|
| A stage's ground, jars, gates, waves, heat, lumps, glazes | `levels/*.txt` | `make-levels.mjs`, then a build |
| Enemy health, speed, chewing, points, warnings | `src/tune.c`, `foe_stats` | A build |
| What heat means | `src/tune.c`, `heat_table` | A build |
| The pot: speed, embers, chips, mends, lumps, gold time | `src/tune.c`, `pot_tune` | A build |
| How long a jar shines and sleeps, how far its light reaches, the restless time | `src/tune.c`, `jar_tune` | A build |
| What a shot does to each kind of ground | `src/tune.c`, `shot_rule` | A build |
| How walkers value walls | `src/tune.c`, `step_cost`, `slack` | A build |
| Glazes, vents, seeds | `src/tune.c`, `glaze_tune`, `glaze_back`, `vent_tune`, `seed_speed` | A build |
| The Cat: marks, rests, hits, bluffs | `src/tune.c`, `cat_moves` | A build |
| Points | `src/tune.c`, `score_tune` | A build |
| Colours of a dish, both tones, speed of the cycles | `art/dishes/<n>.json` | The art script, then a build |
| Songs | `src/songs.s` | A build |
| How a cue or an effect feels, all shelf texts | `game.json` | No new ROM |

After a change in tuning, record the runs again with `test/play.mjs --all` and read its table.

## 11. Originality

### 11.1 Borrowed habit, our twist

| Borrowed genre habit | Our twist | Side |
|---|---|---|
| One screen from above, on a grid, a vehicle that shoots in four directions | The vehicle is a fire-pot; its shot changes the ground instead of only removing it | Mechanic |
| Guard a base; lose it and the stage is over | Three jars that can be won back, and that you can carry to another place. Enemies come from all sides | Mechanic |
| **Theft defence: raiders come in from the edges, take the goods you guard and drag them off the screen while you chase them.** The clearest early example is Rip-Off, an arcade game of 1980 in which one or two players in vehicles guard fuel canisters | The goods act: a moon jar can be moved, and **an ember wakes it so that its light slows its own thief**. The jars stand among walls that you build, bake and break, and thieves walk by what those walls cost. Beaten thieves drop the jar, and it walks home when touched. Three jars a stage, new ones each stage, not one stock for the whole game | Mechanic |
| Walls you can break and walls you cannot | One wall with three states that you build, bake, mend and break; porcelain returns fire; broken walls still hurt | Mechanic |
| Other kinds of ground | Streams that carry, vents that breathe and bake, slant tiles that flip. No water that blocks, no cover, no ice | Mechanic |
| Power-ups | You make them yourself by baking a pot at a fixed place, and it takes time you do not have. Two of the four make the embers stronger for 15 seconds, one slows every enemy for 6 and one brings back a jar. No prize carriers, no pick-ups that armour the base, stop the enemies, destroy everyone or improve the gun for good | Mechanic |
| Several enemy types in one arena | Eight different bodies with eight ways to move; seven of the eight never shoot | Mechanic |
| Waves and a stage number | Three short waves with a look ahead at who comes and from where | Mechanic |
| Extra lives | Mends with gold and a short comeback | Mechanic |
| A boss at the end of a world | One Cat, never hurt | Mechanic |
| Names, characters, the potter's story | Written here | Expression, new |
| Dishes, pictures, enemies, the Cat, letters | Drawn here by scripts. The looks are old and general pottery traditions, not the work of one maker; no known piece is copied | Expression, new |
| Stage layouts | Made here for a field of 14 by 12. No layout is taken from another game, and no agent looks one up | Expression, new |
| Songs and sounds | Written here as note data | Expression, new |

**The quick test, done twice.** Take away the pictures: is it still another game's rule set?

- **Against base-defence tank games: no.** The three-state wall, jars that can be won back and home-made power-ups are the core of play, and none of them comes from the genre's best-known game.
- **Against theft-defence games: one loop is shared, and we say so.** Raiders from the edges, goods dragged off, a chase. A player who knows that game will name it. What is left when that loop is taken away is still most of this game: the ground you bake and break, enemies that find a way through it, returned seeds, glazes, streams and vents, the Cat. And inside the loop the goods have two rules of their own. So it is a shared mechanic, not a copied game. Two things follow: the game's README names theft defence as a borrowed habit; and because the older game was known for two players side by side, **the second player in 1.3 needs a role of its own** (the jug cannot bake, it lays slip that carries), not just a second gun. The lead checks this again before 1.3.

Searches for other theft-defence games also gave a small 2024 game-jam tower defence in which enemies carry gold to an exit. It has no vehicle and no clay.

**Two themes that stand close.** There is a pottery party brawler from a large studio (2026): online, teams, in three dimensions, you play as pots that you shape. There is also a small clay-pot tower defence on itch.io. They share the material, not the play or the look. Builders must not look at either for reference.

### 11.2 Name check, 2026-12-24

**Chosen: Emberpot / 小炉守月**

| Where | Query | Found |
|---|---|---|
| IPONZ, trade mark search by title, all classes | `emberpot`; `ember AND pot`; `小炉守月`; `守月` | No results |
| IPONZ | `ember` (also a proof that the search works) | 26 cases, none with "pot". Nearest in class 9 or 41: EMBER SWORD (1207900, protected, 9, 41, 42), EMBER (777669, a console maker's company, expired, 9), EMBER (1139959, registered, 9, 10), Wo Long 2 Wings of Ember (1329278, accepted, 9) |
| IPONZ | `kiln` (control, second search) | 9 cases, all bricks, kilns and a craft studio |
| Steam, store search | `Emberpot`; `Ember Pot`; `小炉守月` | 0; 0; 0 |
| GitHub, repositories | `"Emberpot"`; `"小炉守月"` | 0; 0 |
| GitHub | `"Ember Pot"` | 2: a restaurant site and an empty project |
| itch.io, site search | `Emberpot` | No game of this name. Nearest: Emberpost (a solo role-playing book and its small free games), Emberpop (an effects pack), Emberpath |
| itch.io | `Ember Pot`; `小炉守月` | No game of either name |
| **Apple App Store**, its search service, stores US, NZ and CN | `Emberpot`; `Ember Pot`; `小炉守月` | No app of any of these names. Nearest: Emberforge, Emberwick, Emberbound, Ember Duelist |
| **Google Play**, NZ store search | `Emberpot` | No app of this name; only apps with "Ember" |
| **Homebrew:** NESdev wiki, whole-wiki search | `emberpot`; `moon jar` | No results |
| **Homebrew:** NES World's full homebrew list, one page of 1.4 MB | Looked for ember + pot, moon jar, three moon, kiln, potter | None |
| **Board games**, web search with the big board game site named; its own search service needs an account | `"Emberpot" OR "Ember Pot"` | None. Nearest: Emberleaf, Emberheart (both 2025). Also EMBERFROST |
| **Toys**, web search | `"Emberpot" OR "Ember Pot" toy OR figure OR plush OR trademark` | None. Nearest: Little Embers (plush), Ember Toys (figures), EMBER LAB (a registered US mark for toys) |
| Web | `"Emberpot" game OR toy OR trademark`; `"Emberpot" NES homebrew OR nesdev OR itch.io OR indie game` | None |
| Web (Chinese) | `"小炉守月" 游戏`, and with 桌游, 玩具, 手游 | None |
| Web | The idea in words: a small fire-pot on wheels, moon jars, baked clay walls | No game with this idea; the two pottery games named above |
| WIPO Global Brand Database | | **Not searched.** It has a robot check that an agent must not pass. Left for the owner: `EMBERPOT` and `小炉守月` |

**Reserve: Three Moon Jars** (with 小炉守月 kept as the Chinese name), checked in full on the same day in case WIPO shows a problem.

| Where | Found for `Three Moon Jars` |
|---|---|
| IPONZ | `moon AND jar`: no results. The words apart give many old marks (NEW MOON, BLUE MOON), none together |
| Steam; GitHub | 0; 0 |
| itch.io | No game of this name. Nearest: a studio called Three Moon Games |
| App Store US, NZ, CN; Google Play NZ | No app of this name; moon calendars |
| Web: games, board games, toys, marks | None. Nearest: 13 Moons, Moons (board games) |
| Homebrew lists | None |
| WIPO | Left for the owner |

**Names dropped on the way**

| Name | Why |
|---|---|
| Cobalt Spout / 青花小壶 | Not in use itself, but a web search shows COBALT registered in the United States in 2019 for game software. It also names only one of the dishes |
| Spout & Saucer / 小壶守盏 | No game of this name, but itch.io has "Saucer Tank: Milk Tea Defense", a free base-defence tank game made for a jam this December about guarding a tea station. With a teapot hero that would be too close in name and in theme. Also one letter from "Sprout & Saucer Café", an art pack. **The tea theme was dropped with the name** |
| Teacup Watch | Clear on Steam and GitHub, but it belongs to the dropped theme |

## 12. Build plan

### 12.1 Who owns what

Six roles, **at most five at work at once** (12.3). Nobody edits another role's file; ask its owner or the lead.

| Builder | Files |
|---|---|
| **1. Core** (assembly) | `src/field.s`, `path.s`, `shots.s`, `move.s`, `draw.s`, `core.h`, the profile switch, the bench scene of 7.7 |
| **2. Play** (C) | `src/main.c`, `play.c`, `pot.c`, `foes.c`, `wave.c`, `cat.c`, `hud.c`, `cards.c`, `game.h`, `tune.c`, `tune.h` |
| **3. Scene art** | `art/mock.mjs`, `art/make-bg.mjs`, `art/dishes/**`, `assets/chr/bg-*.png`, `src/gfx_bg.s`, `src/scene.c`, `scene.h` |
| **4. Sprite art** | `art/make-spr.mjs`, `assets/chr/spr-*.png`, `src/gfx_spr.s`, `gfx_spr.h`, `art/make-cover.mjs`, `assets/cover.png` |
| **5. Stages and tests** | `levels/*.txt`, `art/make-levels.mjs`, `src/levels.s`, `test/play.mjs`, `test/gates.json` |
| **6. Sound** | `src/sound.s`, `sound.h`, `songs.s` |
| Lead | `SPEC.md`, `game.json`, `README.md`, `PROVENANCE.md`, `PLAYTEST.md`, putting the parts together, release |

`cfg/`, `tools/`, `runtime.s`, `far.s` and `pcart.*` stay equal to the template of this round. The art and level scripts are run by hand and their output is committed, so the build stays the template's.

**Any builder may be cut off.** So:
- each keeps `notes/<role>.md` in the game folder with three lists: **done, in progress, next**, and writes to it after every finished piece, not at the end;
- work is handed over in pieces that build and pass the gates that exist at that moment. A half-made thing stays behind a stub: an empty function, a placeholder sheet, a stage left off the list;
- a header changes only through the lead, in one commit together with every file it breaks.

### 12.2 Contracts

The headers are real files in `src/`. This is what their names mean. **"Writer" is the only side that may change an array during play.** Setting up a slot (a new enemy, a new shot) is always done by the side that makes it.

**Frame order** (`play_frame` in `play.c`)

| # | Call | Owner | Note |
|---|---|---|---|
| 1 | `draw_begin`, `pot_update` | Play | Buttons to `m_dir`, `m_speed`, clay, shots, the jar on the lid |
| 2 | `foes_think` | Play | Answers `m_ev` of the last frame; at most 2 new directions |
| 3 | `move_all` | Core | Clears `m_ev`, counts timers, moves, chews, lands, sets `m_ev` |
| 4 | `shots_step` | Core | Clears `rep_n`, moves shots, fills the list |
| 5 | `touch_step` | Core | Adds to the list |
| 6 | `reports_apply` | Play | The whole list, in order |
| 7 | `jars_update`, `glazes_update`, `waves_update`, `vents_update`, in a Cat stage `cat_update` | Play | |
| 8 | `path_step(1 or 2)` | Core | 1 when `rep_n` > 2 or `field_waiting` > 4 |
| 9 | `hud_step` | Play | At most one part, 16 bytes |
| 10 | `field_flush` | Core | At most 4 cells, never more than the queue has room for |
| 11 | `scene_step` | Scene art | |
| 12 | `draw_all` | Core | |
| 13 | `cues_send` | Play | At most one event, one cue and one panel effect a frame |
| 14 | `snd_update` | Sound | |
| 15 | `pc_frame` | Template | |

While paused only 9, 14 and 15 run.

**Ground.** A cell number is `row * 16 + column`, column 1 to 14, row 0 to 11. Columns 0 and 15 always hold brick.

| Name | Encoding | Writer |
|---|---|---|
| `field[cell]` | A `G_` number | Core, through `field_set` and `field_load` |
| `under[cell]` | The floor's block number, 0 to 103 | Scene art, in `scene_load` |
| `special[cell]` | A block to show instead of the ground's own; 0: none | Play; call `field_redraw(cell)` after a change |
| `field_waiting` | Cells not drawn yet, 0 to 32 | Core |
| `row_n`, `field_row(cell, first)` | Draws `row_n` (1 to 3) blocks `first`, `first + 1`, `first + 2` from that cell to the right, rules untouched. `first` = `FF`: what the rules say. Columns outside 1 to 14 are left out, so a cell in column 0 or 15 is fine. Returns 0 and does nothing without room | Play calls |
| `cover_on`, `cover_x0/x1/y0/y1[2]` | Number of boxes, 0 to 2; columns and rows, both ends included. Box 0 is the paw or tail, box 1 the arm | Play |
| `log_n`, `log_cell[8]`, `log_ground[8]` | `log_n` counts all changes for ever, modulo 256; the newest is at `(log_n - 1) & 7` | Core |

**Distance maps.** `path_home`, `path_exit`: cost by cell, 0 to 254; 255 no way; writer Core. `goal_n`, `goal_cell[8]`: the goals of the home map; writer Play (`foes.c`), which then calls `path_dirty()`. `field_set` calls `path_dirty()` by itself.

**Movers.** Slots 0 and 1 are pots (1 is off in 1.0), 2 to 11 enemies.

| Name | Encoding | Writer |
|---|---|---|
| `m_kind` | `K_` number | Play |
| `m_x`, `m_y` | Screen position of the middle: x 16 to 239, y 32 to 223 | Core |
| `m_sub` | Sixteenths of a pixel along `m_dir`, 0 to 15 | Core |
| `m_dir` | 0 right, 1 down, 2 left, 3 up, 4 stands | Play |
| `m_speed` | Sixteenths of a pixel a frame, 0 to 63, so 32 is 2 pixels. Core halves it for `MF_JAR` and again for `MF_SLOW` | Play |
| `m_hp` | Health left | Play |
| `m_state` | `MS_`, below | Both, as below |
| `m_timer` | Frames; Core counts to 0 and then raises `ME_TIMER` once | Play sets |
| `m_flags` | `MF_` bits. `BIG` claims cells; `THIEF`, `BREAK`, `SHELL` from `foe_stats`; `JAR` carries; `GOLD` cannot be hurt; `BLINK` drawn every second frame | Play; `MF_SLOW`: Core |
| `m_ev` | `ME_` bits, for one frame | Core |
| `m_hit` | The ground that raised `ME_BLOCKED` | Core |
| `m_next` | The cell it is going to, chewing or hopping to. A big enemy claims it | Play |
| `m_frame` | `FR_` or `POT_` number | Core for walking, Play for `FR_SPECIAL` and the pot's burst |
| `m_z` | Pixels above the ground in a hop | Core |

| State | What Core does | Who starts and ends it |
|---|---|---|
| `MS_OFF` | Nothing; the slot is free | Core ends a life here |
| `MS_ENTER` | Climbs in over the rim. Cannot hurt or be hurt | Play starts it with 16 frames; Core goes on to `MS_WALK` or `MS_FLY` |
| `MS_WALK` | Moves on the ground, lines up, follows streams | Play |
| `MS_CHEW` | Stands. At the end of the timer it makes `m_next` floor, raises `ME_CHEWED` and walks on | Play starts it with the time from `foe_stats` |
| `MS_WAIT` | Stands. The timer raises `ME_TIMER`. Winding, aiming, raising a claw, resting | Play |
| `MS_DASH` | As walking, but wet and cracked walls in the way become floor; anything else raises `ME_BLOCKED` | Play starts it with a timer |
| `MS_HOP` | In the air towards `m_next` for the timer's frames, over anything. On landing wet clay becomes floor; `ME_LANDED` | Play, which asks first that `m_next` is not brick, porcelain, a slant or a stand |
| `MS_FLY` | Moves by `m_dir`, ignores the ground, adds the wave of the moth | Play |
| `MS_BEATEN` | Shows `FR_HURT`; the timer ends in `MS_OFF` and `ME_GONE` | Play starts it with 8 frames |

`ME_CENTRE`: stands on the middle of a cell. `ME_EDGE`: walked out over the rim at a gate. `cell_free(cell)`: 1 if no big enemy claims it. `row_load(cell)`: big enemies with a claim in that row. `mover_at(cell)`: the first mover that touches the cell, or `FF`. `slow_x`, `slow_y`: the middle of the awake jar, `slow_x` 0 for none; `slow_all`: ice-crack; writer Play. Core looks at two movers a frame for the jar's light.

**Shots.** 0 to 3 embers, 4 to 7 seeds. `s_on` 0 or 1; `s_x`, `s_y` the middle; `s_dir` as `m_dir`; `s_who` the mover that fired; `s_flags`: `SF_HEAVY` oil-black, `SF_PIERCE` the golden pot, `SF_BACK` a seed that came back: it hurts enemies, 2 damage. All written by Core. Play sets `fire_flags`, then `shot_fire(mover)`; 0 means no free shot.

**Reports.** `rep_what`, `rep_cell`, `rep_who`, `rep_arg`, `rep_n` of them, at most 20. **It cannot overflow:** a shot makes at most one ground report and one mover report a frame (it stops looking after the first of each), a pot at most two. If it ever is full, the new report is dropped and `rep_lost` counts it; a test run with `rep_lost` above 0 is a bug.

| Report | `rep_cell` | `rep_who` | `rep_arg` | Core has already |
|---|---|---|---|---|
| `R_BAKE`, `R_CRACK`, `R_SMASH` | The wall | The shot | | Changed the ground and ended the shot |
| `R_POT` | The glaze pot | The shot | | Ended the shot |
| `R_POT_LOST` | The glaze pot | The shot or mover | | Made it floor |
| `R_BOUNCE`, `R_TURN` | The wall | The shot | | Turned the shot, cracked or flipped the wall |
| `R_STAND` | The stand cell | The shot | 0 ember, 1 seed | Ended the shot |
| `R_JAR` | Its cell | The jar | | Nothing; the ember goes on to the thief |
| `R_FOE` | | The mover | Damage | Ended the shot unless it pierces |
| `R_SHELL` | | The mover | | Ended the shot |
| `R_PLAYER` | | The pot | 0 seed, 1 body | Ended the seed |
| `R_CAT` | The cell | The shot | | Ended the shot |
| `R_TAKE_JAR` | | The jar | | Nothing |
| `R_TAKE_POT` | The glaze pot | The pot | | Nothing |
| `R_SHARDS` | The cell | The mover | 1 | Made it floor |

Core never plays a sound, sends a cue or gives points.

**Jars.** `j_state` (`J_HOME` stands on `j_cell`; `J_CARRIED` by `j_who`; `J_LOOSE`; `J_FLYING` home; `J_ON_LID`; `J_LOST`), `j_x`, `j_y` the middle, `j_cell` its home, `j_awake`: 1 to 127 seconds of light left, 128 + seconds of sound sleep left, 0 can be woken. Writer Play, except that Core moves `j_x`, `j_y` with a carrier. Core draws loose, flying, carried and lid jars; a jar at home is a block.

**Drawing.** `draw_effect(id)` puts an `EF_` drawing at `ef_x`, `ef_y` for this frame: at most 8 calls and 12 sprites; more are dropped. `draw_left_out`: objects without room this frame.

**Tables in `tune.c`.** Bytes only, fixed columns (`tune.h`), used by C by name and by assembly as `_foe_stats`, `_shot_rule` and so on with the same offsets.

| Table | Columns, in order |
|---|---|
| `foe_stats`, 12 a row, `K_` order | Health; speed; chew wet, baked, cracked (0: goes round); half the side of its box in pixels; points in tens; flags; mind; frames of warning; frames of rest (for the mouse: of the dash); sprite palette |
| `heat_table`, 3 a row | Speed in sixteenths of the normal; frames between entries; frames between a cricket's shots |
| `shot_rule`, 2 a row, `G_` order | Action for an ember, for a seed: `SA_PASS`, `STOP`, `BAKE`, `CRACK`, `SMASH` (to shards), `CLEAR` (to floor), `BOUNCE`, `TURN`, `POT`, `POT_LOST`, `STAND`. A heavy ember turns `BAKE` and `CRACK` into `SMASH` |
| `step_cost`, `slack` | 7.5 |
| `pot_tune` | Speed; slide speed; slide from; ember pixels a frame; ember gap; embers in flight; chips; safety; gold time in 4 frames; most lumps; a lump every; mends; most mends; frames a press is remembered |
| `jar_tune` | Seconds of light; seconds of sleep; reach in pixels; hop speed; restless after seconds |
| `glaze_tune`, 3 a row, `GZ_` order | Time in 4 frames; embers in flight; gap. 0: as the plain pot |
| `glaze_back`; `seed_speed`; `vent_tune` | Seconds; sixteenths of a pixel; warning, steam, rest in frames |
| `cat_moves`, 12 a row | Hits; away; look; mark; reach (paw: rows a frame, tail: frames a column); hold; jerk; hits for a jerk; leave; bluffs in 256; hits between two groups; two slaps from this hit on (0 never) |
| `score_tune` | In tens: jar brought back, jar at the end, wall, gold rim, the Cat |

**Blocks and pictures (`scene.h`).** A block is `block_tile[block * 4 + corner]`, corners top left, top right, bottom left, bottom right, and `block_pal[block]`. Blocks 0 to 24 mean the same in every picture. Floor art starts at 32, in a Cat picture at 48. `BLK_WET_2` and `BLK_BAKED_2` are used where column + row is odd. The Cat's 16 blocks from `BLK_CAT` on:

| Offset | Paw pictures (1-6, 3-6) | Tail picture (2-6) |
|---|---|---|
| 0 to 2 | One row of the arm; the same row repeats | Tail going right, top row: body, tip, tip |
| 3 to 5 | Paw, first row | The same, bottom row |
| 6 to 8 | Paw, second row | Tail going left, top row: tip, tip, body |
| 9 to 11 | Paw, third row | The same, bottom row |
| 12 to 15 | Left eye, two blocks; right eye, two blocks | Free |

| Function | Meaning |
|---|---|
| `scene_load()` | Picture off. Set `load_dish`, `load_pic`, `load_tone`, `load_foes` first. Loads bank numbers, block tables, `under`, colours, `foe_base`. Then Core's `field_load()` draws |
| `scene_step()` | Every frame: bank clock by `pc_frames`, colour cycle; fills the split list again only when something moved |
| `scene_shake(frames)` | The field moves 2 pixels sideways and back |
| `scene_pose(0 or 1)` | Cat pictures only: both halves change bank |
| `scene_look(LOOK_)` | Plain, ice-crack, last wave (a touch darker), dark. Colours only |
| `scene_pot(coat)` | The pot's middle colour: 0 plain, 1 to 4 `GZ_`, 5 gold |
| `card_load(CARD_)` | Picture off; draws a full screen and leaves the picture off, so `cards.c` can write text. Slot 1 is `bg-hud` on every card |
| `card_step(CARD_)` | Every frame on a card: its moving parts |

On the message line and on cards, letter `c` from `$20` to `$5F` is tile `c + $60` (`HUD_CHAR`). `pc_text` does not add that by itself. Icons are the `ICON_` numbers; `ICON_FOE + K_` is an enemy.

**Sprites (`gfx_spr.h`).** Sprite slot 2 is `spr-pot` (tiles from `$00`), slot 3 `spr-fx` (from `$40`), slots 4 and 5 the enemy set (from `$80`). `gfx_foe[kind * FOE_FRAMES + frame]` points at: number of sprites; sprites on one line; first line from the middle (signed); lines (8 or 16); then for each sprite `dx, dy` (signed, from the middle), tile, attributes. A tile counts from the kind's first tile in its set; Core adds `foe_base[kind]`. `gfx_pot` and `gfx_effect` have the same form with real tile numbers. `foe_set_base[set * 8 + kind]` is 0 for a kind that is not in the set.

**Sound (`sound.h`).** All songs are read where they lie in the program, nothing is copied, so `music_play` may be called at any time. Asking for the song that is playing changes nothing. `sfx_play` may be called any number of times a frame. `snd_pause(1)` is silent from the next `snd_update`; the song goes on from the same note.

**Stages to Play.** `stage_load(n)`, n from 0 to 17, copies the record of 7.9 to `stage_rec`. Dish = n / 6. `stage_mark[n]`: four symbols of 3 bits, the first in the high bits; entry 0 is unused.

### 12.3 Order of work

**The lead decides every stop point** by looking at pictures and at scripted play, writes the decision with its reason into `PLAYTEST.md` under "Decided by the lead", and work goes on. The owner's own playtest is listed there as open and never blocks a step.

| Step | What | Who (at most five at once) | Done when |
|---|---|---|---|
| 0 | **Two pictures before other art.** The outline sheet: eight enemies in black, and in colour on five floors, at real size. One finished still of 1-5, console-legal, with its tile count (5.3). The game folder made from the template, with these headers and stubs | 3, 4; 5 writes the packer and the checker | The template with our headers builds and passes `boot`. The packer gives the bytes of 7.9. **Lead's stop:** each enemy can be named in black; no enemy sinks into a floor; the still has at least 42 unique cells and the pot is found at a glance at phone size. If not, the art is changed, not the rule |
| 1 | **Grey-box toy.** 1-1 with placeholder tiles: field, pot, embers, three-state walls, clay, beetle, cricket, jars that wake and can be carried. The seam split. The bench scene of 7.7 | 1, 2; 5 (`play.mjs` version 0); 6 starts the engine; 3 goes on with dish 1 | `boot`, `wall`, `clay`, `carry` pass. The enemy count is fixed by the table in 7.7. The seam shows no wrong line in 600 frames of shake and wall changes. **Lead's stop,** see below |
| 2 | Paths, thieves, waves, all eight minds, line count, restless rule. Dish 1's sprites and pictures in | 1, 2, 3, 4, 5 | 1-1 to 1-5 are played and won by `play.mjs` version 1. A crowd of five in one row stays under 25,000 cycles. The ring script has been tried |
| 3 | Glazes, mends, the paw, title, cards, two songs in | 2, 3, 4, 5, 6 (1 helps where it is slow) | `dish-1` and `cat-1` pass every gate, and after 1-6 a short ending shows: **from here on there is always a whole game.** Lead's stop: look at every shot, play the recorded run back |
| 4 | Dish 2: streams, mouse, shellback, the tail, its song and runs. The ending moves behind 2-6 | 2, 3, 4, 5, 6 | `dish-2` passes |
| 5 | Dish 3: vents, frog, pincer, the eyes, its song and runs. The ending with its three pictures behind 3-6 | 2, 3, 4, 5, 6 | `dish-3` and `win` pass |
| 6 | Tuning, cheats, cues, effects, cover, package, soak | 2, 4, 5, 6, lead | Every gate; then the ROM waits for the owner's playtest |

**The lead's stop in step 1** decides the game. There is no new player to watch, so these are the marks:

1. In `first-20`, the beetle comes through the opened lane and is hit in it.
2. In a run with no shots after wave 2, the cricket is beaten by its own seed, and the shot shows it plainly.
3. The scripted player, given the same score table, **bakes a wall on its own** at least twice in five plays of 1-1 with different openings, and in those plays keeps at least as many jars as with baking switched off. If baking never pays, the rule is decoration.
4. The lead, looking at 60 seconds of frames, can say what each wall is without being told.

If mark 1 or 4 fails, use the first fallback of risk 1. If mark 3 fails, raise the worth of porcelain (chew of baked up, seed damage up) and try once more. **For the owner's later playtest the pass mark is: a new player uses a baked wall on purpose within three minutes.**

### 12.4 Biggest risks

| Risk | Sign | Fallback |
|---|---|---|
| **1. The bake rule annoys.** Players who only want to clear a way need three shots | The marks of step 1; later the owner frowns at a wall | In `shot_rule`: baked goes straight to shards (two shots). Then: an ember fired from the very next cell skips "cracked". Last: baked only by holding B |
| **2. Crowded lines.** Enemies meet at the jars, so many share a row | `crowd` has an enemy gone for more than two frames in a row | `slack` 2; stands placed so that ways in are on different rows; pincers drawn two sprites wide; 4 big enemies |
| **3. The floor hides the action.** A rich painting under small enemies | In the still the lead needs more than a second to find the pot | Paler palette 1; no painting within one cell of the stand; the darker outline two pixels thick on the pot |
| **4. Frame time.** All numbers are estimates | Over 25,000 cycles in step 1 or 2 | In this order: enemies move in two halves on alternate frames at double speed; one decision a frame; effects at half rate; 4 big enemies |
| **5. The seam.** A bank switch inside the field has not been done in this template before | A wrong line in step 1 | Leave field row 6 free of painting on its top half. That costs the 8 crossing cells: dish 2 and 3 then have 40 and must take 2 cells of motif tiles for painting |
| **6. The Cat.** Its drawing, stamping and rules are the newest part | `cat-1` still has wrong cells after two attempts | Fight 2 becomes a second paw fight with streams; the tail moves to a later version |
| **7. The scripted player cannot win.** Everyone waits for it | Version 1 loses 1-4 or 1-5 | One run for each stage, reached by its mark; inputs recorded by hand (9.2) |
| **8. Too much art.** 12 pictures and 198 KB of tiles is a lot of drawing | Dish 2 takes longer than dish 1 did | 2 frames instead of 4; picture b used for stages 3 to 5 of a dish. Never fewer unique cells: the floor is the look of this game |

## 13. Points not taken

- **A shadow that falls across the painting.** The critique asked for a shadow method that works over the picture. We gave up shadows that fall on the next cell (5.2, rule 2). It is a small loss of depth. It saves tiles, keeps the painting whole and halves the cost of every change of ground.
- **Checking the order of panel effects in `gates.json`.** The tool can only count them, so the order is checked by `play.mjs` when a run is recorded, and the count by the gate (9.1).
- **A search inside the big board game site and the WIPO database.** The first needs an account, the second has a robot check. The board game check was done through a web search instead; WIPO is left for the owner.
- **One stage that holds all eight enemies.** Their tiles do not fit in 128 at once. Every enemy is in the game, at most six kinds in one stage.

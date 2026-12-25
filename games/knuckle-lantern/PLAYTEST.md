# Playtests

## Person playtest: not done yet

lywedo approved releasing this game before playing it (2026-12-23), on the condition that every test gate passed and the agent's own review of the screenshots was good. The form below is for that first play. Until it is filled in, nobody has held a controller on this game and nobody has heard its sound.

| Date | Minutes played | Won or lost | Fun, 1 to 5 | Played again without being asked? |
|---|---|---|---|---|
| _pending_ | | | | |

Three notes:

1. _pending_
2. _pending_
3. _pending_

Fun below 4 means another round on the design, not on the polish.

### New in 1.1.0, for the same playtest

The fight itself is unchanged, so nothing above needs a second look. Two things are new and need a hand on a phone:

- **Vibration**, on an Android phone in PocketCart: is a jab a tick and a knockout a thump, can you tell the slam from a heavy hit, and is a long jab combo pleasant or a buzz? The patterns were chosen by numbers and nobody has felt them. They live in `game.json`, so tuning them does not change the ROM.
- **Cheats**: are they funny for more than a minute, and does switching one on and off from the pause menu feel right?

### New in 2.0.0, for the same playtest

This version changes the fight, so the whole form above applies to it. Beyond that, a person should judge:

- **Length and difficulty.** Enemies have about half as much health again, there is one more of them in rounds 2 and 3, and they react sooner. A scripted player that uses every move wins in 1:34; a scripted beginner that never slams, whirls or picks up a weapon loses in round 3. Is a first game too hard, and does a win now take the right time?
- **The Lantern Whirl** (jump, then B): is it easy to throw on purpose, does the hang time feel good, and is landing next to an enemy fair?
- **Weapons:** is a weapon on the deck easy to see and pick up, is "hold B, then let go" a natural way to throw, and do you miss the Lantern Slam while armed? Is an enemy's flashing wind-up enough warning?
- **The stage:** does the floor read as running into the distance when the fight moves from side to side, and do the speed lines on a knockout feel like a reward or a distraction? Any torn or flickering line anywhere is a bug to report with the phone and browser used.
- **Vibration:** two new patterns, the whirl's short double tick and the pan's thud.
- **Sound:** six new effects (whirl, swing, knock, clang, break, throw), again never heard by anyone.

### New in 2.1.0, for the same playtest

Chain skills are new; the moves, enemies and rounds are those of 2.0.0. A person should judge:

- **Do the skills come at the right pace?** In scripted play the Lantern Burst (8 hits) goes off about twice a round, the Steam Blast (16) two to four times a match, the Lantern Festival (24) once or twice a match for punch-and-kick play and never for a script that uses every move. Too often, too rarely, or about right? The chain's time (128 frames) is the first number to change.
- **Is the game now too easy?** Three scripted players that lost in 2.0.0 win in 2.1.0. Wok takes half damage from skills: does a Festival on him still feel like a reward, and does it make him trivial?
- **Can you read the counter on a phone?** The tall digits, the `>16 STEAM` tag and the draining bar: do you see them while fighting, and did you understand what the chain is for without reading anything?
- **Do the skills feel earned and spectacular?** The flame ring is thin when fighters stand on one line. Does a skill going off by itself ever get in your way?
- **Flashes:** the Festival flashes the backdrop on each of its four volleys, 24 frames apart (2.5 a second). Comfortable to look at?
- **Vibration:** three new patterns (Burst, Blast, Festival), chosen by numbers. **Sound:** a tick that climbs with the count and three skill sounds, never heard by anyone.
- **The cheat** Endless Combo: fun, or does it make every fight the same?

### New in 3.0.0, for the same playtest

The moves, weapons and skills are those of 2.1.0. The game around them is new: a story, four stages with a walk to the right in each, three rivals, and all new scenery. A person should judge:

- **Does it look rich now?** Every stage has a new scene with a foreground in front of the fighters. Is each one busy and alive at a glance, and can you still see the fighters at once on every floor (Bao's red on the wine-coloured street and on the red carpets is the weakest pairing)? Which stage looks best, and which is still plain?
- **The walk to the right.** When a fight is won, `GO` blinks and the world slides past as Bao walks. Is it clear what to do, does it feel like going somewhere, and is one walk a stage enough?
- **The story.** Twelve cards with a few typed lines each. Charming, or in the way? Is skipping with Start obvious, and is the typing speed right? The words are in English only in the game; the Chinese is on the game's page.
- **The rivals.** Chili rushes, Mochi whirls and hops away, Noodle always has a rolling pin. Do they feel different to fight, or only look different?
- **Length and difficulty.** Scripted players finish in 3:10 to 3:30 with the cards skipped, and even the scripted beginner now wins without falling, so the game may be too easy. Falling sends you back to the start of the stage, not the game: fair, or too kind?
- **Stage 4** varies most between runs: is the first fight at the Golden Wok harder than Wok himself?
- **Sound:** one new chime, when `GO` appears. The stages share the fight tune and the cards have no tune of their own: does that feel thin?

### New in 3.1.0, for the same playtest

The fights, stages, story, weapons and skills are those of 3.0.0, so everything asked above still stands. What is new is how things look. A person should judge:

- **The title.** A big paper lantern hangs in front of the city and turns. Does it look round and solid on a phone, and do you find out by yourself that A or B gives it a punch?
- **The new Market Street.** The wine-coloured street is now blue and wet, with one tall wall of stalls behind it. Is it richer than the old one, can you still see the fighters at once, and is it too busy anywhere?
- **The posts on the walk.** A lamp, a neon sign, a stone lantern or a torch slides past close in front of Bao. Does the street feel deep when it does, or is something just in the way?
- **The lantern under `STAGE CLEAR!`** has a different picture in each stage: a chili, Mochi's face, a bowl of noodles, the stolen lantern. Can you tell what they are?
- **Pan and pin** now spin flat when they fly. Do they look better, and can you still follow them?
- **Lanterns, vane, umbrella, gong and plates** in the scenery turn slowly the whole time. Nice, or does it pull your eyes off the fight?

### New in 3.2.0, for the same playtest

Only on PocketCart, whose cartridge has a chip for it: many of the turning things are now solids that are drawn while you play. The fights are those of 3.1.0. A person should judge, on a phone:

- **The title.** The great lantern is bigger, has a gold fist on both sides and three small sky lanterns behind it. Give it a punch with A or B, a few times and fast. Does it feel good?
- **One landmark in each stage** is live: the bun and the lamps of Market Street, the rooster on the roofs, the dragon's head at the bridge, the lions, the wok and the stolen lantern at the gate. Do they make the place feel alive, or do they pull your eyes off the fight?
- **Pan and pin** follow the hand and tumble through the air. In a crowd they hang straight and look thinner. Do you notice the change, and does it bother you?
- **Crates** turn as they fall, roll when they fly and crumble where they break. Can you still tell at once where one will land?
- **The Lantern Slam's wave and the festival's bombs** are solids. Is it still clear what hits you and what does not?
- **Story cards** have an object that turns, looks about or rocks. Does it go with the portrait, or does it take over?
- **Speed.** Does the picture stay smooth and the sound clean on your phone, on the title and in a fight with three people in it?

## Agent playtest of 3.2, 2026-12-26

No substitute for a person: nobody has played this version yet. Thirty-one scripted runs, on a local PocketCart with the chip for solids and again in Mesen without it, for the ROM with sha256 `fb43dd74…e3529197`: 100,855 frames for each pass. No frame was late; the busiest took 28,411 of 29,780 cycles.

**The fights did not change.** The button presses recorded for 3.0.0 give the same events, vibration cues and results screens. With the chip, positions, speeds, health, weapons and the random numbers were also compared with 3.1.0 frame by frame in all 31 runs: they are equal, but for 36 blank frames in which a stage loads.

**What the 230 screenshots and the frame-by-frame films show.**

- The title is the strongest picture of the game now: a lantern almost half as high as the screen, with a gold fist that comes round (`title-later.png`).
- Each stage has something that looks at you or swings: the big lantern with its shadow play (`stage-1-names.png`), the rooster (`stage-2-mochi.png`), the dragon's head (`stage-3-fight.png`), the lions and the stolen lantern (`stage-4-fight.png`, `stage-4-travel.png`).
- The object on a card belongs to its rival at once: skewer, mochi rabbit, bowl of noodles, wok (`intro-stage-1-card.png`, `story-cards-stage-2-card.png`, `story-cards-stage-3-card.png`, `stage-4-card.png`). On the cards of the beaten it lies on its side (`story-cards-beaten-2.png`).
- A pan or a pin follows the hand through a wind-up and a throw (`enemy-weapons-pan-warning.png`, `weapon-pan-wind-up.png`, `weapon-crate-pan.png`).
- The lantern bombs of the festival are easy to see against the gold and purple street (`combo-festival-bombs.png`, `combo-festival-last-volley.png`).

**What looks weak.**

1. The wave of the Lantern Slam. It starts as a round flame and opens into a burning ring with tongues, but beside two people the sprite limit takes the tongues, or an end of the ring, for a few frames (`moves-slam.png`, `moves-slam-spread.png`).
2. In a crowd a pan or a pin hangs straight and thin for much of the fight, so the live weapons are at their best with one enemy or on a walk.
3. A pan that lies on the floor is seen from the side and looks a little like a bowl.
4. The gold cap at the foot of the title's lantern touches the wrist of the fist.
5. The lantern under `STAGE CLEAR!` still gets only the sprites that the fighters leave over, and in stage 4 it hangs over the gold letters of the sign (`stage-4-clear.png`).
6. After Wok falls, the stolen lantern turns under the words while a lantern still hangs in his gate behind it.
7. On the rooftop only the rooster is live, and the floor is still the least finished of the four.

## Agent playtest of 3.1, 2026-12-25

No substitute for a person: nobody has played this version yet. Thirty-one scripted runs, on the live PocketCart and again in Mesen, for the ROM with sha256 `90707e01…9b162e01`: 100,855 frames for each pass. No frame was late; the busiest took 28,086 of 29,780 cycles.

**The fights did not change.** The button presses recorded for 3.0.0 give the same events, vibration cues and results screens here. Positions, health and the state of the game were also compared with the released 3.0.0 frame by frame, in all 31 runs: they are equal, but for one blank frame in each of seven runs, where a stage now loads a little sooner.

**What the 230 screenshots and the frame-by-frame films show.**

- The title's lantern reads as a real, round lantern: ribs, gold caps, a fist that comes round the side, a tassel that swings after it (`title-later.png`).
- Market Street is now the richest of the four: Bao's stall with its steamers, a stepped alley, a cook pulling noodles, a plate shop, roofs with washing and a cat, lamplight on wet stones (`stage-1-names.png`, `stage-1-chili.png`).
- The posts lean as the camera passes and show one side, the front, then the other (`stage-1-travel.png`, `stage-2-travel.png`, `stage-3-travel.png`, `stage-4-travel.png`).
- The lantern under the words is easy to read in all four stages (`stage-1-clear.png` to `stage-4-clear.png`).
- `LANTERN BURST!`, `STEAM BLAST!` and `LANTERN FESTIVAL` now stand in the middle of the screen (`combo-burst-ring.png`, `combo-steam-blast.png`, `skills-every-stage-s4-festival.png`).
- No torn line in 419 frames of the four walks, looked for by a script that finds torn lines planted for it. It cannot see a tear inside a line of one plain colour.

**What looks weak.**

1. The posts are thin sticks with a solid head. The pole itself does not look round.
2. The things that turn in the scenery have four views each, so close up they step more than they turn.
3. After Wok falls, the stolen lantern turns under the words while a lantern still hangs in his gate behind it.
4. When its line is full, a flying pan loses half of its disc for a few frames. It was worse before.
5. The lantern under `STAGE CLEAR!` can lose a piece behind Bao or a beaten enemy, since it only gets the sprites they leave over.
6. The rooftop, the bridge and the gate have new objects but the old floors, and the rooftop's floor is still the least finished.
7. Only the lantern on the title answers to a button, and nothing on the screen says so.

## Agent playtest of 3.0, 2026-12-23

No substitute for a person, as before. Thirty-one scripted runs, on the live PocketCart and again in Mesen, for the release bytes (sha256 `5158f613…70b118a4`). No frame was late; the busiest took 27,823 of 29,780 cycles.

**What the 230 screenshots show.**

- Four places that look nothing alike: a wine-dark market street with stalls, cooks and a painted 夜市 (`stage-1-chili.png`), an indigo rooftop under neon boards (`stage-2-mochi-fight.png`), a bridge over a canal with a dragon dance on the far bank (`win-s3-fight.png`), and the Golden Wok's front with its sign, kitchens and jade lions (`win-s4-wok.png`).
- The stolen lantern hangs in the gate, glowing, all through the fight with Wok (`stage-4-wok-and-lantern.png`).
- `GO!` on the banner and the arrow at the right edge; the scenery has moved on by the second fight (`stage-1-travel.png`, `stage-1-travel-end.png`).
- Each rival arrives with his or her own head, colours and pose (`stage-1-chili-arrives.png`, `stage-2-mochi-arrives.png`, `stage-3-noodle-arrives.png`).
- The cards: the stall and its lantern (`intro-intro-1.png`), a portrait and a view of the place for each stage (`story-cards-stage-3-card.png`), the rivals' beaten faces (`story-cards-beaten-1.png`), Wok on his steps with a bun (`win-ending-1.png`), everyone eating under the lantern (`win-ending-2.png`).
- The three skills in the new scenes (`win-s2-burst.png`, `skills-every-stage-s3-steam.png`, `skills-every-stage-s3-festival.png`).

**What looks weak.**

1. The scenery above the floor is 72 lines in three bands, and the bands are divided by flat lines right across the screen, so every scene reads a little as stacked ribbons. That is the price of bands that scroll at different speeds.
2. The banner (`GO!`, `STAGE CLEAR!`, a skill's name) blanks the middle of the top band while it shows.
3. All fighters share one body; a rival is a head, three colours and a habit.
4. The rooftop's floor is the least finished of the four, and stage 1's festival changes little beyond the top band and the colours.
5. A walk moves the far scenery by only 14 to 95 pixels while the floor moves 256, so the second fight of a stage is "further along", not a new view.
6. The cards' fireworks and steam stand still: a card has one colour cycle, and the lantern's glow uses it.
7. Balance was tuned against scripted players only, and they find the game easy.

## Agent playtest of 2.1, 2026-12-23

No substitute for a person, as before. Twenty-two scripted runs, on the live PocketCart and again in Mesen, for the release bytes (sha256 `f573e2e4…c0da7c1d`): 35,768 frames, about ten minutes of game time for each pass. No frame was late; the busiest took 28,195 of 29,780 cycles.

**What the 129 screenshots show.**

- The counter is the first thing the eye finds on the HUD: tall digits, `HITS >16 STEAM` beside them and the bar under it (`combo-burst-count.png`, `cheat-endless-combo-still-there.png`).
- The Burst: the banner, speed lines, and a ring of flames running out past the enemies (`win-combo-ko.png`, `combo-burst-ring.png`).
- The Blast turns everything above the deck to white billows and the deck to cold blue, with puffs over the enemies as they fly (`combo-steam-blast.png`, `combo-steam-puffs.png`).
- The Festival is the loudest picture in the game: a gold sky of lanterns and fireworks, a lit market, a warm deck, lantern bombs in the air (`combo-festival-bombs.png`), and a white flash on the last volley (`combo-festival-last-volley.png`).
- The chain goes when Bao is hit (`combo-reset-hit-count-gone.png`) and when time runs out (`combo-reset-timeout-count-gone.png`); with the cheat it stays (`cheat-endless-combo-still-there.png`).
- The title says `CHAIN HITS = SKILLS` under the controls (`title-later.png`).

**What looks weak.**

1. The Burst's ring is eight small flames; at full reach, or with fighters on one line, it reads as sparks more than a ring.
2. The skill banner is English only, and it covers the middle of the sky for its 50 frames.
3. A lantern bomb crossing the market band looks like one of the stall lanterns for a moment.
4. The steam backdrop is a pattern that repeats every 32 pixels.
5. After the last knockout of a round the count stays on screen until the end card.
6. The balance and the pace of the skills were tuned against scripted players only, and the skills make the game easier.

## Agent playtest of 2.0, 2026-12-23

As for 1.0 below, this is no substitute for a person. Sixteen scripted runs, on the live PocketCart and again in Mesen, for the release bytes (sha256 `643959c6…cde5994b`): 29,058 frames, about eight minutes of game time for each pass. No frame was late; the busiest took 27,977 of 29,780 cycles.

**What the 98 screenshots show.**

- The title is a showpiece: a tall logo with 灯笼擂台 on a signboard, skyline, signs, crowd and a wet floor sliding past at five speeds, and Bao's portrait in the corner (`title-early.png`, `title-later.png`).
- The stage has depth: with the fight on the far left or right the floor strips shear and the signs and skyline slide by different amounts (`camera-left.png`, `camera-rest.png`, `camera-right.png`). The splits show no torn line in either emulator.
- The whirl reads as a spin, with a ring of fire around Bao (`whirl-hit-2.png`); its last hit flings the enemy under a backdrop of speed lines (`whirl-last-hit.png`).
- Weapons read in the hand and on the HUD, where a picture of the weapon and its hits left sit by Bao's bar (`weapon-pin-pickup.png`, `weapon-pin-hit-1.png`, `weapon-pan-hit.png`); a thrown pan flies with a streak (`cheat-pan-in-hand-pan-bounce.png`). Enemies raise a flashing weapon before they swing (`enemy-weapons-pin-warning.png`, `enemy-weapons-pan-warning.png`).
- A knockout is now the loudest picture in the game: speed lines above the deck, a 32-pixel burst, the banner (`win-combo-ko.png`, `win-final-ko.png`).

**What looks weak.**

1. A rolling pin lying on the deck is small and easy to miss (`weapon-pin-on-deck.png`).
2. When three fighters line up in depth, the 8-sprites-a-line budget drops the pan's disc or half of the whirl's ring for a frame (`enemy-weapons-pan-hit.png`).
3. The frying pan is drawn edge-on when held upright and looks narrow.
4. Tofu's own whirl is only caught half hidden behind Wok (`win-tofu-whirl.png`), and no run shows an enemy stepping out of Bao's whirl.
5. Fighters are the same size wherever they stand; only their place on the floor and their shadow say how far back they are.
6. The balance was tuned against scripted players only.

One fault of 1.0 and 1.1 was found and fixed on the way: when Wok charged into a wall his move never ended, and the fight stood still until someone hit him.

## Agent playtest of 1.0, 2026-12-23

This is not a substitute for the playtest above. An agent cannot hold a controller, hear sound or feel timing. It played the game only through scripted button presses, and looked at still pictures.

**What was played.** Six scripted runs, on PocketCart and again in Mesen, for the release bytes (sha256 `994ee20b…c474b901`): 17,450 frames, a little under five minutes of game time for each pass.

| Run | What happened |
|---|---|
| `boot` | The title appears with music |
| `moves` | Every move is thrown at an enemy and connects: jab, cross, uppercut, kick, spinning kick, flying kick, rush punch, slide, Lantern Slam |
| `win` | A recorded player clears all three rounds: 0:52 on the results screen, best combo 20, 24 damage taken; then Start plays again |
| `lose` | With no buttons pressed, Bao is knocked out after about 72 seconds; "TRY AGAIN?" appears; Start is fighting again within 2 seconds |
| `pause` | Start pauses, sound stops, Start resumes |
| `soak` | Two minutes of random button mashing: round 1 is cleared, and round 2 is under way, with no late frame |

**What the 49 screenshots show.**

- A hit reads at a glance: the victim turns bright yellow and orange, a star bursts at the fist or foot, the damage number pops up, and "3 HITS!" up to "20 HITS!" counts on the HUD (`moves-spin.png`, `win-combo-ko.png`).
- The third punch sends an enemy into the air with dizzy marks, fully on screen even beside a wall (`moves-launch.png`); the boss bounces off the right edge (`win-wall-bounce.png`).
- The Lantern Slam whites out the screen for two frames (`moves-slam-flash.png`), then bursts race away along the deck on both sides (`moves-slam-spread.png`, `win-slam-wok.png`).
- The last knockout of a round floods the stage with light under a "K.O.!" banner (`win-final-ko.png`).
- The title, round card, results and try-again screens are clean and readable (`boot-title.png`, `moves-card.png`, `win-results.png`, `lose-try-again.png`).

**What an agent could not judge, and what looks weak.**

1. **Sound.** The music and effects were composed and levelled by numbers only. A second model compared the written melodies with known tunes and found none too close, but no one has listened.
2. **Difficulty and length.** The recorded player wins in under a minute and loses a quarter of its health; a player who does nothing survives over a minute; random mashing clears round 1. It may be too easy and too short for more than a few plays.
3. **Feel in motion.** Hitstop, shake and buffering are in and measured in frames, but whether they feel right in the hand is a person's call.
4. Impact effects are small (16 pixels), the boss shares the others' body with a bigger head, and the same button presses always give the same fight.

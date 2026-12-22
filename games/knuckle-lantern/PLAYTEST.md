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

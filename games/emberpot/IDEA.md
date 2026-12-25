# Third flagship game: three ideas

The direction (the lead's choice): one screen seen from above, a grid, a small vehicle or creature that shoots, ground you can break and use, a base to guard, waves from the edges, many hand-made stages.

All three ideas keep clear of the first game (a neon night brawler, seen from the side) and the second (a bright side-scrolling run, jump and shoot game).

## Idea A: Emberpot (小炉守月)

- **Hook.** You are a little fire-pot on wheels, fighting on a painted dish, and your embers bake the clay they hit: one shot turns a soft wall into hard white porcelain that throws enemy seeds back, three shots smash it. Bugs and wind-up toys climb over the rim to carry off your three sleeping moon jars, but an ember wakes a stolen jar and its light slows the thief, so you can still chase it down before the edge.
- **Why it is fun for three minutes.** One button both builds and breaks, so every shot is a small choice. A theft starts a chase, not a game over, so each wave has a scare and a rescue. A stage lasts about a minute.
- **Art style in one line.** The whole screen is a glazed plate: brushwork on porcelain, with one painted animal as big as a quarter of the dish that moves under your wheels, and enemies in solid warm colours on top.
- **Biggest risk.** The bake-then-break rule could feel wrong in the first minute to someone who only wants to shoot through walls.

## Idea B: Thimble Front (working title, no name check)

- **Hook.** You are a beetle in a thimble on a huge embroidery hoop, and your shots are stitches: two stitches in line pull a thread tight, and the thread is a wall. Moths eat the cloth from the edges, and where the cloth is gone nobody can walk, you included.
- **Why it is fun for three minutes.** You draw your own maze in seconds and watch the wave run into it. The board shrinks, so the end of each stage is tense.
- **Art style in one line.** Cross-stitch: every tile a small pattern of coloured X marks on linen, with button and bead scenery.
- **Biggest risk.** Threads between any two points need many tile changes in one frame and shapes the background grid draws badly. Threads limited to straight lines may be too plain.

## Idea C: Slack Water (working title, no name check)

- **Hook.** You steer a stubby harbour tug that fires salt shot, and the tide comes in and goes out every twenty seconds: at low water the sandbanks are walls, at high water everything floats over them. Rafts of raiders drift in with the tide towards your lighthouse.
- **Why it is fun for three minutes.** The same map is two maps, and the clock on screen tells you when it will change. Planning for the next tide is a clear, quick puzzle.
- **Art style in one line.** A wood-block print of a harbour: flat inks, bold black outline, foam lines, a paper sky.
- **Biggest risk.** Changing half the board at each tide costs a visible wipe over many frames. "Water you cannot cross" is also close to the ground that the genre's best-known game uses.

## Recommendation: Emberpot

1. **It has the strongest rule of its own.** "Your shot builds first, then breaks" fits in one sentence, needs no extra button and changes how the whole genre plays. Idea B's rule is as fresh but much harder to draw and to explain. Idea C's rule is nice but leaves the player waiting for a clock.
2. **It fits the machine.** Everything that changes is one 16 by 16 pixel cell. A cell costs 14 bytes of the 72-byte picture queue, so four can change in one frame.
3. **It answers the owner's two complaints directly.** "Too simple": at least a quarter of the floor in every stage is painting that appears nowhere else on the screen, and it moves. That is counted by a script, not hoped for. "Too similar": the enemies are eight different things (an ant, a moth, a snail, a tin frog), not one body with eight heads.
4. **It will take years of tuning.** Stages are text drawings of 14 by 12 letters, waves are short lists and every number of the rules is in one file. Two more dishes, a second player and a level editor have room kept for them.
5. **It works in both languages.** Blue-and-white, celadon and three-colour ware give three worlds with three looks out of one idea, with black glaze and enamel to follow. None of them looks like a neon market or a sunny run.

**What 1.0 is.** Three finished dishes: 18 stages, 3 visits from the Cat, all eight enemies, an ending. A smaller game that is done beats a large thin one.

**The risk and its answer.** The first stage teaches the rule by itself. The pot looks down a short lane that is plugged with clay. Three shots open it, and then a beetle comes down that lane into the line of fire. In the third wave a cricket spits at a wall that is already porcelain, and its own seed comes back and beats it. If the rule still feels wrong, one table makes it milder (section 12.4 of `SPEC.md`, risk 1).

**What it borrows, said openly.** "Raiders come in from the edges and drag your goods away while you chase them" is an old arcade habit; its clearest early example is from 1980. The twist is that the goods act: you can carry a jar to a safer place, and a woken jar slows its own thief. The full comparison is in `SPEC.md`, section 11.

**The names.** Two earlier names for idea A were dropped during the name check. "Cobalt Spout" stands beside an existing COBALT mark for game software. "Spout & Saucer", with a teapot hero, came too close to a base-defence tank game about a tea station that is on itch.io this month. That is also why the hero is a fire-pot and nothing in the game is about tea. The full record, with a checked reserve name, is in `SPEC.md`, section 11.

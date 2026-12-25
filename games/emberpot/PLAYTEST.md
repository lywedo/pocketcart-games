# Playtests

## Person playtest: not done yet

lywedo asked for this release on 2026-12-25, before playing the game. Every test gate had passed, and the pictures had been reviewed by the agent. The form below is for the first play. Until it is filled in, only scripts have played the 18 stages, and nobody has held a controller on this game or heard its sound.

| Date | Minutes played | Won or lost | Fun, 1 to 5 | Played again without being asked? |
|---|---|---|---|---|
| _pending_ | | | | |

Three notes:

1. _pending_
2. _pending_
3. _pending_

Fun below 4 means another round on the design, not on the polish.

### Questions no script can answer

From `SPEC.md` section 9.3. They stay open until the owner has played, and never block a step.

- Is "one shot bakes it" clear in the first 10 seconds, or annoying?
- Is a stolen jar exciting, or unfair? Does anyone carry a jar without being told twice?
- Can you tell the floor from the objects on a small phone, on all three dishes?
- Can you name each enemy from two metres away?
- Does the sound of a shot tire the ear after ten minutes?
- Is the blinking in a crowd acceptable?
- Does the Cat make people smile?
- Did the player press Start again without being asked?

New with the solids of 1.1, on PocketCart:

- Can you still tell the enemies apart at a glance, now that they turn?
- Does the pot show clearly which way it will fire?
- Do the solids and the flat ant, cricket, moth and mouse look like one game?
- Does the Cat's paw look heavy when it lands?
- Does the picture stay smooth on your own phone, also in a full stage?

## Decided by the lead

One row for each stop of `SPEC.md` section 12.3: what was looked at, the decision and its reason.

| Date | Step | Decision | Reason |
|---|---|---|---|
| 2026-12-25 | 0, two pictures | Passed, with two repairs | All eight enemies can be named in black except the mouse, which was redrawn. The pot was lost on the blue floor and got a lit, warm body |
| 2026-12-25 | 1, marks 1 and 2 | Passed | In the pictures of `first-20` the beetle comes through the opened lane and is hit in it. A cricket's seed turns back at a baked wall and beats the cricket |
| 2026-12-25 | 1, mark 3 | Passed after new stage data; the wall numbers stay | A strong scripted player keeps every jar with or without baking. A weak one keeps more with it, of 15 jars over five openings: 1-3 10 against 6, 1-4 14 against 12, 1-5 14 against 8, 2-2 14 against 10 |
| 2026-12-25 | 1, holding B | Changed | Standing still and holding B won 1-1 with every jar. Now it costs a jar there and loses every later ordinary stage |
| 2026-12-25 | 1, mark 4 | Passed | In 60 pictures, one a second, wet clay, baked wall, cracked wall and shards can be told apart. The gate arrow is small and easy to miss. It was drawn larger later |
| 2026-12-25 | 2 to 5, three dishes, three Cat fights, ending | Passed | Every stage is won by the scripted strong player in all of its three plays. A weaker one loses all three in 2-4 and 3-6, and the weakest wins 2 of 10 in 3-3. Whether that is too hard is for a person to say |
| 2026-12-25 | 5, stage 3-5 | Changed | The weakest player won 0 of 8, against 8 of 8 in 3-4. Its enemies now come with more time between them, and that player wins about half |
| 2026-12-25 | 6, review | 14 repairs | Independent reviewers read all code and played scenes. Among the repairs: streams no longer carry the pot into walls, two jars can no longer stand in one place, a beaten Cat stays beaten, a pause no longer hides the pot |
| 2026-12-25 | 6, the pot | Redrawn | Its wheels looked like shoes, which brought it near a known arcade character. It is now a stove with round wheels, a lid with glowing slots and a fire door |
| 2026-12-25 | 6, all gates | Passed, waits for the owner's playtest | Every gate passes on PocketCart and every run in the Mesen emulator. In 160,000 frames of random play over all 18 stages no frame is late and nothing stops. The busiest frame of a built crowd takes 27,507 of 29,780 cycles |
| 2026-12-25 | Check before the release | One repair | Above 19 the hit counter of a Cat fight showed a broken digit, and no gate saw it. It was repaired and every gate was run again |
| 2026-12-25 | Release of 1.0 | Released | lywedo asked for it before the playtest, which stays open |
| 2026-12-26 | 1.1, the title | Passed | On PocketCart the big stove turns on the plate, beside the name, and answers the buttons |
| 2026-12-26 | 1.1, what becomes solid in play | Pot, beetle, shellback, frog, pincer | They read well while they turn. The mouse stays flat after four tries, the ant and the cricket are too small and thin. A jar, an ember, a seed and a lump are 8 pixels wide, and nobody can see them turn |
| 2026-12-26 | 1.1, shellback, frog and moth | Drawn again and compared with the flat ones at real size on all three dishes | The first solids of these three were yellow blobs. The shellback now shows its side with a coiled shell and is clearer than the flat one. The frog faces the player and reads as well as the flat one, and it can also squat, stretch and lean. The moth is clearer flat, so it is a solid only in its fall |
| 2026-12-26 | 1.1, the pincer | It faces the player | A crab walks sideways, so it only sways, and its claws open and close |
| 2026-12-26 | 1.1, the Cat | Paw and tail are solid | They are the largest things in the game. The arm behind the paw stays part of the flat picture |
| 2026-12-26 | 1.1, cards | One large solid on the stage card, the result and the lost card | The dish cards have no room for one in their tiles |
| 2026-12-26 | 1.1, the enemies on the stage cards | Five large models of their own | The small ones at double size were lost in the picture. The new ones are 48 to 60 pixels wide, like the paw, with wings, a coil, eyes and claws that move |
| 2026-12-26 | 1.1, other emulators | Nothing changes | Without PocketCart's chip the 40 recorded runs of 1.0 give the same events and the same pictures, except for one pixel in 5 of 89,724. All 45 runs of 1.1 are fine in the Mesen emulator |
| 2026-12-26 | 1.1, all gates | Passed, waits for a person | 550 gates pass on a local PocketCart with the chip. The busiest frame of a built crowd takes 28,328 of 29,780 cycles. Nobody has played it on a phone yet |

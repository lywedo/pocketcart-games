# Side-scrolling action game: three ideas

Direction given by the lead: run, jump and shoot through scrolling stages toward a boss, in bright daylight, with a hand-made look of its own. It must not resemble Knuckle Lantern (belt-scrolling brawler, neon night market) or the third game (top-down grid battle, toy-like look).

**Decided:** idea 1. Version 1.0 is three finished stages with ten enemies and three bosses; two more stages are the roadmap. `SPEC.md` is the design to build from.

## 1. Tansy Runs Wild (籽弹花开)

**Hook.** You are a seed courier with a brass seed-popper, running through hills that a lawn-mad baron has mowed flat. Shots that hit the enemy knock his machines to bits, and shots that miss take root: hit an earth wall and a leaf grows there that you can climb, hit the ground and a springy bud throws you into the air.

**Why it is fun for three minutes.** Holding B always does something, even when you miss. The first wall you cannot jump over is solved by shooting it, and players find that out by themselves in the first twenty seconds. After that every wall is a choice: climb, spring, or fight along the ground. Bare flower beds along the way burst into bloom when a seed hits them, so good shooting visibly repaints the stage behind you.

**Art style.** Block-printed cotton cloth in morning light: flat shapes, carved lines, unprinted gaps of bare cloth, no black in the scenery.

**Biggest risk.** The growing platforms could make levels easy to skip or, worse, leave a player stuck. A small paper model already shows that holding fire and tapping jump climbs any soft wall in a second or two. So the choice must come from the place: only soft earth grows, a third of the walls are hard, four plants live at a time, and enemies cut, eat or flatten them. The basic seed never runs out. A grey version with a scripted "masher" tests this before any content is made.

## 2. Fetch the Wind (追风信使)

**Hook.** You are a mail runner with a kite on your back, and you carry a hand bellows that fires puffs of air. A puff knocks enemies over, and the same puff aimed down or backwards fills your kite and carries you.

**Why it is fun for three minutes.** Shooting and moving are one thing: every shot pushes you a little. A good player never touches the ground.

**Art style.** Ink and watercolour postcards of a windy coast, with wet edges and lots of white paper.

**Biggest risk.** Recoil movement is hard to learn. Beginners fall into pits, and the big group of players we want prefers a jump that always does the same thing. Watercolour washes also need more than three colours in a 16-pixel block to look right.

## 3. The Lamp Tram (瓷砖电车)

**Hook.** A tram conductor fights along the roof of a moving tram through a city built of painted tiles. Shots bounce off glazed walls at right angles, so you can hit things you cannot see.

**Why it is fun for three minutes.** The tram never stops, so there is always a next thing, and a bank shot that clears three enemies feels like a trick you invented.

**Art style.** Blue-and-white glazed tiles with one warm colour per district.

**Biggest risk.** A forced scroll takes away the joy of running at your own speed. Bouncing shots stay on screen longer, and this console can draw only eight sprites on a line, so the best moments would be the ones that flicker.

## Recommendation: Tansy Runs Wild

1. **It keeps what the most players already know.** Run, jump, hold to fire, reach the boss. The twist sits on top; nobody has to learn it before they have fun.
2. **The twist is cheap where the console is weak.** A plant is four background tiles and one entry in the collision map. It costs no sprites, so the idea that makes this game its own does not fight the eight-per-line limit.
3. **It rewards tuning for a long time.** How long a leaf lasts, how many can live, which walls are soft, what each seed grows, what each enemy does to a plant: small numbers in tables, each of which changes how every stage plays.
4. **It is far from the other two games.** Side view against the brawler's tilted floor and the third game's view from above; morning against night; printed cloth against neon and against toys.
5. **The Chinese title is a pun that explains the game.** 籽弹 (seed shot) sounds exactly like 子弹 (bullet); 花开 is "flowers open".

Idea 2 could return as a seed in a later version (a dandelion that catches the wind is already in this one). Idea 3 would be better as a small one-screen game.

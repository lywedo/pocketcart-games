# Drawing the backgrounds

Every background is painted by code. A scene is one file, `art/scene-<name>.mjs`; `art/make-bg.mjs` turns the four
scenes, the title and the shared effects into tile sheets and tables. `art/scene-roofs.mjs` is the example to read
next to this page, with its helpers `roofs-shapes.mjs` (small pictures), `roofs-places.mjs` (what the scene and its
festival both paint), `roofs-floor.mjs` and `roofs-festival.mjs`. The title shows the first 256 pixels of its bands.

## Try it

From the game-maker folder, where `$G` is the game's folder:

    ./pcart node $G/art/make-bg.mjs --scene street --preview /some/folder/inside/the/workspace
    ./pcart node $G/art/make-bg.mjs --draft --preview <folder>     # all four and the title, writes no game files
    ./pcart node $G/art/make-bg.mjs                                # the real thing: tiles, tables, headers

`--scene` checks and draws one scene and never touches the game's files. Lines that start with `BROKEN:` are rules
the picture breaks; a draft still draws the previews, the real run stops. The previews of a scene:

| File | Shows |
| --- | --- |
| `<name>-rest.png` | the scene as a fight starts |
| `<name>-cast.png` | the stage's own rivals on its floor |
| `<name>-whole.png` | the whole 512-pixel picture, unscrolled |
| `<name>-camera.png` | the camera at its left end, middle and right end |
| `<name>-travel.png` | six moments of the walk to the next fight |
| `<name>-frames.png` | the animation |
| `<name>-rush-steam.png` | the rush lines and the steam blast |
| `<name>-festival.png`, `<name>-festival-travelled.png` | the festival, before and after a travel |

## The screen

    lines   0- 39   health bars and score: always empty here
    lines  40- 47   separator (row 5)
    lines  48-119   yours: three bands, each scrolling at its own speed
    lines 120-127   separator (row 15)
    lines 128-239   the floor: five strips, the same machine in every scene

The picture is 512 pixels wide. At rest the screen shows x 32 to 287. A band with `move: m` slides `m` pixels while
the player walks to the next fight, so only x 0 to about `291 + m * 280 / 256` is ever seen. Paint that far; anything
beyond is ignored and costs nothing. Nothing wraps round.

## A scene module

    export const scene = {
      name: "street",            // also the --scene name
      title: "MARKET STREET",
      sheets: "street-",         // starts the names of this scene's tile sheets
      bands: [                   // exactly three, from the top down
        { line: 40, move: 14, bank: "sky", frames: 4, rate: 8, name: "sky" },
        { line: 72, move: 52, bank: "stalls", frames: 4, rate: 9, name: "stalls" },
        { line: 96, move: 84, name: "crowd" },          // no bank: goes on with the one above
      ],
      separators: { 5: "00010101", 9: "02211010", 15: "03221100" },
      pals: [[0x0f, ...], [...], [...], [...]],
      cycles: [{ pal: 1, rate: 8, colours: [[0x06, 0x16, 0x27], [0x06, 0x16, 0x38]] }],
      paint(pic, f) { ... },     // lines 48-119 of the 512 x 240 picture, frame f
      floor: { frames: 1, rate: 16, share: 1, near: 0, paint(piece, strip, f) { ... } },
      festival: { frames: 4, hold: 3, pals: [...], paint(pic, f) { ... } },
      steam: { pals: [...], hold: 4 },                  // optional: other colours for the steam
      sprPals: [[0x0f, ...], [...], [...], [...]],      // optional: the fighters' palettes here
    };

- `rate` is how many 60ths of a second a frame stays; `hold` is the same for the festival and the steam.
- `frames` belongs to a bank: 1, 2, 4 or 8, in the floor and the festival too. `paint` is called for every frame up to the largest count, and a bank
  uses the first ones, so write motion as `f % frames`.
- `separators` gives the eight lines of a separator row, one colour digit a line, top to bottom. Every row where a
  band brings its own bank needs one, and so does row 15. The framework paints them over your picture. Each new pattern
  takes one tile of the bank all scenes share, which has about eleven left: three new ones a scene at most.
- A band with `joint: true` brings its own bank without a separator row, so a picture can run on across two bands:
  `scene-street-31.mjs` draws its whole wall that way. Keep the line above it black in every frame, the festival's too;
  the generator numbers the tiles so that this line is black in both banks. Two joint bands may have equal weights.
- `crate` is a crate of the scene's own, 16 x 16, with lines 0, 7, 8 and 15 black. `held` takes tiles of the shared
  bank and shows them nowhere, which keeps the numbers of the scenes after it.
- `pic` has `set`, `rect`, `line`, `disc`, `each`, `stamp` and `palette(col0, row0, col1, row1, p)`. `stamp` draws an
  `art(...)` block of digits, where `.` is a hole. `bg-shapes.mjs` has lanterns, neon lettering, bursts and towers.
- `festival.paint` paints lines 48-119 again, in the festival's own colours. It keeps the scene's palette areas,
  since the game changes the four palettes but not which area uses which.

## Things that turn

`stack-scenery.mjs` holds lanterns, a weather vane, an umbrella, a gong and a pile of plates, each built from slices and
drawn from four sides. `put(pic, "lantern", x, y, f)` paints one into the scene at frame `f`, with a black outline. For
what hangs, `x, y` is the hook; for what stands, the foot. `{ from, to }` keeps it inside those lines.

- It costs 10 to 15 tiles of the band's own bank, no sprites and no time. The band needs four frames.
- An object takes one palette, so all its 16 x 16 areas must have it. It may not cross a separator row or a joint.
- Paint it in the festival as well. The three scenes that share their painting with the festival do so already.
- The crate in `bg-scene.mjs` is a box drawn by hand: lit top in lines 1 and 2, below it a front with a cross of boards
  and a dark side. Lines 7 and 8 stay black; there they are the gap between two planks.

## Live solids

On PocketCart some things are drawn while the game runs, from any side: see "Live solids on PocketCart" in the game's
README. They are built from slices like the things above, and the flat pictures stay for every other emulator.

| File | Holds |
| --- | --- |
| `solids-title.mjs`, `solids-street.mjs`, `solids-roofs.mjs`, `solids-bridge.mjs`, `solids-gate.mjs` | the shapes of the title and of each stage |
| `solids-props.mjs`, `solids-keep.mjs`, `solids-cards.mjs` | weapons, crate, shockwave and bomb; the lanterns under `STAGE CLEAR!`; the cards and the heads of the posts |
| `solid-lib.mjs` | round bars, discs, boards and paint, on top of `tools/stack-shapes.mjs` |
| `live-places.mjs` | the channels: which tiles each solid is drawn into, and the box of cells it fills in a scene |
| `bg-live.mjs`, `bg-title-live.mjs` | the room for them in the scenes; the title's own picture behind the live lantern |
| `stacks.mjs` | the list the build reads |

Run `make-spr.mjs`, then `make-bg.mjs`, then `make-live.mjs`, then the build. A changed shape alone needs only the build.
To look at a shape from many sides:

    ./pcart node $G/tools/stack-preview.mjs lion rooster --game $G --out <folder>

- A solid takes the colours of one palette. No face of it may use the background's own colour: it would be a hole.
- A box in a scene needs its cells free of everything but its own flat picture, all in one palette. With `take: true` it
  draws over the tiles of that flat picture, so the box costs only what is left.
- A solid that crosses a joint is cut into parts, `part: true`, and one of them shows its row again in the lower bank.
- A scene that paints the flat thing must be able to leave it out: `live: { paint, festival }` in its module.
- Tile numbers choose the speed lines of a rush. `bg-live.mjs` keeps the last four bits of a number where it can.
- What is wider than about 48 pixels gets a new angle at most every second frame, and two large ones take turns: a new
  picture costs the player's phone time, an old one is free. An angle that comes back is an old picture.
- A line shows 8 sprites. A lying skewer or a wide wok reaches that alone, so mind its size and lean.

## The floor

The five strips slide at 96, 112, 128, 160 and 192 pixels a travel, nearer ones faster. At the end of a travel the game
puts each strip back where it began, and that must not show. So a strip is one piece that repeats: `floor.paint` gets
a `piece` as wide as the strip's slide and paints it once. `share: 2` halves the width, and nearly halves the tiles.

| strip | lines | piece, `share: 1` |
| --- | --- | --- |
| 0 | 128-143 | 96 x 16 |
| 1 | 144-159 | 112 x 16 |
| 2 | 160-175 | 128 x 16 |
| 3 | 176-207 | 160 x 32 |
| 4 | 208-239 | 192 x 32 |

- The piece's left and right edges must join.
- Nothing may cross from one strip to the next: they slide apart. Lines that run toward the viewer tear, so depth
  comes from courses that get taller and wider going down. The framework blanks the line on each side of a seam;
  let a course end there.
- Colours are palette 3 unless you fill `piece.pal[row][column]`, one entry for each 16 x 16 area. With `share: 2` stay
  in palette 3.
- One-off things (a painted ring, a crate, a drain) would repeat; keep them small or leave them out.
- Four tiles of the floor's bank are taken by the crates. Crates stand on rows 16 to 25, so lines 216-239 are free for
  things between the viewer and the fight.

## Colours

- Four palettes of three colours, and black behind them all. Each 16 x 16 area, on even rows and columns, uses one.
- Palette 0 also draws the text and the bars. Its first colour is the empty bar (dark, `0x` or `1x`), its second the
  full bar (light, `2x` or `3x`), its third is always `0x30`.
- Rows 6 and 7 from column 12 to 31 must be palette 0: the big words are written there.
- Colour cycles never touch palette 0. Up to three cycles of up to twelve steps. They cost no tiles at all, so they
  are the cheapest way to make a sign blink or a lantern glow.

## What tiles cost

A bank is 128 different 8 x 8 tiles, 2 KB, times its frames. A tile counts once however often it is used, but two tiles
that look the same in one frame and not in another are two. Each scene has 44 KB:

| Part | Frames | KB |
| --- | --- | --- |
| first bank, second bank, floor: together | 12 | 24 |
| steam | 2 | 4 |
| festival, both banks together | 8 | 16 |

Cheap: things that repeat every 8, 16 or 32 pixels and stand on whole tiles; the same head with another palette; flat
colour; animation that repeats with the same period as the picture. Dear: anything repeated at an odd distance,
slopes, dithering across tile edges, single stars, a long band with a large `move`, and a festival that gives a
different picture to cells that looked the same. If a bank has too many, set `near: 3` on its band (or on the floor):
tiles that differ by up to three pixels become one.

## What is checked

- Rows 0 to 4 are empty; the banner's cells are in palette 0 and in one band.
- Exactly three bands above the floor, on whole rows, at least 16 lines tall, the first at line 40 with a bank.
- Each band moves faster than the one above it: the first at most 32, the last less than 96.
- A separator row is one common tile in one palette, all the way across.
- The line above a joint is black, with the tiles of the bank above it and with the same numbers in the bank below.
- Where a band starts without a new bank, the line above is one colour all the way across and the first line is empty.
- Every bank fits in 128 tiles, in every frame, in the festival too; the scene fits its share of the ROM.
- The floor after a travel is the floor at rest, pixel for pixel, at both ends of the camera and in the middle.
- The palettes and cycles keep to the rules above, and use only colours that are safe on a television.

It also lists plain areas: 24 x 16 pixels of one flat colour above the floor. They are allowed, but they make a scene
look empty.

## Story cards

Card pictures are entries of `cards` in `art/cards.mjs`. The framework puts them in the story's order by name:
`intro-1` to `intro-3`, `stage-1` to `stage-4`, `beat-chili`, `beat-mochi`, `beat-noodle`, `end-1`, `end-2`. A card
that is not there yet is written as an empty one.

    {
      name: "intro-1",
      strips: [{ line: 0, frames: 2, rate: 16 }, { line: 64 }],   // one to four; near: n as for a scene's band
      pals: [[0x0f, ...], [...], [...], [...]],
      text: { col: 2, row: 19 },                       // the story's text box
      cycle: { pal: 1, rate: 8, colours: [[...], ...] },          // optional, at most 8 steps
      texts: [{ col: 4, row: 2, text: "STAGE 1" }],    // optional: words in the small font
      big: [{ col: 8, row: 4, text: "NIGHT STREET" }], // optional: words in the big font, two rows tall
      sprites: { banks: ["CHR_SPR_FIGHT", ...], list: [{ x, y, tile, attr }] },   // optional, not in the previews
      sprPals: [[0x0f, ...], [...], [...], [...]],                // optional
      paint(pic, f) { ... },                           // a picture of 256 x 240, with the same tools as a scene
    }

    ./pcart node $G/art/make-bg.mjs --card intro-1 --preview <folder>

That draws `card-<name>.png`, with sample words, and `card-<name>-times.png`, six moments of its animation. It prints
the tiles of each strip.

- Nothing scrolls. A strip starts on a whole row, is at least 16 lines tall and has 128 tiles of its own times its
  frames. Tiles that are empty, or already in the shared bank, are free.
- The pixel line just above a strip is shown with either strip's tiles. The framework numbers the tiles so that it
  looks right, and copies tiles into the lower strip where it must; the count shows how many. Your part is to keep
  that line still: nothing on it may change between frames.
- The text box is 28 columns by 9 rows (the last is for the buttons), its row at most 19. It must stay empty, in
  palettes whose third colour is `0x30`. A frame round it is fine.
- Two cards with the same painting share its tiles and its screen, so `{ ...stage1, name: "beat-chili", pals }` is
  nearly free. All cards together have 32 KB, which is 16 strips of one frame.

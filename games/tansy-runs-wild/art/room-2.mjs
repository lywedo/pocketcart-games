// Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.

import { Bank, BlockSet, Pic, disc, either, grid, poly, ranges, rect } from "./bg-lib.mjs";
import { addPlants, eachFrame } from "./scene-terraces.mjs";
import { bunting, columns, edged, hem, moor, picture, runningGrass, thistles, turf, turfWall } from "./scene-washday.mjs";

const SKY = 0;
const LEAF = 1;
const ROCK = 2;
const ACCENT = 3;
const TAU = Math.PI * 2;
const NOD = [0, 1, 1, 0];

/* ---- The winch: 32 by 32, and its shutter ---- */

const RIVET = [".1.", "131", ".1."];

function hood() {
  const pic = new Pic(32, 16);
  const tin = either(disc(16, 14, 15.5, 11), rect(0, 12, 32, 4));
  edged(pic, tin, (x, y) => {
    if (y < 6) return x < 18 ? 3 : 2;
    return x % 8 === 0 ? 1 : x % 8 === 1 ? 3 : 2;
  });
  pic.fill(rect(0, 12, 32, 1), 3).fill(rect(0, 13, 32, 1), 1).fill(rect(0, 14, 32, 1), 2).fill(rect(0, 15, 32, 1), 1);
  pic.fill(rect(14, 0, 4, 5), 1).fill(rect(15, 1, 2, 2), 3);
  for (const x of [4, 12, 20, 28]) pic.stamp(x - 1, 9, RIVET);
  return pic;
}

/** The drum with its rope, seen from the side of the level shots. It turns while the kite pulls. */
function drum(frame) {
  const pic = new Pic(32, 16).fill(rect(1, 0, 30, 16), 1);
  pic.fill(rect(7, 2, 18, 12), (x, y) => {
    const at = (x + (y >> 2) + 8 - frame) % 4;
    if (y === 2 || y === 13) return 2;
    return at === 0 ? 1 : at === 3 ? 2 : 3;
  });
  for (const x of [3, 25]) pic.fill(rect(x, 1, 4, 14), 2).fill(rect(x, 1, 1, 14), 3).fill(rect(x + 1, 3 + frame * 3, 3, 2), 3);
  return pic.fill(rect(0, 15, 32, 1), 1);
}

function shutter() {
  return new Pic(32, 16).fill(rect(1, 0, 30, 16), (x, y) => (x === 1 || x === 30 ? 1 : [3, 2, 2, 1][y % 4]));
}

/* ---- The flying field ---- */

const EMBLEM = grid(`
  .....33.....
  ....3223....
  ...322223...
  ..32222223..
  .3333333333.
  ..32222223..
  ...322223...
  ....3223....
  .....33.....
  .....3......
  ....3.......
  .....3......
`);

/** 16 by 64: a tall flag on its own cane; the middle rows carry a printed kite. */
function banner(frame) {
  const pic = new Pic(16, 64);
  pic.fill(rect(1, 0, 2, 64), 1).fill(rect(1, 0, 1, 64), 2).fill(rect(0, 0, 4, 1), 1);
  const side = (y) => 14 + (y > 15 ? Math.round(Math.sin(TAU * (y / 16 - frame / 4))) : 0);
  const cut = (x) => 60 - Math.max(0, 6 - Math.abs(x - 9));
  pic.fill(rect(3, 3, 13, 61), (x, y) => {
    if (x > side(y) || y > cut(x)) return null;
    if (x === 3 || x === side(y) || y === 3 || y === cut(x)) return 1;
    if (y === 5 || y === 6 || y === cut(x) - 1) return 3;
    return 2;
  });
  for (const y of [9, 26, 42]) pic.stamp(3, y, EMBLEM.map((row) => row.replace(/2/g, "1")));
  return pic;
}

/** White curls of wind, 64 by 32, printed into the sky. */
function curls(frame) {
  const pic = new Pic(64, 32);
  const roll = (cx, cy, far, from) => {
    for (let k = 0; k < 46; k++) {
      const out = far * (1 - k / 52);
      const at = from + k / 7;
      pic.set(Math.round(cx + Math.cos(at) * out), Math.round(cy + Math.sin(at) * out * 0.8), 3);
    }
  };
  const step = NOD[frame] * 2;
  roll(42 + NOD[frame], 12, 11, -Math.PI / 2);
  roll(26 + NOD[frame], 23, 7, -Math.PI / 2);
  pic.fill(rect(2 + step, 3, 40 - step, 1), 3).fill(rect(10 - step, 6, 26 + step, 1), 3).fill(rect(4 + step, 17, 22 - step, 1), 3).fill(rect(34, 28, 24 + step, 1), 3);
  return pic.fill(rect(40, 24, 14 + step, 1), 3);
}

const KITE_PRINT = grid(`
  .......3........
  ......323.......
  .....32323......
  ....3223223.....
  ...333333333....
  ....3223223.....
  .....32323...3..
  ......323...33..
  .......3..33....
  ........33......
`);
const BELLOWS_PRINT = grid(`
  ......3333......
  ....33333333....
  ....1.1..1.1....
  ...3333333333...
  ...1.1.11.1.1...
  ..333333333333..
  ....1.1..1.1....
  ...3333333333...
  ......3333......
  .......33.......
`);

function frieze() {
  const pic = new Pic(32, 16).fill(rect(0, 0, 32, 15), 2);
  pic.fill(rect(0, 0, 32, 1), 1).fill(rect(0, 1, 32, 1), 3).fill(rect(0, 14, 32, 1), 1).fill(rect(0, 13, 32, 1), (x) => (x % 4 < 2 ? 3 : 1));
  return pic.stamp(0, 2, KITE_PRINT).stamp(16, 2, BELLOWS_PRINT);
}

const COIL = grid(`
  ................
  ................
  ................
  ................
  ................
  ................
  ....11111111....
  ..113333333311..
  .13311111111331.
  1331133333311331
  1331311111131331
  1133333333333311
  1311111111111131
  1333333333333331
  .11333333333311.
  ...1111111111...
`);

/** A kite that will not fly again, 32 by 16. */
function wreck() {
  const pic = new Pic(32, 16);
  edged(pic, poly([[2, 15], [12, 2], [29, 6], [24, 15]]), (x, y) => (x + y < 22 === y < 10 ? 3 : 2));
  pic.line(12, 3, 24, 14, 1).line(4, 13, 28, 6, 1);
  return pic.fill(poly([[15, 9], [20, 6], [21, 12]]), 0).line(28, 6, 31, 12, 1).stamp(29, 12, ["2.2", "222", "2.2"]);
}

const PEGS = grid(`
  ................
  ................
  ....11...11.....
  ...1331.1331.11.
  ..113311331.1331
  .13313311331331.
  .13331331331331.
  1111111111111111
  1332332332332331
  1111111111111111
  .12313231323121.
  .13231323132311.
  .12313231323121.
  .13231323132311.
  ..112313231311..
  ....11111111....
`);

/* ---- Tiles ---- */

const still = new Bank("bg-s2-room", 0, 1, ranges(0x00, {
  cloth: 1, seams: 2, bunting: 2, ground: 12, rock: 7, turf: 7, moor: 11, "coil and pegs": 8, wreck: 8, "winch, still": 10, spare: 60,
}));
const moving = new Bank("bg-s2-xboss", 0x80, 4, ranges(0x80, { plants: 44, "winch, turning": 6, banner: 14, curls: 24, grass: 8, thistles: 4, hem: 8, spare: 20 }));
bunting(still);
export const blocks = new BlockSet(still, moving);

addPlants(blocks)
  .addAll(LEAF, "ground", turf(), ["g"])
  .addAll(ROCK, "ground", frieze(), ["dD"])
  .addAll(ROCK, "rock", columns(), ["s", "#"])
  .addAll(LEAF, "turf", turfWall(), ["< >"])
  .addAll(ROCK, "moor", moor(), ["/f\\m"])
  .addAll(SKY, "winch, still", hood(), ["12"])
  .addAll(ACCENT, "winch, turning", eachFrame(drum), ["34"])
  .addAll(SKY, "winch, still", shutter(), ["56"])
  .addAll(ACCENT, "banner", eachFrame(banner), ["A", "a", "b", "B"])
  .addAll(SKY, "curls", eachFrame(curls), ["wxyz", "WXYZ"])
  .addAll(SKY, "coil and pegs", new Pic(16, 16).stamp(0, 0, COIL), ["c"])
  .addAll(LEAF, "coil and pegs", new Pic(16, 16).stamp(0, 0, PEGS), ["p"])
  .addAll(ACCENT, "wreck", wreck(), ["kK"])
  .addAll(LEAF, "grass", eachFrame(runningGrass), [",;"])
  .addAll(ROCK, "thistles", eachFrame(thistles), ["*"])
  .addAll(LEAF, "hem", eachFrame(hem), ["\"'"]);

/** Blocks whose top someone can stand on. */
export const STANDING = "gs";

const room = (drumRow) => [
  ".wxyz..12..wxyz.",
  `.WXYZ..${drumRow}..WXYZ.`,
  "A......<>......A",
  "a......<>......a",
  "b/f\\...<>../f\\.b",
  "Bmmm\\kK<>c/mmmpB",
  "sssssssggsssssss",
  "dDdDdDdDdDdDdDdD",
];
const status = { hearts: 3, seeds: 24, beds: 46, ofBeds: 48, tries: 2, boss: 8 };
const scroll = { clouds: 40, hills: 90, play: 0, hem: 0, frame: 1 };

export const pictures = [
  picture({
    name: "still-kite-arena",
    set: blocks,
    banks: [still, moving],
    map: room("34"),
    hemRow: "\"'",
    status,
    scroll,
    actors: [{ name: "tansy", pose: "stand_1", x: 108, feet: 128 }],
  }),
  picture({
    name: "still-kite-arena-shut",
    set: blocks,
    banks: [still, moving],
    map: room("56"),
    hemRow: "\"'",
    status,
    scroll: { ...scroll, frame: 3 },
    actors: [{ name: "tansy", pose: "run_2", x: 60, feet: 192 }],
  }),
];

export const banks = [still, moving];
export const sheets = { "bg-s2-room": still.sheet(), "bg-s2-xboss": moving.sheet() };

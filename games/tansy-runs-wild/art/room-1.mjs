// Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.

import { Bank, BlockSet, Pic, disc, either, grid, minus, rect } from "./bg-lib.mjs";
import { addPlants, eachFrame, ground, groundEnds, hem, picture, stillBank } from "./scene-terraces.mjs";

const SKY = 0;
const LEAF = 1;
const EARTH = 2;
const ACCENT = 3;
const TAU = Math.PI * 2;

/* ---- Old Flatfoot: 64 by 64, the drums turn, the rest is still ---- */

const RIVET = [".1.", "131", ".1."];

export function carriage() {
  const pic = new Pic(64, 32);
  pic.fill(rect(0, 0, 64, 16), 2);
  pic.fill(rect(0, 0, 64, 1), 3).fill(rect(0, 1, 64, 1), 1).fill(rect(0, 6, 64, 1), 1);
  pic.fill(rect(0, 2, 64, 4), (x) => (x % 8 === 7 ? 1 : x % 8 === 0 ? 3 : 2));
  pic.fill(rect(0, 7, 64, 9), (x, y) => {
    const at = x % 8;
    const drop = 12 + [0, 1, 2, 2, 2, 1, 0, -2][at];
    if (y >= drop) return x < 3 || x > 60 ? 0 : 1;
    return at === 7 ? 1 : y === 8 ? 3 : (at === 3 && y > 9 && y < 13) || (y === 11 && at > 1 && at < 5) ? 3 : 2;
  });
  pic.fill(rect(0, 2, 1, 11), 1).fill(rect(63, 2, 1, 11), 1);
  const side = either(rect(0, 16, 16, 16), rect(48, 16, 16, 16));
  pic.fill(side, 2);
  pic.fill(side, (x, y) => {
    const near = x < 32 ? x : 63 - x;
    const [dx, dy] = [Math.abs(near - 7.5), Math.abs(y - 23.5)];
    if (near === 0 || near === 15 || y === 16) return 1;
    if (y === 17 || near === 1) return 3;
    if (dx + dy < 2) return 1;
    if (dx + dy < 5) return 3;
    return dx + dy < 6.5 ? 1 : null;
  });
  for (const x of [2, 11, 50, 59]) pic.stamp(x, 18, RIVET);
  pic.fill(rect(0, 28, 64, 4), (x, y) => (x < 16 || x > 47 ? [3, 1, 1, 1][y - 28] : null));
  const boiler = rect(16, 16, 32, 16);
  pic.fill(boiler, (x, y) => {
    if (y === 16 || y === 31 || x === 16 || x === 47) return 1;
    if (y === 17 || y === 18) return 3;
    if (x % 8 === 3) return 1;
    return y > 27 ? 1 : x % 8 === 4 ? 3 : 2;
  });
  pic.fill(disc(32, 24, 7), 1).fill(disc(32, 24, 5.6), 3).line(32, 24, 35, 21, 1).line(32, 24, 32, 23, 1);
  for (const [x, y] of [[28, 24], [32, 20], [36, 24]]) pic.set(x, y, 1);
  return pic;
}

const FACE = grid(`
  ......................
  .......22222.2........
  .....22......2........
  ........2222..........
  ......11......22......
  ....111.........22....
  ..111.............2...
  ...22222.......222....
  ..2222222.2...2222....
  .222222222.2...222.2..
  .111111111.2..2222222.
  ...1111....2...22.....
  ....2222...2..........
  .........2..22........
  ........2....2........
  .........1111.........
  ......................
  .......111111.........
  .....11......1.22.....
  .......2222...........
`);

const WEAR = [
  [21, 6, ["1..", "21.", ".1.", ".21"]],
  [8, 22, ["22.", ".22"]],
];

export function drum(frame) {
  const face = new Pic(32, 32).stamp(5, 5, FACE);
  for (const [x, y, art] of WEAR) face.stamp(x, y, art);
  const pic = new Pic(32, 32);
  const lugs = 10;
  pic.fill(disc(16, 15.6, 15.8, 15.6), (x, y) => {
    const far = Math.hypot(x - 15.5, y - 15);
    if (far > 14.6) return 1;
    if (far > 12.2) {
      const at = (((Math.atan2(y - 15, x - 15.5) * lugs) / TAU + lugs + frame / 4) % 1) * 4;
      return at < 1 ? 1 : 2;
    }
    if (far > 11.4) return 1;
    const mark = face.get(x, y);
    if (mark) return mark;
    return x - 15.5 + (y - 15) > 9 ? 2 : 3;
  });
  return pic.fill(rect(0, 31, 32, 1), 0);
}

/* ---- The floor ---- */

function ditchFloor() {
  const base = ground();
  return new Pic(16, 16).fill(rect(0, 0, 16, 16), (x, y) => (y === 15 ? 0 : y === 14 ? 1 : base.get(x, y)));
}

const POPPY = grid(`
  ..222.222..
  .222222222.
  22232223222
  22223332222
  .222333222.
  ..2222222..
  ....11.....
`);

function hemFlowers(frame) {
  const pic = new Pic(16, 16);
  const nod = [0, 1, 1, 0][frame];
  pic.line(5, 15, 6 + nod, 6, 1).line(12, 15, 12, 10, 1).line(5, 13, 2, 10, 1).line(6, 14, 9, 11, 1);
  pic.stamp(1 + nod, 1, POPPY).stamp(11, 7, [".2.2", "2232", ".22."]).stamp(0, 8, ["3.", "33"]);
  return pic.fill(rect(0, 14, 16, 2), (x, y) => ((x + y) % 3 ? 1 : 2));
}

const BULB = grid(`
  .......11.......
  ......1331......
  .....132231.....
  ....13222231....
  ...1322112231...
  ...1321331231...
  ...1321331231...
  ...1322112231...
  ....13222231....
  .....111111.....
  ....1..11..1....
  ...1..1..1..1...
`);

function frieze() {
  const base = ground();
  const pic = new Pic(32, 16).fill(rect(0, 0, 32, 16), (x, y) => base.get(x, y + 16));
  pic.fill(rect(0, 0, 32, 15), (x, y) => (y === 0 || y === 14 ? 1 : y === 13 ? 3 : 2));
  pic.stamp(0, 1, BULB);
  const flat = either(disc(24, 7, 6, 3), rect(18, 9, 12, 1));
  pic.fill(flat, 3).fill(minus(flat, disc(24, 6.4, 5, 2.2)), 1).fill(disc(24, 7, 1.6), 1);
  return pic.set(17, 3, 3).set(30, 3, 3).set(17, 11, 3).set(30, 11, 3);
}

/* ---- Tiles ---- */

// From 0x40 the bank stays empty: art/stacks.mjs has the live machine there.
const still = stillBank("bg-s1-room", {
  ground: [0x03, 16],
  flatfoot: [0x13, 24],
  "floor and props": [0x2b, 21],
});
const moving = new Bank("bg-s1-xboss", 0x80, 4, {
  plants: [0x80, 44],
  drums: [0xac, 24],
  hem: [0xc4, 8],
  props: [0xcc, 52],
});
export const blocks = new BlockSet(still, moving);

const body = carriage();
addPlants(blocks)
  .addAll(EARTH, "ground", ground(), ["g ", "dD"])
  .addAll(EARTH, "ground", groundEnds(), ["+&"])
  .addAll(EARTH, "floor and props", ditchFloor(), ["v"])
  .addAll(ACCENT, "props", eachFrame(hemFlowers), ["H"])
  .addAll(EARTH, "floor and props", frieze(), ["zZ"])
  .addAll(ACCENT, "flatfoot", body, ["1234", "5  8"])
  .addAll(EARTH, "flatfoot", body, ["    ", " 67 "])
  .addAll(SKY, "drums", eachFrame(drum), ["MN", "mn"])
  .addAll(LEAF, "hem", eachFrame(hem), ["\"'"]);

/** Blocks whose top someone can stand on; 1 to 4 are the machine's deck. */
export const STANDING = "g+&v1234";
const EMPTY =".".repeat(32);
const machine = (chars) => `.....${chars}`.padEnd(32, ".");
const MACHINE_X = 80;
const SCREEN_X = 156;

export const pictures = [
  picture({
    name: "still-arena",
    set: blocks,
    banks: [still, moving],
    map: [
      EMPTY,
      EMPTY,
      machine("1234"),
      machine("5678"),
      machine("MNMN"),
      machine("mnmn"),
      "+..&gggggggg+..&",
      "zvvZzZzZzZzZzvvZ",
    ],
    hemRow: "\"H\"'",
    status: { hearts: 3, seeds: 30, beds: 38, tries: 2, boss: 9 },
    scroll: { clouds: 128, hills: 100, play: (MACHINE_X - SCREEN_X) & 511, hem: 0, frame: 0 },
    split: [[192, 0]],
    actors: [
      { name: "tansy", pose: "run_1", x: 84, feet: 192 },
      { name: "flatfoot_seat", pose: "up", x: SCREEN_X + 32, feet: 128, left: true },
      { name: "flatfoot_puff", pose: "puff", x: SCREEN_X + 74, feet: 191 },
    ],
  }),
];

export const sheets = { "bg-s1-room": still.sheet(), "bg-s1-xboss": moving.sheet() };

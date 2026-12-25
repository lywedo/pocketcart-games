// Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.

import {
  Bank, BlockSet, Pic, STRIP_BANK, Screen, both, disc, either, grid, minus, poly, rect, writeStrip,
} from "./bg-lib.mjs";

const SKY = 0;
const LEAF = 1;
const EARTH = 2;
const ACCENT = 3;
const TAU = Math.PI * 2;
const FRAMES = [0, 1, 2, 3];
const NOD = [0, 1, 1, 0];

const inside = (pic, area, draw) => {
  const copy = new Pic(pic.w, pic.h);
  draw(copy);
  return pic.fill(area, (x, y) => copy.get(x, y) || null);
};

/* ---- Ground ---- */

const FURROW = grid(`
  33333333
  11111111
  11122111
  11233211
  12322221
  11222211
  11111111
  21111112
`);
const CUT = grid(`
  33......
  133.....
  .1133...
  ...11...
`);
const PEBBLE = grid(`
  .33.
  3333
  1331
  .11.
`);
const SLEEPER = grid(`
  .......33.......
  ......3113......
  .....312213.....
  ....31233213....
  ...3123333213...
  ...3123113213...
  ...3123333213...
  ....31233213....
  .....311113.....
  ....3..33..3....
  ...3..3..3..3...
`);
const PODS = grid(`
  ..33.......33...
  .3113.....3113..
  .31213...31213..
  ..31213.31213...
  ...312131213....
  ....3123213.....
  .....31213......
  ......313.......
  .......3........
  ......3.3.......
  ....33...33.....
`);

/** Dug earth, rows of it: a bud may grow here. */
export function soil(pic) {
  pic.fill(rect(0, 0, 32, 16), 2);
  for (let x = 0; x < 32; x += 8) pic.stamp(x, 0, FURROW);
  for (const x of [0, 16]) pic.stamp(x + 7, 9, CUT).stamp(x + 1, 10, PEBBLE);
  return pic;
}

export function ground() {
  const pic = soil(new Pic(32, 32)).fill(rect(0, 16, 32, 15), 2);
  pic.fill(rect(0, 16, 32, 1), 1).fill(rect(0, 17, 32, 1), 3).fill(rect(0, 30, 32, 1), 1);
  return pic.stamp(0, 19, SLEEPER).stamp(16, 19, PODS);
}

const BANK_EDGE = [3, 2, 2, 1, 1, 2, 3, 3, 2, 1, 1, 1, 2, 3, 2, 2];

export function groundEnds() {
  const base = ground();
  return new Pic(32, 16).fill(rect(0, 0, 32, 16), (x, y) => {
    const near = x < 16 ? 15 - x : x - 16;
    const edge = y < 2 ? 0 : BANK_EDGE[y] - 1;
    if (near < edge) return 0;
    return y > 1 && near === edge ? 1 : base.get(x, y);
  });
}

/* ---- Soft earth wall: 48 by 16, the middle block repeats ---- */

const ROOT = grid(`
  .1.......
  .31......
  ..31..11.
  ..13.133.
  ...3331..
  ...131...
  ....31...
  ....13...
  .....3...
`);
const ROOTLET = grid(`
  11...
  .31..
  ..331
  .13.1
  .3...
`);

export function earthWall() {
  const mid = new Pic(16, 16).fill(rect(0, 0, 16, 16), 2);
  mid.stamp(1, 1, ROOT).stamp(10, 9, ROOTLET);
  const pic = new Pic(48, 16).fill(rect(0, 0, 48, 16), (x, y) => mid.get((x + 8) % 16, (y + 8) % 16));
  const rough = [0, 0, 1, 1, 1, 0, 0, 0];
  return pic.fill(rect(0, 0, 48, 16), (x, y) => {
    const near = Math.min(x, 47 - x);
    const edge = rough[y % 8];
    if (near < edge) return 0;
    if (near === edge) return 1;
    return x < 8 && near === edge + 1 ? 3 : null;
  });
}

/* ---- Dry stone bank: 48 by 32 ---- */

const STONES = [
  [0, 0, 9], [9, 0, 7], [-4, 8, 8], [4, 8, 8], [12, 8, 8],
];

export function stoneBank() {
  const mid = new Pic(16, 16).fill(rect(0, 0, 16, 16), 1);
  for (const [x, y, wide] of STONES) {
    const area = minus(rect(x, y, wide - 1, 7), either(rect(x, y, 1, 1), rect(x + wide - 2, y, 1, 1), rect(x, y + 6, 1, 1)));
    mid.fill(area, (px, py) => (py >= y + 5 || px >= x + wide - 3 ? 3 : 0));
    mid.fill(rect(x + 1, y + 1, 2, 1), 3).fill(rect(x + wide - 3, y + 5, 1, 1), 2);
  }
  const pic = new Pic(48, 32).fill(rect(0, 0, 48, 32), (x, y) => mid.get((x + 8) % 16, (y + 8) % 16));
  pic.fill(rect(0, 0, 48, 8), (x, y) => {
    if (y === 0) return 3;
    if (y === 1 || y === 7 || x % 16 === 15) return 1;
    return y > 4 ? 2 : x % 16 === 14 || y === 4 ? 3 : 0;
  });
  return pic.fill(rect(0, 2, 48, 30), (x, y) => {
    const near = Math.min(x, 47 - x);
    if (near === 0) return y % 8 === 7 ? 0 : 1;
    if (near === 1) return y % 8 === 7 ? 1 : x < 8 ? 0 : 2;
    return null;
  });
}

/* ---- Trees ---- */

const SPRIG = grid(`
  ..333.
  .33331
  33331.
  .331..
  1.1...
`);
const SPRIG_SMALL = grid(`
  .33.
  3331
  .31.
`);

function crownArea() {
  const parts = [disc(9, 13, 9), disc(6, 21, 6, 7), disc(39, 13, 9), disc(42, 21, 6, 7), rect(8, 9, 32, 15)];
  for (const x of [0, 16, 32, 48]) parts.push(both(disc(x, 9, 9), rect(8, 0, 32, 32)));
  for (const x of [8, 24, 40]) {
    parts.push(both(disc(x, 23, 8), rect(3, 0, 42, 32)), both(disc(x, 10, 5, 6), rect(8, 0, 32, 32)));
  }
  return either(...parts);
}

function crown(frame) {
  const area = crownArea();
  const pic = new Pic(48, 32).fill(area, 2);
  inside(pic, area, (p) => {
    for (let j = 0; j < 5; j++) {
      const sway = NOD[(frame + (j < 3 ? 0 : 1)) % 4];
      for (let i = -2; i < 6; i++) p.stamp(i * 8 + (j % 2) * 4 + sway, 2 + j * 6, (i + j) % 2 ? SPRIG_SMALL : SPRIG);
    }
  });
  pic.fill(area, (x, y) => (area.has(x + 1, y + 2) && area.has(x, y + 1) ? null : 1));
  pic.fill(area, (x, y) => (area.has(x, y - 1) ? null : 3));
  return pic.fill(area, (x, y) => (y > 25 && (x + y) % 4 < 2 ? 1 : null));
}

function trunk() {
  const area = either(rect(5, 0, 6, 32), poly([[5, 24], [11, 24], [15, 32], [1, 32]]));
  const pic = new Pic(16, 32).fill(area, 2);
  pic.fill(area, (x, y) => (!area.has(x - 1, y) ? 3 : !area.has(x + 2, y) ? 1 : null));
  for (const y of [2, 10, 18, 26]) pic.line(7, y, 8, y + 3, 1).set(7, y + 4, 3);
  return pic;
}

function bush() {
  const area = either(disc(5, 10, 5.4), disc(11, 9, 5, 6), disc(8, 6, 4.6, 5), rect(1, 12, 14, 4));
  const pic = new Pic(16, 16).fill(area, 2);
  inside(pic, area, (p) => p.stamp(5, 2, SPRIG).stamp(1, 7, SPRIG_SMALL).stamp(9, 7, SPRIG).stamp(4, 11, SPRIG_SMALL));
  return pic.fill(area, (x, y) => {
    if (y === 15 || !area.has(x + 1, y) || !area.has(x + 1, y + 1)) return 1;
    return area.has(x - 1, y - 1) ? null : 3;
  });
}

/* ---- Pale terraces behind the road: 48 by 32, the middle block repeats ---- */

export function farTerraces() {
  return new Pic(48, 32).fill(rect(0, 0, 48, 32), (x, y) => {
    const near = Math.min(x, 47 - x);
    const round = y < 8 ? [6, 4, 3, 2, 1, 1, 0, 0][y] : 0;
    if (near < round) return 0;
    const row = y % 8;
    if (near === round || y === 0) return 2;
    if (row === 0) return 0;
    if (row === 7) return 2;
    const crop = ["2...2...", ".2.2....", "..2....."][row - 2];
    return crop?.[x % 8] === "2" ? 2 : 3;
  });
}

function fieldEdge() {
  return new Pic(16, 8).stamp(0, 0, [
    "2222222222222222",
    "3323332333233323",
    "3232323232323232",
    "3333333333333333",
    "2333332222333332",
    ".23332....23332.",
    "..222..22..222..",
    ".......22.......",
  ]);
}

/* ---- Moving plants ---- */

const BLADES = [
  [1, 5, -1], [3, 7, 0], [5, 4, 1], [7, 6, 0], [9, 8, 1], [11, 5, -1], [13, 7, 1], [15, 4, 0],
];

function grass(frame) {
  const pic = new Pic(32, 16);
  for (const shift of [0, 16]) {
    BLADES.forEach(([x, high, bend], i) => {
      const tall = shift ? ((high * 5) % 7) + 2 : high;
      for (let k = 0; k < tall; k++) {
        const at = x + shift + Math.round((k / tall) ** 2 * (bend * 2 + NOD[frame]));
        if (at >> 4 === shift >> 4) pic.set(at, 15 - k, k < 2 ? 1 : i % 3 === 1 ? 3 : 2);
      }
    });
  }
  return pic;
}

function wildflowers(frame) {
  const pic = new Pic(16, 16);
  for (const [x, high, wait] of [[4, 11, 2], [11, 14, 0]]) {
    const at = x + NOD[(frame + wait) % 4] - 1;
    const middle = 17.5 - high;
    pic.line(x, 15, at, 17 - high, 1);
    pic.fill(disc(at + 0.5, middle, 3), 2).fill(disc(at + 0.5, middle, 1.4), 3);
    pic.set(x - 1, 12, 1).set(x - 2, 11, 1).set(x + 1, 10, 1).set(x + 2, 9, 1);
  }
  return pic;
}

const EAR = grid(`
  .3..
  .33.
  1331
  .33.
  1331
  .33.
  .11.
`);

function barley(frame) {
  const pic = new Pic(32, 16);
  [13, 16, 14, 15, 16, 13, 15, 14].forEach((high, i) => {
    const x = i * 4 + 1;
    const lean = NOD[(frame + (i >> 2)) % 4];
    pic.line(x + 1, 15, x + 1 + lean, 22 - high, 2).line(x + 2, 15, x + 2, 11, 1).line(x + 3, 13, x + 1, 15, 2);
    pic.stamp(x + lean - 1, 16 - high, EAR);
  });
  return pic;
}

/* ---- The wind pump ---- */

export function sails(frame) {
  const quarter = TAU / 4;
  return new Pic(32, 32).fill(rect(0, 0, 32, 32), (x, y) => {
    const [dx, dy] = [x - 15.5, y - 15.5];
    const far = Math.hypot(dx, dy);
    if (far < 3.2) return far < 1.6 ? 3 : 1;
    if (far > 15.6) return 0;
    const angle = (((Math.atan2(dy, dx) - (frame * TAU) / 16) % quarter) + quarter) % quarter;
    const across = far * Math.sin(angle);
    const along = far * Math.cos(angle);
    if (across < 0.8) return 1;
    if (along < 4 || across > 7.4 || along > 15) return 0;
    if (across > 6.4 || along > 14 || along < 5) return 1;
    return Math.floor((along - 5) / 3) % 2 === Math.floor(across / 3.4) % 2 ? 3 : 2;
  });
}

function pumpTower() {
  const pic = new Pic(32, 16);
  for (let y = 0; y < 16; y++) {
    const at = y % 8;
    pic.set(11 + at, y, 1).set(20 - at, y, 1);
    if (at === 7) pic.fill(rect(11, y, 10, 1), 2);
    pic.fill(rect(8, y, 1, 1), 1).fill(rect(9, y, 2, 1), 2).fill(rect(21, y, 2, 1), 2).fill(rect(23, y, 1, 1), 1);
  }
  return pic;
}

/* ---- Two swallows in a ring of leaves ---- */

export const SWALLOW = grid(`
  ........11.........
  .........111.......
  .........1111......
  1.........1111.....
  111.......12111....
  .1111.....122111...
  ...1111..11111121..
  .....11111111112311
  ...1111111111133311
  .111....1113333....
  11.......13331.....
  ........1211.......
`);
const RISING = grid(`
  .....11.
  ....1221
  ..111221
  .1221.1.
  .1221...
  111.....
  2211....
  221.....
`);

// Corners that repeat across the middle keep the ring inside its 14 tiles.
function swallows() {
  const pic = new Pic(32, 32);
  const falling = RISING.map((row) => [...row].reverse().join(""));
  pic.stamp(0, 0, RISING).stamp(24, 24, RISING).stamp(24, 0, falling).stamp(0, 24, falling);
  for (const at of [0, 1, 2]) {
    pic.stamp(8 + at * 6, 0, [".11.", "1221", ".11."]).stamp(8 + at * 6, 29, [".11.", "1221", ".11."]);
    pic.stamp(0, 8 + at * 6, [".1.", "121", "121", ".1."]).stamp(29, 8 + at * 6, [".1.", "121", "121", ".1."]);
  }
  const turned = SWALLOW.map((row) => [...row].reverse().join("")).reverse();
  return pic.stamp(6, 5, SWALLOW).stamp(5, 17, turned);
}

/* ---- The Quilt Barn ---- */

function thatch() {
  const roof = poly([[16, 0], [96, 0], [112, 16], [112, 32], [0, 32], [0, 16]]);
  const pic = new Pic(112, 32).fill(roof, (x, y) => {
    const row = y % 8;
    if (row === 7) return 1;
    if (row === 6) return x % 2 ? 1 : 2;
    const comb = (x + (row >> 2)) % 4;
    return comb === 0 ? 1 : comb === 1 && row < 5 ? 3 : 2;
  });
  pic.fill(roof, (x, y) => (y < 16 && !roof.has(x - 1, y) ? 3 : y < 16 && !roof.has(x + 1, y) ? 1 : null));
  pic.fill(rect(16, 0, 80, 8), (x, y) => {
    if (y === 0) return 3;
    if (y === 1 || y === 7) return 1;
    const zig = Math.abs((x % 8) - 4);
    return y - 2 === zig ? 3 : y - 2 < zig ? 2 : 1;
  });
  return pic.fill(rect(0, 24, 112, 8), (x, y) => {
    const long = [7, 5, 6, 7, 6, 7, 5, 6][x % 8];
    if (y - 24 >= long) return y - 24 === long ? 1 : 0;
    return [1, 3, 2, 2][x % 4];
  });
}

function boards() {
  const pic = new Pic(16, 16).fill(rect(0, 0, 16, 16), 3);
  pic.fill(rect(7, 0, 1, 16), 1).fill(rect(15, 0, 1, 16), 1);
  for (const [x, y] of [[2, 1], [10, 9], [5, 9], [13, 1]]) pic.line(x, y, x, y + 4, 2);
  return pic.fill(rect(4, 4, 2, 2), 2).fill(rect(12, 12, 2, 2), 2);
}

function posts() {
  const wall = boards();
  return new Pic(32, 16).fill(rect(0, 0, 32, 16), (x, y) => {
    const near = x < 16 ? x : 31 - x;
    if (near > 7) return wall.get(x % 16, y);
    if (near === 0 || near === 7) return 1;
    return near === 2 ? 3 : (y + near) % 8 === 0 ? 1 : 2;
  });
}

function door() {
  const pic = new Pic(16, 32).fill(rect(0, 0, 16, 16), 3);
  pic.fill(either(disc(8, 9, 6.4, 7), rect(2, 9, 12, 7)), 1).fill(rect(4, 10, 8, 1), 2);
  return pic.fill(rect(0, 16, 16, 16), (x, y) => {
    if (x < 2 || x > 13) return 3;
    if (y === 16 || y === 23 || y === 31 || x === 2 || x === 13 || x - 3 === (y - 17) % 14) return 1;
    return x % 4 === 0 ? 3 : 2;
  });
}

function lens(x, y, ax, ay) {
  const long = Math.hypot(ax, ay);
  const along = Math.abs(x * ax + y * ay) / long;
  const across = Math.abs(x * ay - y * ax) / long;
  if (along >= long) return 0;
  const wide = 5.8 * Math.sqrt(1 - (along / long) ** 2);
  if (across > wide) return 0;
  if (across > wide - 1.3) return 1;
  if (across < 0.8 && along < long - 3) return 3;
  return (along + across * 1.2) % 4 < 1 && across > 1.4 ? 3 : 2;
}

// Eight petals from four shapes: each one looks the same turned half round, so opposite petals share tiles.
function petals() {
  const pic = new Pic(64, 16);
  [[8, 8], [8, -8], [0, 8], [8, 0]].forEach(([ax, ay], i) => {
    pic.fill(rect(i * 16, 0, 16, 16), (x, y) => lens(x - i * 16 - 7.5, y - 7.5, ax, ay));
    if (ax && ay) return;
    for (const [x, y] of [[1, 1], [13, 1], [1, 13], [13, 13]]) pic.fill(rect(i * 16 + x, y, 2, 2), 3);
  });
  return pic;
}

const CAT = grid(`
  ....1.....1.....
  ....11...11.....
  ....1111111.....
  ....1311131.....
  ....1111111.....
  .....11211......
  ......111....1..
  .....11111..11..
  ....1111111.1...
  ....1111111.1...
  ....11111111....
`);

function catWindow(frame) {
  const pic = new Pic(16, 16).fill(rect(0, 0, 16, 16), 1);
  pic.fill(rect(2, 2, 12, 11), 3).stamp(0, 2, CAT);
  if (frame > 1) pic.fill(rect(12, 7, 2, 5), 3).line(12, 11, 13, 8, 1);
  return pic.fill(rect(0, 13, 16, 1), 2).fill(rect(0, 0, 16, 1), 2).fill(rect(0, 0, 1, 14), 2).fill(rect(15, 0, 1, 14), 2);
}

const CAT_ASLEEP = grid(`
  .1...1........
  .11.11.1111...
  .111111111111.
  .1311131111111
  .1111111113111
  ..111211333311
  ...1111111111.
`);

function sleepingCat() {
  const pic = new Pic(16, 16).fill(rect(0, 0, 16, 16), 1).fill(rect(2, 2, 12, 11), 3).stamp(1, 6, CAT_ASLEEP);
  pic.fill(rect(7, 2, 1, 4), 1);
  return pic.fill(rect(0, 13, 16, 1), 2).fill(rect(0, 0, 16, 1), 2).fill(rect(0, 0, 1, 14), 2).fill(rect(15, 0, 1, 14), 2);
}

/* ---- Things to meet on the way ---- */

function crate() {
  const pic = new Pic(16, 16).fill(rect(0, 0, 16, 16), (x, y) => {
    if (y === 0) return 3;
    if (y === 1 || y === 15 || x === 0 || x === 15 || y === 4 || y === 12) return 1;
    if (y < 4 || y > 12) return x === 2 || x === 13 ? 3 : 2;
    const brace = Math.min(Math.abs(x - 1 - (y - 5) * 2), Math.abs(14 - x - (y - 5) * 2));
    return brace < 2 ? 2 : brace < 3 ? 1 : 3;
  });
  return pic;
}

const HINT = grid(`
  1111111111111111
  1333333333333331
  1333223333113331
  1333223331221331
  1333223312322131
  1322222212222131
  1332222312222131
  1333223331221331
  1333333333113331
  1333333333333331
  1111111111111111
  ......1221......
  ......1221......
  ......1221......
  ......1221......
  .....112211.....
`);

const BRANCH = grid(`
  3333333333333333
  1111111111111111
  2222322222223222
  2112221122222112
  1221112211111221
  .11...11.....11.
  ..1....1......1.
  ........1.......
`);

/** The boss's gate is a mouth: eyes on the beam, teeth under it, and dark inside. */
function bossGate() {
  const eye = grid(`
    33333333
    11111111
    11122222
    13311222
    13333112
    21331131
    22111111
    11111111
  `);
  const turned = eye.map((row) => [...row].reverse().join(""));
  const pic = new Pic(32, 32).fill(rect(0, 0, 32, 32), 1);
  pic.fill(rect(0, 0, 32, 8), (x, y) => (y === 0 ? 3 : y === 1 || y === 7 || x === 0 || x === 31 ? 1 : 2));
  pic.fill(either(rect(3, 3, 3, 3), rect(26, 3, 3, 3)), 3).set(4, 4, 1).set(27, 4, 1);
  pic.stamp(8, 0, eye).stamp(16, 0, turned);
  pic.fill(rect(8, 8, 16, 5), (x, y) => (Math.abs((x % 4) - 1.5) < 2.4 - (y - 8) / 2 ? 3 : null));
  pic.fill(either(rect(0, 8, 8, 24), rect(24, 8, 8, 24)), (x, y) => {
    const at = x % 8;
    if (at === 0 || at === 7) return 1;
    return (at + y) % 8 < 3 ? 3 : (at + y) % 8 === 3 ? 1 : 2;
  });
  for (const y of [16, 24]) for (const x of [8, 16]) pic.set(x + 2, y + 5, 2).set(x + 3, y + 4, 2).set(x + 4, y + 3, 2);
  return pic;
}

/** Two willow rods that lean together over the gate. */
function willow(frame) {
  const pic = new Pic(16, 16);
  const nod = NOD[frame];
  pic.fill(either(rect(3, 8, 2, 8), rect(11, 8, 2, 8)), 1);
  pic.line(3, 8, 5, 4, 1).line(4, 8, 6, 4, 1).line(12, 8, 10, 4, 1).line(11, 8, 9, 4, 1).fill(rect(6, 3, 4, 2), 1);
  for (const [x, y, long] of [[1, 5, 7], [6, 5, 4], [9, 5, 5], [14, 5, 7]]) {
    for (let k = 0; k < long; k++) pic.set(x + (k > 3 ? nod : 0), y + k, k % 2 ? 3 : 2);
  }
  return pic.fill(disc(8, 3, 6.6, 2.6), (x, y) => ((x + y * 2 + nod) % 4 < 2 ? 3 : 2)).fill(rect(4, 5, 8, 1), (x) => (x % 3 ? null : 1));
}

const HEN_UP = grid(`
  ................
  ............22..
  ...........2222.
  ...........1111.
  ..1.......113113
  .121......111133
  .1221....112112.
  .12221111122112.
  .1222222222221..
  ..122332332221..
  ..12223323221...
  ...1222222221...
  ....11222211....
  ......1331......
  ......3..3......
  .....33.33......
`);
const HEN_DOWN = grid(`
  ................
  ................
  ................
  ..1........22...
  .121......2222..
  .1221.....1111..
  .12221...113113.
  .122221111111133
  .1222222222112..
  ..12233233221...
  ..1222332321....
  ...122222221....
  ....11222211....
  ......1331......
  ......3..3......
  .....33.33......
`);
const hen = (frame) => new Pic(16, 16).stamp(0, 0, frame === 2 ? HEN_DOWN : HEN_UP);

const DOG = grid(`
  .....11...................
  ....1221111...............
  ....12222221....1111......
  ....12333221111122221111..
  .111122322222222222223321.
  .11222222222333222222233211
  ..1111222222222222222222221
  .....1222222222222222221121
  ....11111111111111111111.1.
`);

function dog(frame) {
  const pic = new Pic(32, 16).stamp(2, 7, DOG);
  return frame > 1 ? pic.fill(rect(15, 10, 7, 1), 2) : pic;
}

/* ---- Beds, leaves, water ---- */

function bareBed() {
  const pic = new Pic(16, 16).fill(either(rect(1, 11, 14, 5), rect(3, 10, 10, 1)), 1);
  for (const x of [3, 7, 11]) pic.set(x, 12, 3).set(x + 1, 13, 3).set(x, 14, 2).set(x + 1, 11, 2);
  for (const x of [4, 11]) {
    pic.line(x, 10, x, 5, 1).set(x - 1, 8, 1).set(x + 1, 7, 1);
    pic.fill(minus(disc(x + 0.5, 3.5, 3.4), disc(x + 0.5, 3.5, 1.8)), 2);
  }
  return pic.fill(rect(0, 15, 16, 1), 2);
}

const DAISY = grid(`
  ..22.22..
  .2222222.
  222232222
  .2233322.
  .2333332.
  .2233322.
  222232222
  .2222222.
  ..22.22..
`);
const TULIP = grid(`
  3.3.3
  32323
  32223
  32223
  .323.
`);

function bloom(frame) {
  const pic = new Pic(16, 16);
  const sway = NOD[frame];
  pic.line(5, 15, 5, 8, 1).line(12, 15, 12, 9, 1).line(6, 12, 8, 10, 1).line(11, 13, 9, 12, 1).line(4, 13, 2, 11, 1);
  pic.fill(rect(0, 14, 16, 2), 1);
  for (const x of [1, 5, 9, 13]) pic.set(x + sway, 14, 3);
  pic.stamp(sway, 0, DAISY).stamp(10 + sway, 4, TULIP);
  return pic.stamp(6, 10, [".2.", "232", ".2."]).stamp(1, 11, [".3.", "323", ".3."]);
}

export function leafPlant(frame, flip) {
  const pic = new Pic(16, 16);
  const draw = (x, y, v) => pic.set(flip ? 15 - x : x, y, v);
  const under = [2, 4, 6, 7, 8, 9, 9, 10, 10, 9, 9, 8, 7, 6, 5, 4];
  for (let x = 0; x < 16; x++) {
    const deep = under[x] + (x < 9 && x > 1 ? NOD[frame] : 0);
    for (let y = 0; y <= deep; y++) {
      const rib = Math.abs(y - (2 + x * 0.22)) < 0.5;
      const vein = y > 2 + x * 0.22 && (x + y) % 4 === 0;
      draw(x, y, y === 0 ? 3 : y === 1 || y === deep ? 1 : rib || vein ? 3 : 2);
    }
  }
  for (const [x, y] of [[13, 6], [14, 6], [14, 7], [15, 7], [15, 8], [15, 9]]) draw(x, y, 1);
  return pic;
}

const LEAF_CURL = grid(`
  .........1111133
  ........13333311
  .......133111331
  ......1331.11331
  ......1321131321
  ......1322331321
  .......122211321
  ........111..121
  .............121
  .............121
  ............1211
  ............111.
`);
const LEAF_LIMP = grid(`
  .........3333333
  .......331111111
  .....33122322222
  ....312223212221
  ...3122321.12211
  ..312232211.121.
  ..312321..11.1..
  .31221.1........
  .31321..........
  .3121...........
  31221...........
  3121............
  3121............
  .121............
  .11.............
  ..1.............
`);

/** The first and the last picture of a leaf: a tight curl at the wall, then a limp one that hangs in rags. */
function leafStep(art, frame, flip) {
  const pic = new Pic(16, 16);
  art.forEach((row, y) => pic.stamp(art === LEAF_LIMP && y > 6 && NOD[frame] ? (flip ? -1 : 1) : 0, y, [row], { flip }));
  return pic;
}

const HALF_DEEP = [2, 3, 5, 6, 7, 7, 7, 7, 7, 7, 6, 6, 5, 4, 3, 2];

function gourdHalf(frame, flip) {
  const pic = new Pic(16, 16);
  for (let x = 0; x < 16; x++) {
    const deep = Math.min(7, HALF_DEEP[x] + (x > 1 && x < 7 ? NOD[frame] : 0));
    for (let y = 0; y <= deep; y++) {
      const vein = y === 3 || (x + y) % 4 === 0;
      pic.set(flip ? 15 - x : x, y, y === 0 ? 3 : y === 1 || y === deep ? 1 : vein ? 3 : 2);
    }
  }
  return pic;
}

const BUD_SHUT = grid(`
  .......11.......
  ......1331......
  .....132231.....
  .....122321.....
  ....13221231....
  ....12211221....
  .....111111.....
  ....11.11.11....
`);
const BUD_PETALS = grid(`
  .11..........11.
  1331........1331
  132211....112231
  .12222111122221.
`);
const BUD_CUP = grid(`
  3333333333333333
  1111111111111111
  .13222122122231.
  ..132221122231..
  ...1122222211...
  ....11333311....
  .....111111.....
  ....13333331....
`);
const BUD_LIMP = grid(`
  ......1111......
  ....11222211....
  ..111122221111..
  .13221122112231.
  .12211.11.11221.
  1221...11...1221
  121....11....121
  .1....1111....1.
`);

const bud = (frame) => new Pic(16, 16).stamp(0, 4 + NOD[frame], BUD_PETALS).stamp(0, 8, BUD_CUP);
const budStep = (art) => new Pic(16, 16).stamp(0, 8, art);

function gatePoles() {
  const pic = new Pic(16, 16).fill(either(rect(3, 0, 2, 16), rect(11, 0, 2, 16)), 1);
  for (const x of [0, 8]) pic.set(x + 2, 3, 2).set(x + 1, 2, 2).set(x + 5, 6, 2).set(x + 6, 5, 2).fill(rect(x + 2, 14, 4, 2), 1).set(x + 4, 14, 2);
  return pic;
}

const BOW = grid(`
  .1111......1111.
  133331....133331
  1332331111332331
  .13322333322331.
  1333331331333331
  133331.11.133331
  11111.1331.11111
  .....13311331...
`);

function ribbon(frame) {
  const pic = new Pic(16, 16);
  const poles = gatePoles();
  pic.fill(rect(0, 0, 16, 16), (x, y) => (y > 7 || x === 3 || x === 4 || x === 11 || x === 12 ? poles.get(x, y) : 0));
  return pic.stamp(0, 0, BOW.slice(0, 7)).stamp(NOD[frame] ? 1 : 0, 7, [NOD[frame] ? "...1331..1331..." : BOW[7]]);
}

function water(frame) {
  return new Pic(16, 32).fill(rect(0, 0, 16, 32), (x, y) => {
    const top = 4 + Math.round(Math.sin(((x + frame * 4) * TAU) / 16));
    if (y < top || y === 31) return 0;
    if (y <= top + 1) return y === top ? 3 : 1;
    const wave = Math.round(1.6 * Math.sin(((x + (y >> 3) * 5 - frame * 4) * TAU) / 16));
    const at = (y - 9 - wave + 32) % 8;
    return at === 0 ? 3 : at === 1 ? 1 : 2;
  });
}

const REED = grid(`
  ..3.
  .11.
  .121
  .121
  .121
  .11.
  ..2.
  ..2.
`);

export function hem(frame) {
  const pic = new Pic(32, 16).fill(rect(0, 0, 32, 16), (x, y) => {
    const top = 11 - Math.abs(((x + 4) % 8) - 4);
    return y > top ? 2 : y === top ? 1 : 0;
  });
  for (let x = 0; x < 32; x += 4) {
    const high = [7, 10, 6, 9, 11, 8, 10, 6][x >> 2];
    for (let k = 0; k < high; k++) pic.set((x + 1 + (k > 5 ? NOD[frame] : 0) + (k > 8 ? 1 : 0)) & 31, 15 - k, k > 5 ? 3 : 1);
    pic.set(x + 2, 15, 1).set(x + 3, 13, 3).set(x + 3, 14, 3);
  }
  return pic.stamp(20 + NOD[frame], 0, REED).stamp(6 + NOD[frame], 1, REED);
}

/* ---- The two slow strips: 256 by 48, screen lines 32 to 79 ---- */

const CLOUD = grid(`
  ...........1111..................
  ........111333311................
  .......13333333331...111.........
  ....11113333113333111333111......
  ...133333331331333333333333111...
  ..13333333313331333311333333331..
  .1333113333331133331331333333331.
  133313313333333333313331333332231
  133331333322333332233113332222331
  .12333332222222222222222222223311
  ..111222221111122222211111122211.
  .....11111.....1111111.....111...
`);
const CLOUD_SMALL = grid(`
  ......1111........
  ...1113333111.....
  .11333311333331...
  1333331331333331..
  13332333113322331.
  .1222222222222231.
  ..11112221111111..
  ......111.........
`);
const POPLAR = grid(`
  ..1..
  .121.
  .121.
  12211
  12211
  12211
  .111.
  ..1..
`);
const HOUSE = grid(`
  ...111...
  ..11111..
  .1111111.
  111111111
  .1.....1.
  .1.1.1.1.
  .1.111.1.
`);

const BIRD = [
  grid(`
    1.............11
    .11.........11..
    ..1221...1221...
    ...12211221.....
    .....122233.....
    ....11.111133...
    ................
  `),
  grid(`
    ................
    ................
    .....11.11......
    .11112211221111.
    11..1122233.1111
    ....11.111133...
    ................
  `),
];
const SMALL_BIRD = [["1.....1.", ".11.11..", "..111...", "........"], ["........", "..1.1...", "111.111.", "........"]];

function sun(frame) {
  return new Pic(32, 32).fill(rect(0, 0, 32, 23), (x, y) => {
    const far = Math.hypot(x - 15.5, y - 11);
    const angle = Math.atan2(y - 11, x - 15.5);
    if (far < 2.2) return 3;
    if (far < 6.6) return Math.cos(8 * angle) > 0.45 && far > 3.2 && far < 5.8 ? 3 : 2;
    if (far < 7.6) return 1;
    if (far < 8.6 || far > 11.4 || Math.cos(12 * angle + (frame ? Math.PI : 0)) < 0.2) return 0;
    return far < 10 ? 3 : 2;
  });
}

const FAR_CELLS = 16;
const HILLS = 24;
const SUN_CELL = 12;
const wave = (times, shift) => (x) => Math.sin((TAU * times * x) / 256 + shift);
const [LONG, SHORT, NEAR, RIPPLE] = [wave(1, 2.2), wave(3, 0.4), wave(2, 4), wave(5, 0)];
const SKY_LINES = [0, 1, 3, 6, 10];
const isSun = (cell) => cell === SUN_CELL || cell === SUN_CELL + 1;
const toSun = (x) => Math.max(0, SUN_CELL * 16 - x, x - SUN_CELL * 16 - 31);
const backRidge = (x) => {
  const high = Math.min(9 + Math.round(1.4 * RIPPLE(x + 9)), Math.round((14 + 6.5 * LONG(x) + 4.5 * SHORT(x)) / 3) * 3);
  return Math.max(high, 8 - Math.floor(toSun(x) / 4));
};
const frontRidge = (x) => Math.round(27 + 4.5 * NEAR(x) + 2.5 * RIPPLE(x) - 11);
const peaks = (x) => Math.round(Math.min(7, Math.abs(((x + 12) % 32) - 16) * 0.5));

function farStrip(frame) {
  const pic = new Pic(256, 48);
  const colours = [new Uint8Array(FAR_CELLS), new Uint8Array(FAR_CELLS), new Uint8Array(FAR_CELLS).fill(LEAF)];
  pic.fill(rect(0, HILLS, 256, 24), (x, y) => {
    const at = y - HILLS;
    const [back, front] = [backRidge(x), frontRidge(x)];
    if (at >= front) return at === front ? 1 : [1, 3, 2, 2, 2][(at - front) % 5];
    if (at === front - 1 || at < back) return 0;
    if (at === back) return 1;
    return (at - back) % 4 === 0 || ((at - back) % 4 === 2 && x % 4 === 0) ? 2 : 3;
  });
  for (const x of [20, 27, 98, 160, 167, 232]) pic.stamp(x, HILLS + frontRidge(x + 2) - 7, POPLAR);
  for (const x of [60, 178]) pic.stamp(x, HILLS + frontRidge(x + 4) - 6, HOUSE);
  const green = (x) => Array.from({ length: 8 }, (_, y) => pic.get(x, HILLS + y)).some(Boolean);
  const blue = Array.from({ length: FAR_CELLS }, (_, cell) => !isSun(cell) && !Array.from({ length: 16 }, (__, i) => green(cell * 16 + i)).some(Boolean));
  const toEnd = (x, step) => {
    let far = 0;
    while (far < 24 && blue[((x + far * step + 256) & 255) >> 4]) far++;
    return far;
  };
  blue.forEach((free, cell) => {
    if (!free) {
      colours[1][cell] = LEAF;
      return;
    }
    pic.fill(rect(cell * 16, HILLS, 16, 8), (x, y) => {
      const room = Math.min(toEnd(x, 1), toEnd(x, -1)) - 1;
      const at = y - HILLS - Math.max(peaks(x), 7 - Math.floor(room / 2));
      return at < 0 || y - HILLS > 6 ? 0 : at === 0 ? 1 : (x + y) % 5 === 0 ? 3 : 2;
    });
  });
  const day = sun(frame);
  SKY_LINES.forEach((y, i) => pic.fill(rect(0, y, 256, 1), (x) => (toSun(x) > 2 + ((i * 3) % 7) ? 2 : null)));
  pic.fill(rect(SUN_CELL * 16, 0, 32, 32), (x, y) => day.get(x - SUN_CELL * 16, y));
  for (const cell of [SUN_CELL, SUN_CELL + 1]) colours[0][cell] = colours[1][cell] = ACCENT;
  for (const [x, y, art] of [[8, 3, CLOUD], [72, 8, CLOUD_SMALL], [112, 2, CLOUD], [232, 5, CLOUD_SMALL]]) {
    const wide = Math.max(...art.map((row) => row.length));
    const solid = new Pic(256, 48).stamp(x, y, art);
    pic.fill(rect(x - 1, y - 1, wide + 2, art.length + 2), (px, py) =>
      [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].some(([i, j]) => solid.get(px + i, py + j)) ? 0 : null);
    pic.stamp(x, y, art);
  }
  const sky = [...blue.keys()].filter((cell) => blue[cell]);
  sky.forEach((cell, i) => {
    if (i === 2 || i === 6) pic.stamp(cell * 16, 16, BIRD[frame]);
    else if (i % 4 !== 1) pic.stamp(cell * 16 + (i % 3 ? 8 : 0), 18, SMALL_BIRD[frame]);
  });
  return { pic, colours };
}

const separator = () => new Pic(8, 8).stamp(0, 0, [
  "........", ".11111..", "........", "........", "........", "........", "........", "........",
]);
const border = () => new Pic(8, 8).stamp(0, 0, [
  "..3..3..", ".323323.", "32222223", "11111111", "12331233", "22222222", "11111111", ".11..11.",
]);

/* ---- Tiles ---- */

const COMMON_STILL = { cloth: [0x00, 1], seams: [0x01, 2] };
const STILL = {
  ...COMMON_STILL,
  ground: [0x03, 16],
  "soft wall": [0x13, 8],
  "stone bank": [0x1b, 12],
  thatch: [0x27, 6],
  "barn timber": [0x2d, 12],
  "posts and branch": [0x39, 4],
  "trunks and terraces": [0x3d, 16],
  "sky motif": [0x4d, 14],
  "quilt barn": [0x5b, 16],
  "sleeping cat": [0x6b, 4],
  "crate and board": [0x6f, 8],
  "boss gate": [0x77, 9],
};
const MOVING = {
  plants: [0x80, 44],
  crowns: [0xac, 16],
  barley: [0xbc, 8],
  willow: [0xc4, 4],
  grass: [0xc8, 8],
  water: [0xd0, 8],
  "wind pump": [0xd8, 18],
  animals: [0xea, 14],
  hem: [0xf8, 8],
};

/** Blocks whose top someone can stand on. */
export const STANDING = [..."gG][+&qsST()_$", "gourd-l", "gourd-r"];
export const SEPARATOR = 0x01;
export const BORDER = 0x02;

export function stillBank(name, groups) {
  const bank = new Bank(name, 0, 1, { ...COMMON_STILL, ...groups });
  bank.add("cloth", [new Pic(8, 8).tile(0, 0)]);
  bank.add("seams", [separator().tile(0, 0)]);
  bank.add("seams", [border().tile(0, 0)]);
  return bank;
}

export const still = stillBank("bg-s1-still", STILL);
export const moving = new Bank("bg-s1-play", 0x80, 4, MOVING);
export const far = new Bank("bg-s1-far", 0x80, 2, { "clouds and hills": [0x80, 128] });
export const blocks = new BlockSet(still, moving);
export const eachFrame = (draw) => FRAMES.map((frame) => draw(frame));

export const addPlants = (set) =>
  set
    .addAll(ACCENT, "plants", bareBed(), ["o"])
    .addAll(ACCENT, "plants", eachFrame(bloom), ["O"])
    .addAll(LEAF, "plants", eachFrame((f) => leafPlant(f, true)), ["("])
    .addAll(LEAF, "plants", eachFrame((f) => leafPlant(f, false)), [")"])
    .addAll(LEAF, "plants", eachFrame((f) => leafStep(LEAF_CURL, f, true)), [["leaf-l-opening"]])
    .addAll(LEAF, "plants", eachFrame((f) => leafStep(LEAF_LIMP, f, true)), [["leaf-l-droop"]])
    .addAll(LEAF, "plants", eachFrame((f) => leafStep(LEAF_CURL, f, false)), [["leaf-r-opening"]])
    .addAll(LEAF, "plants", eachFrame((f) => leafStep(LEAF_LIMP, f, false)), [["leaf-r-droop"]])
    .addAll(ACCENT, "plants", budStep(BUD_SHUT), [["bud-opening"]])
    .addAll(ACCENT, "plants", eachFrame(bud), [["bud"]])
    .addAll(ACCENT, "plants", budStep(BUD_LIMP), [["bud-droop"]])
    .addAll(LEAF, "plants", eachFrame((f) => gourdHalf(f, true)), [["gourd-l"]])
    .addAll(LEAF, "plants", eachFrame((f) => gourdHalf(f, false)), [["gourd-r"]])
    .addAll(LEAF, "plants", gatePoles(), [["check"]])
    .addAll(ACCENT, "plants", eachFrame(ribbon), [["check-on"]]);

addPlants(blocks)
  .addAll(EARTH, "ground", ground(), ["g ", "dD"])
  .addAll(EARTH, "ground", groundEnds(), ["+&"])
  .addAll(EARTH, "soft wall", earthWall(), ["<e>"])
  .addAll(EARTH, "stone bank", stoneBank(), ["qsS", "Q#%"])
  .mix("G", EARTH, "s0 s1 g2 g3")
  .mix("]", EARTH, "S0 S1 +2 +3")
  .mix("[", EARTH, "q0 q1 &2 &3")
  .mix("K", EARTH, "s0 s1 d2 d3")
  .addAll(LEAF, "crowns", eachFrame(crown), ["123", "456"])
  .addAll(EARTH, "trunks and terraces", trunk(), ["i", "I"])
  .addAll(LEAF, "trunks and terraces", bush(), ["b"])
  .addAll(LEAF, "trunks and terraces", farTerraces(), ["/f\\", "lmr"])
  .addAll(LEAF, "grass", eachFrame(grass), [",;"])
  .addAll(ACCENT, "grass", eachFrame(wildflowers), ["*"])
  .addAll(EARTH, "barley", eachFrame(barley), ["yY"])
  .addAll(ACCENT, "wind pump", eachFrame(sails), ["PV", "pv"])
  .addAll(EARTH, "posts and branch", pumpTower(), ["Xx"])
  .addAll(EARTH, "posts and branch", new Pic(16, 16).stamp(0, 0, BRANCH), ["_"])
  .addAll(SKY, "sky motif", swallows(), ["78", "90"])
  .addAll(EARTH, "thatch", thatch(), ["jT    J", " t     "])
  .addAll(EARTH, "barn timber", boards(), ["w"])
  .addAll(EARTH, "barn timber", posts(), ["LR"])
  .addAll(EARTH, "barn timber", door(), ["a", "A"])
  .addAll(ACCENT, "quilt barn", petals(), ["NZ|-"])
  .addAll(EARTH, "quilt barn", petals(), ["nz!:"])
  .addAll(ACCENT, "sleeping cat", sleepingCat(), ["c"])
  .addAll(ACCENT, "animals", eachFrame(catWindow), ["C"])
  .addAll(ACCENT, "crate and board", crate(), ["$"])
  .addAll(ACCENT, "crate and board", new Pic(16, 16).stamp(0, 0, HINT), ["?"])
  .addAll(ACCENT, "boss gate", bossGate(), ["BW", "EF"])
  .addAll(LEAF, "willow", eachFrame(willow), ["^"])
  .addAll(ACCENT, "animals", eachFrame(hen), ["h"])
  .addAll(EARTH, "animals", eachFrame(dog), ["uU"])
  .addAll(SKY, "water", eachFrame(water), ["~", "="])
  .addAll(LEAF, "hem", eachFrame(hem), ["\"'"]);

export const FIELD_EDGE = [0, 1].map((col) => still.add("trunks and terraces", [fieldEdge().tile(col, 0)]));

const farFrames = [farStrip(0), farStrip(1)];
const farCells = Array.from({ length: 6 }, (_, row) =>
  Array.from({ length: 32 }, (__, col) => far.add("clouds and hills", farFrames.map(({ pic }) => pic.tile(col, row)))));

export function drawFar(screen) {
  for (let col = 0; col < 64; col++) {
    farCells.forEach((cells, row) => {
      screen.put(col, 4 + row, cells[col % 32]);
      screen.colour(col, 4 + row, farFrames[0].colours[row >> 1][(col >> 1) % FAR_CELLS]);
    });
    screen.put(col, 3, SEPARATOR);
    screen.put(col, 10, BORDER);
    screen.colour(col, 10, LEAF);
  }
}

const PLAY_ROW = 12;
const HEM_ROW = 28;

/** One finished picture: what the picture memory holds, the bands, and who stands in it. */
export function picture({ map, set, hemRow, status, scroll, actors, name, split = [], banks, fields = false }) {
  const screen = new Screen();
  writeStrip(screen, status);
  drawFar(screen);
  if (fields) for (let col = 0; col < 64; col++) screen.put(col, PLAY_ROW - 1, FIELD_EDGE[col & 1]);
  screen.map(map.map((row) => new Array(32 / row.length).fill([...row]).flat()), PLAY_ROW, set);
  screen.map([hemRow.repeat(32 / hemRow.length)], HEM_ROW, set);
  const band = (line, chr1, x, frame = 0) => ({ line, scroll: x, chr0: banks[0], chr1, frame });
  return {
    name,
    map,
    set,
    screen,
    actors,
    bands: [
      band(0, STRIP_BANK, 0), band(28, far, scroll.clouds), band(56, far, scroll.hills),
      band(84, banks[1], scroll.play, scroll.frame), ...split.map(([line, x]) => band(line, banks[1], x, scroll.frame)),
      band(224, banks[1], scroll.hem, scroll.frame),
    ],
  };
}

export const pictures = [
  picture({
    name: "still-terraces",
    set: blocks,
    banks: [still, moving],
    fields: true,
    map: [
      "....78..PV...yYy",
      "123.90..pv...[GG",
      "456.....Xx..)<ee",
      ".i../f\\.Xx..)<ee",
      ".i./mmm\\qsssS<ee",
      "bI;lmmmoQ###%<ee",
      "GGGgggGGGGGGGGGG",
      "dDdDdDdDdDdDdDdD",
    ],
    hemRow: "\"'",
    status: { hearts: 4, seeds: 24, score: 1250, beds: 1, tries: 3 },
    scroll: { clouds: 0, hills: 0, play: 0, hem: 0, frame: 0 },
    actors: [
      { name: "tansy", pose: "run_1", x: 52, feet: 192 },
      { name: "snips", x: 100, feet: 192, left: true },
      { name: "whirr", x: 112, feet: 140, left: true },
      { name: "rolly", x: 180, feet: 160, left: true },
    ],
  }),
  picture({
    name: "still-quilt-barn",
    set: blocks,
    banks: [still, moving],
    fields: true,
    map: [
      "78.....h........",
      "90.jTTTTTJ.123..",
      "...ttttttt.456..",
      "yY.LwN|ZwR..i...",
      "sS.Lw-C-aR..i/f\\",
      "#%,LwZ|NARuUIlmr",
      "GGgGGGGGGGGGG]~~",
      "dDdDdDdDdDdDdD==",
    ],
    hemRow: "\"'",
    status: { hearts: 3, seeds: 12, score: 6400, beds: 17, tries: 3 },
    scroll: { clouds: 64, hills: 128, play: 0, hem: 0, frame: 0 },
    actors: [
      { name: "tansy", pose: "stand_1", x: 40, feet: 192 },
      { name: "whirr", x: 238, feet: 152, left: true },
    ],
  }),
  picture({
    name: "still-growth",
    set: blocks,
    banks: [still, moving],
    fields: true,
    map: [
      "....78.......BWy",
      "e...90...ooo.EFY",
      ["e", "leaf-l-opening", ..."..___.ttt.[GGG"],
      ["e", "(", ...".^.i?.nt!.<eee"],
      ["e", "(", "gourd-l", "check-on", ".", "i", "^", "$", "-", "c", ":", ")", ..."<eee"],
      ["e", "leaf-l-droop", "*", "bud-opening", "bud", "bud-droop", "check", "$", ";", "O", "o", "leaf-r-droop", ..."<eee"],
      "+..&ggGGGg+.[GGG",
      "D..dDdDdDdD.DdDd",
    ],
    hemRow: "\"'",
    status: { hearts: 2, seeds: 9, score: 2300, beds: 6, tries: 3 },
    scroll: { clouds: 200, hills: 60, play: 0, hem: 0, frame: 0 },
    actors: [{ name: "tansy", pose: "jump", x: 68, feet: 150 }, { name: "nibs", x: 200, feet: 128 }],
  }),
];

/** at is the first of the three colours in the 32 bytes of the palette; the second one waits for the quilt. */
export const cycles = [
  { at: 1, rate: 24, on: true, steps: [[0x0c, 0x21, 0x30], [0x0c, 0x21, 0x30], [0x0c, 0x21, 0x31], [0x0c, 0x21, 0x30]] },
  { at: 13, rate: 6, on: false, steps: [[0x05, 0x16, 0x28], [0x15, 0x26, 0x38], [0x16, 0x27, 0x30], [0x15, 0x26, 0x38]] },
];

export const sheets = { "bg-s1-still": still.sheet(), "bg-s1-far": far.sheet(), "bg-s1-play": moving.sheet() };

// Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.

import { Bank, BlockSet, Pic, disc, either, grid, minus, poly, ranges, rect, sceneMaker, stripCells } from "./bg-lib.mjs";
import { addPlants, eachFrame } from "./scene-terraces.mjs";
import { edged } from "./scene-washday.mjs";

const SKY = 0;
const LEAF = 1;
const BRICK = 2;
const ACCENT = 3;
const TAU = Math.PI * 2;
const NOD = [0, 1, 1, 0];

/* ---- Baize (hard): the only fill in the game without a mark in it ---- */

const pinked = (x, y) => y === 15 || (y === 14 && x % 4 !== 1) || (y === 13 && x % 4 === 3);

/** A light stripe, a dark stripe, then the right and the left end beside a pit. */
export function baize() {
  return new Pic(64, 16).fill(rect(0, 0, 64, 16), (x, y) => {
    if (y === 0) return 3;
    if (y === 1 || pinked(x, y) || x === 47 || x === 48) return 1;
    return x < 16 ? 3 : 2;
  });
}

/* ---- Torn lawn (soft) ---- */

const CRACK = grid(`
  3333333333333333
  1111111111111111
  2311111111111132
  2231111311113222
  2311131331111322
  2231113311313132
  2311111331331322
  2223113311311322
  2222311131113222
  2231113313111322
  2222311331132222
  2222231131113222
  2222311133132222
  2221223113221222
  2111222132211122
  1111111111111111
`);
export const crack = () => new Pic(16, 16).stamp(0, 0, CRACK);

const FRINGE = [5, 3, 7, 4, 6, 3, 4, 8, 5, 3, 6, 4, 7, 5, 3, 6];
const ROOT = grid(`
  3.....
  33...2
  .33.2.
  ..332.
  ..3...
  .33...
  .3....
`);

export function torn() {
  const pic = new Pic(16, 16).fill(rect(0, 0, 16, 16), 1).fill(rect(0, 0, 16, 1), 3);
  FRINGE.forEach((high, x) => pic.fill(rect(x, 2, 1, high - 1), x % 2 ? 3 : 2));
  return pic.stamp(1, 8, ROOT).stamp(9, 9, ROOT.slice(0, 6)).set(6, 13, 2).set(7, 13, 2).set(13, 10, 2);
}

/* ---- The Baron's livery under the lawn ---- */

const CROWN = grid(`
  ......3......
  3....222....3
  2....222....2
  22..22222..22
  2222222222222
  2322232223222
  2222222222222
  .............
  2222222222222
`);
const BALL = grid(`
  ...333...
  ..33333..
  .3333333.
  .3333333.
  .3333333.
  ..33333..
  ...333...
  ....2....
  ..22222..
`);

export function frieze() {
  const pic = new Pic(32, 16).fill(rect(0, 0, 32, 15), 1);
  pic.fill(rect(0, 0, 32, 1), 2).fill(rect(0, 13, 32, 1), 2);
  return pic.stamp(1, 3, CROWN).stamp(19, 3, BALL);
}

/* ---- Brick (hard) ---- */

function brickwork(x, y) {
  const joint = y % 8 < 4 ? 7 : 3;
  if (y % 4 === 3 || x % 8 === joint) return 1;
  return y % 4 === 0 && x % 8 === (joint + 1) % 8 ? 3 : 2;
}

/** The coping, the wall under it, and a wall with the Baron's crown. */
export function brick() {
  const pic = new Pic(48, 16).fill(rect(0, 0, 48, 16), brickwork);
  pic.fill(rect(0, 0, 16, 6), (x, y) => [3, 1, 3, 3, 2, 1][y]).fill(rect(15, 2, 1, 3), 1);
  edged(pic, rect(33, 1, 14, 13), 3);
  return pic.stamp(34, 3, CROWN.map((row) => row.slice(0, 13)), { map: { 2: 1, 3: 2 } });
}

/* ---- Clipped hedge (soft) ---- */

export const TWIG = grid(`
  3.....3
  33...33
  .33.33.
  .13331.
  ..131..
  ...1...
  ...1...
`);
const LEAFLET = grid(`
  .33..
  3331.
  .311.
`);

/** 48 by 32: a clipped top over a wall, each with its left and right side. */
export function hedge() {
  const pic = new Pic(48, 32).fill(rect(0, 0, 48, 32), 2);
  for (let y = 0; y < 32; y += 16) {
    for (let x = 0; x < 48; x += 16) pic.stamp(x, y + 1, TWIG).stamp(x + 8, y + 9, TWIG).stamp(x + 9, y + 2, LEAFLET).stamp(x + 1, y + 11, LEAFLET);
  }
  pic.fill(rect(0, 0, 1, 32), 1).fill(rect(1, 0, 1, 32), 3).fill(rect(46, 0, 2, 32), 1);
  return pic.fill(rect(0, 0, 48, 1), 3).fill(rect(0, 1, 48, 1), 1).fill(rect(1, 2, 45, 2), 3).fill(rect(1, 4, 45, 1), (x) => (x % 2 ? 3 : 2));
}

/* ---- An arcade cut out of a pale hedge, far behind ---- */

export function arcade() {
  const pic = new Pic(32, 48);
  const wall = minus(rect(0, 8, 32, 40), either(disc(16, 27, 10), rect(6, 27, 20, 21)));
  pic.fill(disc(16, 4, 4, 4), (_, y) => (y > 5 ? 2 : 3));
  return pic.fill(wall, (x, y) => {
    if (y === 8) return 2;
    if (!wall.has(x, y + 1) && y < 47) return 2;
    if (!wall.has(x + 1, y) && x < 31) return 2;
    return y > 10 && y < 14 && x % 8 === 3 + (y - 11) ? 2 : 3;
  });
}

/* ---- Trees that were taught manners ---- */

const leafy = (x, y) => ((x + y * 3) % 8 === 0 ? 3 : (x + y * 3) % 8 === 1 && y % 2 ? 1 : 2);

/** A clipped ball, then its stem in a pot. */
export function ballTree() {
  const pic = new Pic(16, 32);
  const ball = disc(8, 8, 8, 7.8);
  edged(pic, ball, (x, y) => (!ball.has(x, y - 2) || (y < 6 && x < 6) ? 3 : leafy(x, y)));
  pic.fill(rect(7, 16, 2, 7), (x) => (x === 7 ? 2 : 1));
  edged(pic, rect(2, 22, 12, 4), (_, y) => (y === 23 ? 3 : 2));
  return edged(pic, poly([[3, 25], [13, 25], [11, 32], [5, 32]]), (x) => (x === 6 ? 3 : 2));
}

/** Flower stalks, every one mown at the same height. */
export const STALKS = grid(`
  ................
  ................
  ................
  ................
  ................
  ................
  ..11....11...11.
  ..13....13...13.
  ..13.11.13...13.
  .113131.1311.13.
  ..1331..13131131
  ..131...131.1331
  ..13....13...131
  ..13....13...13.
  .1131..1131.1131
  1131311131311311
`);

const HARE = grid(`
  ................................
  .........111....................
  ........13331..1111.............
  ........133321133331............
  ........1332211333221...........
  .........13221.1332221..........
  .........132221.1322221.........
  ..........13221..1322221........
  ..........132221..132221........
  ...........1322211112221........
  ..........113333333322211.......
  .........13333222223322221......
  ........133322222222232221......
  .......1333222222222222221......
  .......1332222222222222221......
  .......1322222222222222221......
  .......1222222222222222221......
  ........1222222222222222211.....
  .........11222222222222222211...
  ..........1112222222222222222111
  ............13333333222222222221
  ...........133332223332222222221
  ...........133222222233222222221
  ..........1332222222223322222221
  ..........1322222222222332222221
  ..........1322222222222232222221
  .........13222221222222223222221
  .........13222221222222223222211
  ........132222221222222232222221
  ........122222221122222222222221
  ........122222222212222222222211
  ........111111111111111111111111
`);
const hare = () => new Pic(32, 32).stamp(0, 0, HARE).fill(rect(12, 14, 3, 3), 1).set(12, 14, 3);

/* ---- The Baron, by the Baron's own sculptor: 32 by 64 ---- */

const BARON = grid(`
  .......111111111111.............
  .......133333333331.............
  .......133333333331.............
  ..1111111111111111111111........
  ..1333333333333333333331........
  ..1111111111111111111111........
  ......11333131333131............
  ......11111131111131............
  .....111331333313331............
  ....1311331331313331............
  ....1311333333133331............
  .....111333331333331............
  ......11333333333331............
  ..1111111111111111111111........
  ..1333333333333333333331........
  ..1331333133333313331331........
  ..1333131333333331313331........
  ..1333313333333333133331........
  ..1111111111111111111111........
  ......13333333333331............
  ......13333333333331............
  .......111111111111.............
  .......133133331331.............
  ..1111113311331133111111........
  ..1333333133113313333331........
  ..1333333313113133333331........
  ..1331333331111333331331........
  ..1331333333113333331331..111111
  ..1331333133113313331331..122221
  ..1331333333113333331331..133331
  ..1331333333113333331331..122221
  ..1111333133113313331111..122221
  1113331111111111111333111.122221
  12131312222222222221313122222221
  12131312222222222221313122222221
  1113331111111111111333111.122221
  ..1111133333113333311111..122221
  ......13333311333331......122221
  ......13333311333331......133331
  ......11111111111111......122221
  ........1331..1331........111111
  ........1331..1331..............
  ........1331..1331..............
  ........1331..1331..............
  ........1331..1331..............
  ......113331..133311............
  ......133331..133331............
  ......111111..111111............
`);

/** All that is left of him: the head, up to its moustache in the lawn, among the pieces. */
function fallen() {
  const pic = new Pic(32, 16).stamp(0, 0, BARON.slice(0, 8)).stamp(0, 8, BARON.slice(8, 10)).stamp(0, 10, BARON.slice(13, 19));
  for (const [points, light] of [[[[0, 16], [0, 12], [2, 11], [3, 16]], 2], [[[25, 16], [27, 9], [31, 11], [32, 16]], 29]]) {
    edged(pic, poly(points), (x) => (x < light ? 3 : 2));
  }
  return pic.fill(rect(0, 15, 32, 1), 1);
}

export function statue() {
  const pic = new Pic(32, 64).stamp(0, 0, BARON);
  pic.fill(rect(1, 48, 30, 4), (x, y) => (y === 48 ? 3 : y === 49 || y === 51 || x === 1 || x === 30 ? 1 : 3));
  edged(pic, rect(3, 51, 26, 11), (x, y) => (x === 27 || y === 60 ? 2 : 3));
  pic.fill(rect(8, 53, 16, 6), (x, y) => (y === 53 || y === 58 ? 1 : x % 8 === 0 || x % 8 === 7 ? 3 : 2));
  return pic.fill(rect(1, 61, 30, 3), (x, y) => (y !== 62 || x === 1 || x === 30 ? 1 : 3));
}

/* ---- The pavilion: 80 by 48, a flat roof on white posts ---- */

function pavilion() {
  const pic = new Pic(80, 48);
  const roof = poly([[16, 0], [64, 0], [80, 16], [0, 16]]);
  pic.fill(roof, (x, y) => {
    if (y === 0) return 3;
    if (y === 1 || !roof.has(x - 1, y) || !roof.has(x + 1, y)) return 1;
    return x % 8 === 7 ? 1 : (x >> 3) % 2 ? 3 : 2;
  });
  pic.fill(rect(0, 16, 80, 8), (x, y) => {
    const [u, v] = [x % 8, y - 16];
    const drop = [5, 6, 7, 7, 7, 7, 6, 5][u];
    if (v > drop) return 0;
    return v === 0 || v === drop || u === 7 ? 1 : (x >> 3) % 2 ? 3 : 2;
  });
  const post = (x, y) => (y === 44 || y === 47 ? 1 : y === 46 ? 3 : [0, 1, 3, 3, 2, 1, 0, 0][x % 8]);
  for (const x of [0, 72]) pic.fill(rect(x, 24, 8, 24), post);
  return pic.fill(rect(8, 32, 64, 16), (x, y) => {
    const [u, v] = [x % 8, y - 32];
    if (v < 4) return [0, 1, 3, 1][v];
    if (v > 12) return [1, 3, 1][v - 13];
    return [0, 1, 3, 1, 0, 0, 0, 0][u] || (v === 8 && u > 3 ? 1 : 0);
  });
}

const BIG_CROWN = grid(`
  .......33.......
  .......22.......
  .3....1221....3.
  .21..122221..12.
  .221.122221.122.
  .22211222211222.
  .12222222222221.
  .12222222222221.
  .12332233223321.
  .12332233223321.
  .12222222222221.
  .11111111111111.
  .13333333333331.
  .11111111111111.
  ......1331......
  ......1331......
`);

/* ---- Garden things ---- */

const PICKET = grid(`
  ........
  ........
  ........
  .11111..
  .13331..
  .13331..
  11333111
  33333333
  11333111
  .13331..
  .13331..
  11333111
  33333333
  11333111
  .13331..
  .11111..
`);

const SIGN = grid(`
  1111111111111111
  1333333333333331
  1333333333333331
  1333333333333331
  1333333333333331
  1333333333333331
  1333333333333331
  1333333333333331
  1333333333333331
  1333333333333331
  1111111111111111
  ......1331......
  ......1331......
  ......1331......
  ......1331......
  .....113311.....
`);
const PRINTED_DAISY = grid(`
  ..11.11..
  .111.111.
  .11.1.11.
  ...133...
  .11.3.11.
  .111.111.
  ..11.11..
`);
const sign = () => new Pic(16, 16).stamp(0, 0, SIGN).stamp(3, 2, PRINTED_DAISY).line(12, 1, 3, 9, 2).line(13, 1, 4, 9, 2);

const BOX = grid(`
  3333333333333333
  1111111111111111
  1332222222222331
  1322222222222231
  1111111111111111
  1322222112222231
  1222221331222221
  1222213333122221
  1222213113122221
  1222221331222221
  1222222112222221
  1322222222222231
  1332222222222331
  1111111111111111
  .121........121.
  .111........111.
`);

/** Flag and pole, 32 by 16, then the pole and its foot. */
export function flag(frame) {
  const pic = new Pic(32, 48);
  for (let x = 5; x < 24; x++) {
    const wave = Math.round(Math.sin(TAU * (x / 20 - frame / 4)) * ((x - 5) / 10));
    for (let v = 0; v < 11; v++) {
      const rim = v === 0 || v === 10 || x === 23;
      pic.set(x, 3 + v + wave, rim ? 1 : v > 3 && v < 7 ? 3 : 2);
    }
  }
  pic.fill(rect(2, 2, 3, 46), (x) => (x === 3 ? 3 : 1));
  pic.stamp(1, 0, [".111.", "12321", ".111."]);
  return pic.fill(rect(0, 43, 8, 5), (x, y) => (y === 43 || y === 47 || x === 0 || x === 7 ? 1 : y === 44 ? 3 : 2));
}

export const DAISY = grid(`
  .1.1.1.
  1313131
  .13331.
  1332331
  .13331.
  1313131
  .1.1.1.
`);
export const DAISY_SMALL = grid(`
  .131.
  13331
  33233
  13331
  .131.
`);

/** Daisies that nobody planted, 32 by 16. */
export function daisies(frame) {
  const pic = new Pic(32, 16);
  const [a, b] = [NOD[frame], NOD[(frame + 1) % 4]];
  pic.line(6, 15, 5 + a, 6, 1).line(16, 15, 17 - b, 9, 1).line(26, 15, 26 + a, 5, 1);
  pic.stamp(2 + a, 0, DAISY).stamp(14 - b, 5, DAISY).stamp(23 + a, 1, DAISY_SMALL).stamp(9, 9 + b, DAISY_SMALL);
  for (const [x, y] of [[6, 11], [18, 13], [26, 10]]) pic.line(x, y + 2, x + 3, y, 1).line(x, y + 1, x - 3, y - 1, 1).set(x + 2, y, 2).set(x - 2, y - 1, 2);
  return pic.fill(rect(0, 15, 32, 1), (x) => (x % 5 === 4 ? 0 : 1));
}

const BARROW = grid(`
  .......111....111...............
  .....1133311.13331..111.........
  ....133233311332331133311.......
  .1113333133313333113323331......
  1333133111331133113333133311....
  13323311331133133131113311331...
  .133113323131333311331133233111.
  11111111111111111111111111111111
  .122222222222222222222222221.11.
  .123322332233223322332233221....
  ..1222222222222222222222221.....
  ...12222222222222222222221......
  ....111111111111111111111.......
  ...1331.....1.........13.11.....
  ...1331....1...........1311.....
  ....11....11............111.....
`);

/** Clipped box in a row, and one twig that got away. */
export function hem(frame) {
  const pic = new Pic(32, 16);
  for (const x of [0, 16]) {
    pic.fill(either(disc(x + 8, 11, 7.6, 5.4), rect(x + 1, 11, 14, 5)), (px, y) => {
      const at = Math.abs(px - x - 7.5);
      if (y < 7 || (y < 8 && at > 3) || (y < 10 && at > 5.5)) return 3;
      return leafy(px, y);
    });
  }
  pic.fill(rect(0, 15, 32, 1), 1);
  const [n, m] = [NOD[frame], NOD[(frame + 1) % 4]];
  pic.line(22, 7, 23 + n, 1, 1).line(23, 5, 26 + n, 2 + m, 3).line(22, 4, 20 + n, 1, 3);
  return pic.fill(rect(26 + n, 1 + m, 2, 2), 3).fill(rect(19 + n, 0, 2, 2), 3).fill(rect(23 + n, 0, 1, 2), 3).set(27 + n, 3 + m, 1);
}

/** 48 by 48. The water takes the colour of the evening. */
function fountain(frame) {
  const pic = new Pic(48, 48);
  const drop = (x, y, at) => {
    const beat = (at + 8 - frame * 2) % 8;
    if (beat < 5) pic.set(x, y, 2).set(x, y + 1, beat < 2 ? 3 : 2);
  };
  for (const side of [(k) => 23 - k, (k) => 24 + k]) {
    for (let k = 0; k <= 7; k++) drop(side(k), Math.round(3 + (k - 2) ** 2 * 0.5), k);
    for (let k = 0; k < 8; k++) drop(side(12 + Math.round(k / 4)), 23 + k, k);
  }
  edged(pic, rect(21, 9, 6, 28), (x) => (x === 22 ? 3 : 2));
  edged(pic, either(rect(10, 18, 28, 4), poly([[12, 21], [36, 21], [27, 28], [21, 28]])), (x, y) => (y < 20 || (x + y) % 6 ? 3 : 2));
  edged(pic, rect(1, 35, 46, 4), 3);
  pic.fill(rect(3, 34, 42, 1), (x) => ((x + frame * 2) % 8 < 5 ? 2 : 3));
  edged(pic, rect(4, 38, 40, 9), (x, y) => (y === 45 ? 2 : [3, 3, 2, 2, 2, 3, 3, 1][x % 8]));
  return pic.fill(rect(1, 46, 46, 2), (x, y) => (y === 47 || x === 1 || x === 46 ? 1 : 3));
}

const SWALLOW = [
  grid(`
    ................
    ....1111........
    ...133331.......
    ..13133331......
    .213333333111...
    ..13333333331...
    ...1333311111...
    ...13331222221..
    ....133312222211
    .....133331222221
    ......1111111111
    .......1.1....11
    ................
  `),
  grid(`
    ................
    ................
    ....1111........
    ...133331.......
    ..1313333111....
    .21333333331....
    ..1333311111....
    ...13331222221..
    ....133312222211
    .....133331222221
    ......1111111111
    .......1.1....11
    ................
  `),
];

/** A cage with a flat top, 32 by 32. The bird of the terraces is in it. */
function cage(frame) {
  const pic = new Pic(32, 32).fill(rect(0, 7, 32, 21), (x) => (x % 8 === 3 ? 1 : 0));
  for (const y of [5, 26]) pic.fill(rect(0, y, 32, 4), (_, py) => [1, 2, 3, 1][py - y]);
  pic.fill(disc(16, 3, 3.2), 1).fill(disc(16, 3, 1.8), 0).fill(rect(0, 5, 32, 1), 1);
  pic.fill(rect(8, 22, 16, 1), 1).stamp(8, 10, SWALLOW[frame === 2 ? 1 : 0].map((row) => row.slice(0, 16)));
  return pic.fill(rect(11, 21, 1, 5), 1).fill(rect(19, 23, 1, 3), 1);
}

/** The boss's gate: the door of the carriage house, with two lamps inside. */
function carriageHouse(frame) {
  const pic = new Pic(32, 32).fill(rect(0, 0, 32, 32), 1);
  pic.fill(rect(0, 0, 32, 1), 3).fill(rect(0, 2, 32, 4), 2).fill(rect(0, 6, 32, 1), 3);
  for (let x = 0; x < 32; x += 8) pic.stamp(x + 1, 2, ["3.3.3", "33333", "1.1.1"]);
  for (const x of [0, 24]) pic.fill(rect(x + 1, 8, 6, 24), (px, y) => (y === 9 || y === 29 ? 1 : y > 29 || y === 8 ? 3 : [3, 3, 2, 2, 3, 2][px - x - 1]));
  pic.fill(rect(8, 8, 16, 8), (x, y) => {
    const drop = 12 + [2, 1, 0, -1, -1, 0, 1, 2][x % 8];
    return y < drop ? (x % 2 ? 2 : 3) : y === drop ? 2 : null;
  });
  const glow = NOD[frame];
  for (const x of [12, 20]) pic.fill(disc(x, 21, 2.2), 2).fill(rect(x - 1, 20, 2, 2), glow ? 3 : 2);
  return pic.fill(rect(8, 28, 16, 3), (x, y) => ((x + y) % 8 < 4 ? 2 : null));
}

/** A daisy chain over a checkpoint. */
function chain(frame) {
  const pic = new Pic(16, 16);
  pic.fill(either(rect(3, 6, 2, 10), rect(11, 6, 2, 10)), 1).fill(minus(disc(8, 8, 5.4, 6), disc(8, 9, 3.4, 4.6)), (_, y) => (y < 8 ? 1 : null));
  const nod = NOD[frame];
  return pic.stamp(1, 5 - nod, DAISY_SMALL).stamp(5, nod, DAISY_SMALL).stamp(10, 5 - nod, DAISY_SMALL);
}

/* ---- The two slow strips: 256 by 48, screen lines 32 to 79 ---- */

export const CLOUD = grid(`
  ....111111111111111111111111....
  ..1133333333333333333333333311..
  .133333333333333333333333333331.
  13333333333333333333333333333331
  13333333333333333333333333333331
  13322222222222222222222222222331
  12222222222222222222222222222221
  .122222222222222222222222222221.
  ..1111111111111111111111111111..
`);
const CLOUD_LOW = grid(`
  ..111111111111..
  .13333333333331.
  1333333333333331
  1222222222222221
  .12222222222221.
  ..111111111111..
`);
const FAR_TREE = grid(`
  .222.
  22222
  22222
  .222.
  ..1..
  ..1..
`);
const FAR_CROWN = grid(`
  1...11...1
  11.1111.11
  1121111211
  1111111111
`);

const MANOR = grid(`
  ...............1................
  ...............11...............
  .........11111111111111.........
  .........13311331133113.........
  .........13311331133113.........
  11111111111111111111111111111111
  13131313131111111113131313131313
  13131313131133331113131313131313
  11111111111133331111111111111111
`);

const FAR_CELLS = 16;
const HILLS = 24;
const HORIZON = 15;
const SUN = 136;
const SUN_CELLS = [7, 8, 9];
const TABLES = [[0, 88, 9], [184, 72, 9], [60, 40, 12], [168, 36, 12]];

/** The lawn runs away to the sun in stripes. */
function farLawn(x, at) {
  if (at === HORIZON) return 1;
  return Math.floor((x - SUN) / (at - HORIZON + 8) / 1.2 + 100.5) % 2 ? 3 : 2;
}

function farStrip(frame) {
  const pic = new Pic(256, 48);
  pic.fill(rect(0, HILLS + HORIZON, 256, 8), (x, y) => (y - HILLS === 22 ? 1 : farLawn(x, y - HILLS)));
  for (const [left, wide, top] of TABLES) {
    const table = poly([[left + 6, HILLS + top], [left + wide - 6, HILLS + top], [left + wide, HILLS + HORIZON], [left, HILLS + HORIZON]]);
    pic.fill(table, (x, y) => (y === HILLS + top || !table.has(x - 1, y) || !table.has(x + 1, y) ? 1 : (x >> 2) % 2 ? 3 : 2));
  }
  for (const x of [12, 28, 44, 60, 192, 244]) pic.stamp(x, HILLS + 3, FAR_TREE);
  pic.stamp(204, HILLS, MANOR);
  const sun = disc(SUN, HILLS + HORIZON, 13, 11);
  pic.fill(sun, (x, y) => (y >= HILLS + HORIZON ? null : !sun.has(x, y - 1) || !sun.has(x - 1, y) || !sun.has(x + 1, y) ? 1 : (y - HILLS) % 3 === 0 ? 3 : 2));
  pic.stamp(SUN - 5, HILLS, FAR_CROWN);
  for (const [x, y, long] of [[114, 12, 6], [116, 8, 4], [152, 12, 6], [152, 8, 4]]) pic.fill(rect(x + frame, HILLS + y, long - frame, 1), 2);
  const colours = [new Uint8Array(FAR_CELLS), new Uint8Array(FAR_CELLS).fill(LEAF), new Uint8Array(FAR_CELLS).fill(LEAF)];
  for (const cell of SUN_CELLS) colours[1][cell] = colours[2][cell] = SKY;
  for (const y of [0, 3, 7, 12]) pic.fill(rect(0, y, 256, 1), 2);
  for (let x = 0; x < 256; x += 64) pic.fill(rect(x + 5, 2, 38, 9), 0).fill(rect(x + 45, 9, 22, 6), 0).stamp(x + 8, 2, CLOUD).stamp(x + 48, 9, CLOUD_LOW);
  return { pic, colours };
}

/** The box hedge between the hills and the lawn: its cut top, then its lower half. */
function border() {
  const pic = new Pic(16, 16);
  pic.fill(rect(0, 0, 16, 3), (x, y) => (x % 8 > 5 ? 0 : y === 0 ? 3 : 2)).fill(rect(0, 3, 16, 12), 2);
  pic.fill(rect(0, 4, 16, 9), (x, y) => (y % 4 === 1 && (x + y) % 8 < 3 ? 3 : y % 4 === 2 && (x + y) % 8 < 3 ? 1 : 2));
  return pic.fill(rect(0, 13, 16, 2), (_, y) => (y === 13 ? 2 : 1));
}

const separator = () => new Pic(8, 8).stamp(0, 0, [".11.11.."]);

/* ---- Tiles ---- */

/** The tiles every bank of slot 0 starts with. */
export function lawnSeams(bank) {
  const hedgeRow = border();
  bank.add("cloth", [new Pic(8, 8).tile(0, 0)]);
  return {
    separator: bank.add("seams", [separator().tile(0, 0)]),
    border: bank.add("seams", [hedgeRow.tile(0, 0)]),
    edge: [0, 1].map((col) => bank.add("box hedge", [hedgeRow.tile(col, 1)])),
  };
}

const still = new Bank("bg-s3-still", 0, 1, ranges(0x00, {
  cloth: 1, seams: 2, "box hedge": 1, baize: 8, torn: 8, livery: 8, brick: 7, hedge: 11, arcade: 10, "ball tree": 8, statue: 32, pavilion: 18, fence: 2, garden: 12,
}));
const moving = new Bank("bg-s3-play", 0x80, 4, ranges(0x80, { plants: 44, flag: 8, fountain: 20, daisies: 8, gate: 7, hem: 6, barrow: 8, hare: 13, chain: 4, cage: 10 }));
export const far = new Bank("bg-s3-far", 0x80, 2, { "clouds and hills": [0x80, 128] });
export const blocks = new BlockSet(still, moving);
const fixed = lawnSeams(still);

addPlants(blocks)
  .addAll(LEAF, "baize", baize(), ["GH+&"])
  .addAll(LEAF, "torn", crack(), ["%"])
  .addAll(LEAF, "torn", torn(), ["g"])
  .addAll(SKY, "livery", frieze(), ["dD"])
  .addAll(BRICK, "brick", brick(), ["s#S"])
  .addAll(LEAF, "hedge", hedge(), ["[h]", "<e>"])
  .mix("t", LEAF, "[0 ]1 [2 ]3")
  .addAll(LEAF, "arcade", arcade(), ["12", "34", "56"])
  .addAll(LEAF, "ball tree", ballTree(), ["q"])
  .add("Q", BRICK, "ball tree", ballTree(), 0, 16)
  .addAll(SKY, "statue", statue(), ["ab", "cj", "kl", "mn"])
  .addAll(SKY, "statue", fallen(), ["rR"])
  .addAll(SKY, "pavilion", new Pic(16, 16).stamp(0, 0, BIG_CROWN), ["0"])
  .addAll(SKY, "fence", new Pic(16, 16).stamp(0, 0, PICKET).stamp(8, 0, PICKET), ["_"])
  .addAll(BRICK, "garden", new Pic(16, 16).stamp(0, 0, STALKS), ["U"])
  .addAll(ACCENT, "garden", sign(), ["?"])
  .addAll(BRICK, "garden", new Pic(16, 16).stamp(0, 0, BOX), ["$"])
  .addAll(ACCENT, "flag", eachFrame(flag), ["fp", "i ", "I "])
  .addAll(SKY, "fountain", eachFrame(fountain), ["AJV", "CKX", "LMN"])
  .addAll(ACCENT, "daisies", eachFrame(daisies), [",;"])
  .addAll(SKY, "gate", eachFrame(carriageHouse), ["BW", "EF"])
  .addAll(ACCENT, "barrow", new Pic(32, 16).stamp(0, 0, BARROW), ["{}"])
  .addAll(LEAF, "hare", hare(), ["/\\", "=!"])
  .addAll(ACCENT, "chain", eachFrame(chain), ["^"])
  .addAll(SKY, "cage", eachFrame(cage), ["YZ", "P*"])
  .addAll(LEAF, "hem", eachFrame(hem), ["\"'"]);
["789", "uvw", "xyz"].forEach((line, j) => [...line].forEach((char, i) => blocks.add(char, ACCENT, "pavilion", pavilion(), [0, 16, 64][i], j * 16)));

const farFrames = [farStrip(0), farStrip(1)];
export const picture = sceneMaker({
  far,
  strip: { cells: stripCells(far, "clouds and hills", farFrames.map(({ pic }) => pic)), colours: farFrames[0].colours },
  separator: fixed.separator,
  border: { tile: fixed.border, edge: fixed.edge, colours: [LEAF] },
});

const HEM = "\"'";

export const pictures = [
  picture({
    name: "still-lawn",
    set: blocks,
    banks: [still, moving],
    map: [
      "................",
      "................",
      "................",
      "................",
      "................",
      "..U...U.,;U.?.U.",
      "GHGHGHGH%HGHGHGH",
      "dDdDdDdDdDdDdDdD",
    ],
    hemRow: HEM,
    status: { hearts: 4, seeds: 24, score: 41250, beds: 0, ofBeds: 48, tries: 3 },
    scroll: { clouds: 0, hills: 0, play: 0, hem: 0, frame: 0 },
    actors: [{ name: "tansy", pose: "run_1", x: 56, feet: 192 }],
  }),
  picture({
    name: "still-lawn-statue",
    set: blocks,
    banks: [still, moving],
    map: [
      ".........YZ..fp.",
      ".........P*..i..",
      "....ab..q....i..",
      "1212cj12q....iss",
      "3434kl34q.[h]i##",
      "5656mn56QU<e>IS#",
      "GHGHGH%gGHGHGH##",
      "dDdDdDdDdDdDdDdD",
    ],
    hemRow: HEM,
    status: { hearts: 3, seeds: 17, score: 52300, beds: 6, ofBeds: 48, tries: 3 },
    scroll: { clouds: 40, hills: 90, play: 0, hem: 0, frame: 1 },
    actors: [
      { name: "tansy", pose: "run_1", x: 40, feet: 192 },
      { name: "snips", x: 118, feet: 192, left: true },
    ],
  }),
  picture({
    name: "still-lawn-garden",
    set: blocks,
    banks: [still, moving],
    map: [
      "..fp......fp....",
      "..i.......i.....",
      "..i.q.....i.q...",
      "..i.q./\\..i.q.^s",
      "..i.q.=!..i.q.s#",
      "__I_Q_[]{}I_Q_S#",
      "GHGHGHGHGHGHGH##",
      "dDdDdDdDdDdDdDdD",
    ],
    hemRow: HEM,
    status: { hearts: 4, seeds: 30, score: 60100, beds: 18, ofBeds: 48, tries: 3 },
    scroll: { clouds: 200, hills: 30, play: 0, hem: 0, frame: 3 },
    actors: [{ name: "tansy", pose: "run_1", x: 24, feet: 192 }, { name: "rolly", pose: "roll", x: 180, feet: 192, left: true }],
  }),
  picture({
    name: "still-lawn-torn",
    set: blocks,
    banks: [still, moving],
    map: [
      [..."fp.............."],
      [..."i....YZ.....ssss"],
      [..."i....P*....", "leaf-r-opening", ..."<ee#"],
      [..."i.........", "gourd-l", "gourd-r", ..."<ee#"],
      [..."i.........", ".", "leaf-r-droop", ..."<ee#"],
      [..."I.mnrR,;Oo", "bud", ".", ..."<eeS"],
      [..."GHGHgg%ggggg%GHG"],
      [..."dDdDdDdDdDdDdDdD"],
    ],
    hemRow: HEM,
    status: { hearts: 3, seeds: 12, score: 70550, beds: 33, ofBeds: 48, tries: 2 },
    scroll: { clouds: 140, hills: 150, play: 0, hem: 0, frame: 3 },
    actors: [{ name: "tansy", pose: "jump", x: 146, feet: 150 }],
  }),
  picture({
    name: "still-pavilion",
    set: blocks,
    banks: [still, moving],
    map: [
      "....YZ....0...BW",
      "....P*..78889.EF",
      "........uvvvw.ss",
      "AJV.....xyyyz.S#",
      "CKX..)[]ssssssss",
      "LMN,;O<>##S###S#",
      "GHGg%gg%gGHGHGHG",
      "dDdDdDdDdDdDdDdD",
    ],
    hemRow: HEM,
    status: { hearts: 2, seeds: 8, score: 78100, beds: 40, ofBeds: 48, tries: 2 },
    scroll: { clouds: 80, hills: 200, play: 0, hem: 0, frame: 2 },
    actors: [{ name: "tansy", pose: "jump", x: 68, feet: 154 }],
  }),
];

/** Blocks whose top someone can stand on. */
export const STANDING = [..."GH+&%gs[h]t$()", "gourd-l", "gourd-r"];

export const banks = [still, moving, far];
export const cycles = [null, null];
export const sheets = { "bg-s3-still": still.sheet(), "bg-s3-far": far.sheet(), "bg-s3-play": moving.sheet() };

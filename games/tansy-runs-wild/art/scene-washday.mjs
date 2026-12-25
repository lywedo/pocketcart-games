// Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.

import { Bank, BlockSet, Pic, both, disc, either, grid, poly, ranges, rect, sceneMaker, stripCells } from "./bg-lib.mjs";
import { addPlants, eachFrame } from "./scene-terraces.mjs";

const SKY = 0;
const LEAF = 1;
const ROCK = 2;
const ACCENT = 3;
const TAU = Math.PI * 2;
const NOD = [0, 1, 1, 0];
const NEXT = [[1, 0], [-1, 0], [0, 1], [0, -1]];

export const edged = (pic, area, colour) =>
  pic.fill(area, (x, y) => {
    if (NEXT.some(([i, j]) => !area.has(x + i, y + j))) return 1;
    return typeof colour === "function" ? colour(x, y) : colour;
  });

const MOST_PUSH = 4;
/** The shape pushed sideways, line by line. */
const blown = (area, push) => ({ ...area, x0: area.x0 - MOST_PUSH, x1: area.x1 + MOST_PUSH, has: (x, y) => area.has(x - push(y), y) });
const ripple = (y, frame) => Math.round(Math.sin(TAU * (y / 16 - frame / 4)));

const rope = (pic) => pic.fill(rect(0, 0, pic.w, 1), 3).fill(rect(0, 1, pic.w, 1), 1);
const PEG = ["..", "..", "13", "13", "12", "11"];

/* ---- Rock in columns (hard): the top block, then the block under it ---- */

const CRACKS = [5, 13];

export function columns() {
  return new Pic(16, 32).fill(rect(0, 0, 16, 32), (x, y) => {
    if (y === 0) return 3;
    const [at, odd] = [x % 8, x >> 3];
    if (y === 1 || at === 7) return 1;
    const crack = CRACKS[odd] - (at < 2 ? 0 : 1);
    if (y < 16 ? y === crack + 1 && y > 6 : y % 16 === crack) return 1;
    if (y === 2) return at === 6 ? 1 : 3;
    if (at < 2) return 3;
    return y > 3 && at === 4 && (y + odd * 6) % 16 > 10 ? 1 : 2;
  });
}

/* ---- Turf (soft) ---- */

const TUFT = grid(`
  3...3...
  .3..3..3
  .3.3..3.
  ..33.3..
  .1333...
  ..133...
  ...1....
`);
const ROOT = grid(`
  1.....
  .31...
  ..31.1
  ..133.
  ..13..
  .13...
  .3....
`);
const FRINGE = [4, 6, 3, 7, 5, 3, 6, 4, 7, 4, 5, 3, 6, 5, 7, 3];

export function turf() {
  const pic = new Pic(16, 16).fill(rect(0, 0, 16, 16), 2);
  pic.fill(rect(0, 0, 16, 1), 3).fill(rect(0, 1, 16, 1), 1);
  FRINGE.forEach((high, x) => pic.fill(rect(x, 2, 1, high - 2), x % 2 ? 3 : 2).set(x, high, 1));
  return pic.stamp(1, 8, ROOT).stamp(9, 9, ROOT.slice(0, 5)).fill(rect(0, 15, 16, 1), 1);
}

const ROUGH = [0, 0, 1, 1, 2, 1, 1, 0];

export function turfEnds() {
  const base = turf();
  return new Pic(32, 16).fill(rect(0, 0, 32, 16), (x, y) => {
    const near = x < 16 ? 15 - x : x - 16;
    const edge = y < 2 ? 0 : ROUGH[y % 8];
    if (near < edge) return 0;
    return y > 1 && near === edge ? 1 : base.get(x % 16, y);
  });
}

export function turfWall() {
  const mid = new Pic(16, 16).fill(rect(0, 0, 16, 16), 2);
  mid.stamp(1, 0, TUFT).stamp(9, 8, TUFT).stamp(10, 1, ROOT.slice(0, 4)).stamp(2, 10, ROOT.slice(0, 5));
  return new Pic(48, 16).fill(rect(0, 0, 48, 16), (x, y) => {
    const near = Math.min(x, 47 - x);
    const edge = ROUGH[y % 8];
    if (near < edge) return 0;
    if (near === edge) return 1;
    return x < 8 && near === edge + 1 ? 3 : mid.get(x % 16, y);
  });
}

const SHIRT_PRINT = grid(`
  ..33..33..
  .33333333.
  3333333333
  33.3333.33
  3..3333..3
  ...3333...
  ...3333...
  ...3333...
`);
const PEG_PRINT = grid(`
  .33.33.
  .33.33.
  .33.33.
  .11111.
  .33.33.
  .33.33.
  .33.33.
  ..3.3..
`);

/** A printed band under the ground, 32 wide: shirts, then two pegs. */
export function frieze() {
  const pic = new Pic(32, 16).fill(rect(0, 0, 32, 15), 2);
  pic.fill(rect(0, 0, 32, 1), 1).fill(rect(0, 1, 32, 1), 3).fill(rect(0, 14, 32, 1), 1).fill(rect(0, 12, 32, 1), (x) => (x % 4 < 2 ? 3 : 1));
  return pic.stamp(3, 3, SHIRT_PRINT).stamp(16, 3, PEG_PRINT).stamp(24, 3, PEG_PRINT);
}

/* ---- Poles ---- */

export function pole() {
  const pic = new Pic(16, 48);
  edged(pic, { ...rect(5, 0, 6, 48), has: (x) => x > 4 && x < 11 }, (x) => (x === 6 ? 3 : 2));
  for (const y of [7, 23, 39]) pic.fill(rect(5, y, 6, 1), 1).fill(rect(6, y + 1, 4, 1), 3);
  pic.fill(rect(0, 0, 16, 1), 3).fill(rect(0, 1, 16, 1), 1);
  pic.fill(disc(8, 5, 3.4), 1).fill(disc(8, 5, 2.2), 3).set(7, 4, 1).set(8, 5, 1);
  return edged(pic, either(disc(4, 45, 3.4, 3.2), disc(12, 45, 3.4, 3.2), rect(4, 45, 8, 3)), (x, y) => (y < 45 ? 3 : 2));
}

/* ---- Washing. The upper half hangs still, the lower one swells ---- */

/** 32 by 48: the middle row repeats, and so do the two middle columns of 8. */
export function sheet(frame) {
  const pic = new Pic(32, 48);
  pic.fill(rect(0, 2, 32, 46), (x, y) => {
    const u = x - (y < 16 ? 0 : ripple(y, frame));
    const foot = 43 + Math.round(Math.sin(TAU * (x / 8 - frame / 4)));
    const top = 3 + [0, 0, 0, 1, 1, 1, 0, 0][x % 8];
    if (u < 1 || u > 30 || y < top || y > foot) return 0;
    if (u === 1 || u === 30 || y === top || y === foot || y === foot - 4) return 1;
    if (y > foot - 4) return 3;
    return [3, 3, 1, 2, 2, 2, 2, 3][u % 8];
  });
  return rope(pic).stamp(2, 0, PEG).stamp(28, 0, PEG);
}

/** 32 by 32, pegged at the shoulders, sleeves in the wind. */
export function shirt(frame) {
  const pic = new Pic(32, 32);
  const push = (y) => (y < 16 ? 0 : ripple(y, frame));
  const nod = NOD[frame];
  const body = blown(poly([[8, 3], [23, 3], [23, 14], [25, 30], [8, 30], [8, 14]]), push);
  edged(pic, poly([[9, 3], [9, 10], [6, 18 + nod], [1, 16 + nod], [4, 7]]), 2);
  edged(pic, poly([[22, 3], [27, 6], [31, 12 - nod], [28, 17 - nod], [22, 11]]), 2);
  edged(pic, body, (x, y) => (y > 25 && y < 28 ? 3 : 2));
  pic.fill(poly([[11, 4], [20, 4], [16, 10]]), 3).line(11, 4, 15, 9, 1).line(20, 4, 16, 9, 1);
  for (const y of [13, 17, 21]) pic.set(15 + push(y), y, 3).set(15 + push(y), y + 1, 3);
  pic.fill(rect(18, 13, 4, 1), 1).fill(rect(18, 14, 4, 3), 3);
  pic.line(2, 13 + nod, 6, 15 + nod, 3).line(27, 14 - nod, 30, 11 - nod, 3);
  return rope(pic).stamp(9, 0, PEG).stamp(21, 0, PEG);
}

/** 16 by 32, pegged at the waist. */
export function trousers(frame) {
  const pic = new Pic(16, 32);
  const push = (y) => (y < 16 ? 0 : Math.max(0, ripple(y, frame)) + (y > 24 ? NOD[frame] : 0));
  const legs = either(rect(2, 3, 11, 9), poly([[2, 11], [8, 11], [7, 30], [1, 30]]), poly([[7, 11], [13, 11], [14, 28], [9, 29]]));
  edged(pic, blown(legs, push), (x, y) => (y < 6 || (x - push(y)) % 3 === 1 ? 3 : 2));
  pic.fill(rect(2, 6, 11, 1), 1);
  return rope(pic).stamp(3, 0, PEG).stamp(10, 0, PEG);
}

const SOCKS = grid(`
  ................
  ................
  .1111....1111...
  .1331....1331...
  .1331....1331...
  .1221....1221...
  .1331....1331...
  .1221....1221...
  .1331....1331...
  .12211...12211..
  .132331..132331.
  ..12221...12221.
  ...111.....111..
`);
export const socks = () => rope(new Pic(16, 16).stamp(0, 1, SOCKS)).stamp(2, 0, PEG).stamp(10, 0, PEG);

export function bareLine() {
  return rope(new Pic(16, 16)).fill(rect(0, 2, 16, 1), (x) => (x % 4 === 3 ? 1 : 0));
}

function lowLine() {
  const pic = new Pic(16, 16);
  for (let x = 0; x < 16; x++) {
    const y = Math.round(4 - 4 * ((x - 7.5) / 8) ** 2);
    pic.set(x, y, 3).set(x, y + 1, 1);
  }
  return pic;
}

/* ---- On the ridge ---- */

function thorn() {
  const pic = new Pic(48, 48);
  edged(pic, poly([[0, 48], [8, 48], [6, 38], [8, 28], [14, 14], [8, 14], [2, 28], [1, 38]]), (x, y) => ((x + y) % 5 === 0 ? 3 : 2));
  const crown = either(...[8, 24].flatMap((x) => [disc(x, 8, 8, 7.4), rect(x, 7, 16, 8)]), disc(39, 9, 5, 4.6), poly([[36, 6], [48, 10], [40, 15], [36, 15]]));
  return pic.fill(crown, (x, y) => {
    if (y === 14 || !crown.has(x, y + 1) || !crown.has(x - 1, y)) return 1;
    if (!crown.has(x, y - 1)) return 3;
    const at = (x + y * 2) % 8;
    if (at < 4 && y % 4 === 1) return 3;
    return at > 3 && at < 7 && y % 4 === 2 ? 1 : 2;
  });
}

const HEATHER = grid(`
  ................
  ................
  .2...2..........
  ..2.2...........
  ...2............
  ................
  ................
  ................
  ................
  ................
  .........2...2..
  ..........2.2...
  ...........2....
  ................
  ................
  ................
`);

/** Pale moor in waves: a slow rise of two blocks, a quick drop of one, then the block under them. */
export function moor() {
  return new Pic(64, 16).fill(rect(0, 0, 64, 16), (x, y) => {
    const top = x < 48 ? Math.round(15 - 15 * swell(x, 48, 0.67)) : 0;
    if (y < top) return 0;
    if (x < 48 && (y === top || (x > 31 && y === top + 1))) return 2;
    return HEATHER[y][x % 16] === "2" && y > top + 2 ? 2 : 3;
  });
}

/* ---- The quilt: 48 by 48, patches of 8 with their own edges ---- */

const PATCHES = [
  (x, y) => (x + y < 7 ? 3 : 2),
  (x, y) => (Math.abs(x - 4) + Math.abs(y - 4) < 3 ? 3 : 2),
  (x, y) => ((x + y) % 4 < 2 ? 3 : 2),
  (x, y) => (x === 4 || y === 4 ? 2 : 3),
];
const QUILT_ROWS = 6;

function quilt(frame) {
  const pic = new Pic(48, 48);
  pic.fill(rect(0, 3, 48, 45), (x, y) => {
    const [col, row, u, v] = [x >> 3, y >> 3, x % 8, y % 8];
    const side = 46 + NOD[(frame + (row % 2) * 2) % 4];
    const foot = 44 + NOD[(frame + (x >> 2)) % 4];
    if (x > side || y > foot) return 0;
    if (x === side || y === foot || u === 0 || v === 0 || y === 3) return 1;
    if (row === QUILT_ROWS - 1) return y === foot - 1 ? 3 : u % 2 ? 2 : 3;
    const kind = (col + row * 2) % 4;
    const light = (kind + frame) % 4 === 0 && (u === 1 || v === 1);
    return light ? 3 : PATCHES[kind](u, v);
  });
  return rope(pic).stamp(2, 0, PEG).stamp(18, 0, PEG).stamp(34, 0, PEG);
}

/* ---- One family's washing, from the biggest to the smallest ---- */

function dress(frame) {
  const pic = new Pic(16, 32);
  const push = (y) => (y < 16 ? 0 : ripple(y, frame));
  const area = either(rect(4, 3, 8, 7), poly([[4, 9], [12, 9], [15, 29], [1, 29]]), poly([[4, 3], [1, 7], [3, 10], [5, 8]]), poly([[11, 3], [14, 7], [13, 10], [10, 8]]));
  edged(pic, blown(area, push), (x, y) => {
    if (y === 25) return 1;
    if (y > 25) return 3;
    return (x - push(y)) % 4 === 1 && y % 4 === 1 ? 3 : 2;
  });
  pic.fill(rect(4, 10, 8, 1), 1).fill(rect(5, 11, 6, 1), 3).fill(rect(6, 3, 4, 2), 0).fill(rect(6, 5, 4, 1), 1);
  return rope(pic).stamp(4, 0, PEG).stamp(10, 0, PEG);
}

const SMALL = grid(`
  ................................
  ................................
  ..111......111...111.111........
  .12211....11221..1221221........
  122221111112221.122222221.......
  122222233222221.121222121.111.11
  .1222222222221...1222221.1221221
  ..11222222211....1233321.1222221
  ...122222221.....1233321..12221.
  ...123333321.....1222221..12221.
  ...122222221.....1221221..12321.
  ...122222221.....121.121.1222221
  ...123333321.....11...11.1222221
  ...122222221.............1111111
  ...111111111....................
  ................................
`);

/** A child's shirt, then a baby's suit and a doll's dress. */
const small = () => rope(new Pic(32, 16).stamp(0, 0, SMALL)).stamp(3, 0, PEG).stamp(10, 0, PEG).stamp(18, 0, PEG).stamp(27, 0, PEG);

const STALKS = [[1, 9], [4, 12], [7, 8], [10, 11], [13, 7], [16, 10], [19, 13], [22, 8], [25, 11], [28, 9]];

export function runningGrass(frame) {
  const pic = new Pic(32, 16);
  STALKS.forEach(([x, high], i) => {
    const gust = [1, 2, 3, 2][(frame + (i >> 1)) % 4];
    for (let k = 0; k < high; k++) {
      const at = x + Math.round((k / high) ** 2 * (gust + 1.5));
      pic.set(at, 15 - k, k < 3 ? 1 : k > high - 4 ? 3 : 2);
      if (k > high - 4) pic.set(at + 1, 15 - k, i % 2 ? 1 : 3);
    }
  });
  return pic;
}

const THISTLE = grid(`
  ..3.3.3...
  .3232323..
  .3232323..
  ..22222...
  ..13131...
  .1313131..
  .1131311..
  ..11111...
`);

export function thistles(frame) {
  const pic = new Pic(16, 16);
  const nod = NOD[frame];
  pic.line(6, 15, 5 + nod, 8, 1).line(12, 15, 12 + nod, 12, 1);
  pic.line(5, 13, 2, 11, 1).line(6, 12, 9, 10, 1).set(1, 10, 1).set(9, 9, 1).line(12, 14, 14, 13, 1);
  return pic.stamp(nod, 0, THISTLE).stamp(10 + nod, 7, ["3.3.3", "32323", ".222.", ".131.", ".111."]);
}

const GOAT = grid(`
  ......................11..11..
  .......................11..11.
  ........................1..1..
  .......................111111.
  .1....................13333331
  .11..................133313331
  ..1111111111111111111133333333
  .133333333333333333333333333331
  .1333233333323333332333311331.
  .133332333333233333331.1331...
  .13333333333333333331..13.....
  ..1331133333333113331.........
  ..131.1111111111.131..........
  ..131..131..131..131..........
  ..131..131..131..131..........
  ..11...11...11...11...........
`);

/** The head is drawn in the palette of the red washing: it is eating a sock. */
function goat(frame) {
  const pic = new Pic(32, 16).stamp(0, 0, GOAT);
  const chew = NOD[frame];
  pic.fill(rect(24, 8 + chew, 5, 1), 1);
  return pic.fill(rect(26, 9 + chew, 3, 5), 2).fill(rect(26, 13 + chew, 5, 2), 2).fill(rect(26, 11, 3, 1), 3);
}

/* ---- Kites in the sky ---- */

export function kites(frame) {
  const pic = new Pic(32, 32);
  const sail = poly([[19, 0], [30, 9], [15, 22], [8, 8]]);
  edged(pic, sail, (x, y) => (x > 19 - (y - 1) * 0.2 === y > 8 + (x - 9) * 0.05 ? 3 : 2));
  pic.line(19, 1, 15, 21, 1).line(9, 8, 29, 9, 1);
  const nod = NOD[frame];
  const tail = [[15, 22], [12, 25], [8, 25 - nod], [5, 28], [1, 28 + nod]];
  tail.slice(1).forEach(([x, y], i) => pic.line(...tail[i], x, y, 1));
  for (const [x, y] of [[9, 24 - nod], [3, 27]]) pic.stamp(x, y, ["2.2", "222", "2.2"]);
  return pic;
}

/* ---- Things to meet ---- */

const HAMPER = grid(`
  3333333333333333
  1111111111111111
  1322322322322321
  1111111111111111
  .13321332133321.
  .12113211321121.
  .13321332133321.
  .11213211321211.
  .13321332133321.
  .12113211321121.
  .13321332133321.
  .11213211321211.
  .13321332133321.
  .12113211321121.
  ..133213321331..
  ..111111111111..
`);

/** The boss's gate: a mangle with two rollers, big enough to walk into. */
function mangle() {
  const pic = new Pic(32, 32).fill(rect(0, 0, 32, 32), 1);
  pic.fill(rect(0, 0, 32, 1), 3).fill(rect(1, 2, 30, 4), 2).fill(rect(1, 2, 30, 1), 3);
  for (let x = 4; x < 32; x += 8) pic.stamp(x - 1, 3, [".1.", "131", ".1."]);
  for (const top of [8, 12]) pic.fill(rect(7, top, 18, 3), (x, y) => (y === top + 2 || (x % 8 === 3 && y > top) ? 2 : 3));
  for (const x of [0, 24]) {
    pic.fill(rect(x + 1, 8, 6, 24), 2).fill(rect(x + 1, 8, 1, 24), 3).fill(rect(x + 1, 23, 6, 1), 1).fill(rect(x + 1, 31, 6, 1), 1);
    pic.fill(disc(x + 4, 12, 3.5), 1).fill(disc(x + 4, 12, 2.4), 3).fill(rect(x + 3, 11, 2, 2), 1);
  }
  pic.fill(rect(8, 17, 16, 4), (x, y) => (Math.abs((x % 4) - 1.5) < 2.4 - (y - 17) / 2 ? 3 : null));
  for (const x of [8, 16]) pic.line(x + 2, 29, x + 5, 26, 2);
  return pic;
}

/** The wash-house, white with a red roof. */
export function house() {
  const pic = new Pic(32, 32);
  pic.fill(rect(2, 13, 28, 19), (x) => (x === 2 || x === 29 ? 1 : 3)).fill(rect(22, 0, 6, 7), (x, y) => (y === 0 || x === 22 || x === 27 ? 1 : x === 23 ? 3 : 2));
  const roof = poly([[5, 4], [27, 4], [32, 15], [0, 15]]);
  pic.fill(roof, (x, y) => {
    if (!roof.has(x, y - 1)) return 3;
    if (!roof.has(x - 1, y) || !roof.has(x + 1, y) || !roof.has(x, y + 1) || y === 5) return 1;
    const [u, v] = [(x + (y >> 2) * 2) % 4, y % 4];
    return v === 3 || (v === 2 && u === 0) ? 1 : v === 0 && u > 0 ? 3 : 2;
  });
  pic.fill(rect(8, 16, 8, 8), (x, y) => (y === 23 ? 2 : x === 8 || x === 15 || y === 17 || y === 22 || x === 11 || y === 19 ? 1 : y === 16 ? 3 : 0));
  return pic.fill(either(disc(20, 21, 4, 4), rect(16, 21, 8, 11)), (x) => ([16, 19, 23].includes(x) ? 1 : 2)).set(22, 26, 3);
}

function streamers(frame) {
  const pic = new Pic(16, 16);
  pic.fill(either(rect(3, 4, 2, 12), rect(11, 4, 2, 12), rect(3, 4, 10, 2)), 1);
  for (const [x, y] of [[4, 6], [8, 6], [12, 7]]) {
    for (let k = 0; k < 7 && x + k < 16; k++) {
      const at = y + Math.round(k / 3 + Math.sin(TAU * (k / 6 - frame / 4)));
      pic.set(x + k, at, 3).set(x + k, at + 1, 2);
    }
  }
  return pic.fill(disc(4, 2.5, 2, 2), 2).fill(disc(12, 2.5, 2, 2), 2).set(3, 2, 3).set(11, 2, 3);
}

const HEM_STALKS = [8, 11, 7, 12, 9, 13, 8, 10, 12, 7, 11];

export function hem(frame) {
  const pic = new Pic(32, 16).fill(rect(0, 0, 32, 16), (x, y) => {
    const top = 12 - (Math.abs(((x + 4) % 8) - 4) >> 1);
    return y > top ? 2 : y === top ? 1 : 0;
  });
  HEM_STALKS.forEach((high, i) => {
    const gust = 2 + NOD[(frame + ((i * 3) >> 3)) % 4] * 1.5;
    for (let k = 0; k < high; k++) pic.set((i * 3 + Math.round((k / high) ** 2 * gust)) & 31, 15 - k, k > high - 4 ? 3 : k > 4 ? 2 : 1);
  });
  return pic;
}

/* ---- The two slow strips: 256 by 48, screen lines 32 to 79 ---- */

export const CLOUD = grid(`
  ................1111111...............
  ............11113333333111............
  .....1111111333333333333331111........
  ...11333333333311113333333333311111...
  .11333333333311333313333333333333331..
  1333333333331133113133311133333333331.
  .1223333333313313331331331333333333311
  ..11222333333313333133313333222233311.
  ....1112222333311113322222221111111...
  .......111122222222211111111..........
  ...........111111111..................
`);
const CLOUD_LOW = grid(`
  .......11111..........
  ....111333331111......
  .1113333113333331111..
  133333313313333333331.
  .12233333133222233331.
  ..111222222111112211..
  .....111111.....11....
`);
const FAR_KITE = [
  grid(`
    ........11......
    ......112331....
    ....11223331....
    ...122233221....
    ...13322221.....
    ...1333211......
    ....13211.......
    ....111.........
    ...1............
    ..212...........
    ..2.1...........
    ...1............
    .212............
    .2.1............
  `),
  grid(`
    .........11.....
    .......112331...
    .....11223331...
    ....122233221...
    ....13322221....
    ....1333211.....
    .....13211......
    .....111........
    ....1...........
    ...1.2..........
    ...212..........
    ....1...........
    ..2.1...........
    ..212...........
  `),
];
const TINY_WASH = grid(`
  1......................1
  111111111111111111111111
  1.10001.101100001.101..1
  1.10001.101100001.101..1
  1.10101.111100001.111..1
  1.11.11....111111......1
  1......................1
`);
const HUT = grid(`
  ......11..
  ..111111..
  .11111111.
  1111111111
  .13313331.
  .13313131.
  .13313131.
`);
const BENT = grid(`
  ...11111..
  .11111111.
  .111111...
  ..11......
  .11.......
  .1........
`);

const FAR_CELLS = 16;
const HILLS = 24;
/** A hill like a wave: slow up on the windward side, quick down on the lee. */
function swell(x, long, crest) {
  const at = (((x % long) + long) % long) / long;
  return at < crest ? 0.5 - 0.5 * Math.cos((Math.PI * at) / crest) : 0.5 + 0.5 * Math.cos((Math.PI * (at - crest)) / (1 - crest));
}
const backRidge = (x) => Math.round(13 - 8 * swell(x + 20, 128, 0.72));
const frontRidge = (x) => Math.round(18 - 7 * swell(x + 76, 128, 0.7) + 0.6 * Math.sin((TAU * x) / 32));
const peaks = (x) => Math.round(Math.min(6, 7 - 6 * swell(x, 64, 0.35)));
const WIND_LINES = [[1, 40, 60], [6, 20, 34], [2, 170, 70], [13, 110, 50], [12, 226, 40], [14, 52, 24]];

function cover(x, y, art) {
  const wide = Math.max(...art.map((row) => row.length));
  return both(rect(x, y, wide, art.length), { has: (px, py) => "123".includes(art[py - y]?.[px - x] ?? " ") });
}

function farStrip(frame) {
  const pic = new Pic(256, 48);
  pic.fill(rect(0, HILLS, 256, 24), (x, y) => {
    const at = y - HILLS;
    const [back, front] = [backRidge(x), frontRidge(x)];
    if (at > 21) return at === 22 ? 1 : 0;
    if (at >= front) return [1, 3, 2, 2][(at - front) % 4];
    if (at === front - 1 || at < back) return 0;
    if (at === back) return 1;
    return (at - back) % 3 === 2 && (x + at * 7) % 16 < 10 ? 2 : 3;
  });
  const gold = Array.from({ length: FAR_CELLS }, (_, cell) =>
    Array.from({ length: 128 }, (__, i) => pic.get(cell * 16 + (i & 15), HILLS + (i >> 4))).some(Boolean));
  gold.forEach((taken, cell) => {
    if (taken) return;
    pic.fill(rect(cell * 16, HILLS, 16, 8), (x, y) => {
      const at = y - HILLS - peaks(x);
      return at < 0 ? 0 : at === 0 ? 1 : (x + y * 2) % 6 === 0 ? 2 : 3;
    });
  });
  for (const x of [24, 150]) pic.stamp(x, HILLS + frontRidge(x + 10) - 5, TINY_WASH);
  for (const x of [94, 108, 224]) pic.stamp(x, HILLS + frontRidge(x + 4) - 6, HUT);
  for (const x of [8, 66, 78, 122, 196, 240]) pic.stamp(x, HILLS + frontRidge(x + 2) - 5, BENT);
  const colours = [new Uint8Array(FAR_CELLS), Uint8Array.from(gold, (taken) => (taken ? LEAF : ROCK)), new Uint8Array(FAR_CELLS).fill(LEAF)];
  for (const [y, from, long] of WIND_LINES) for (let x = from; x < from + long; x++) pic.set(x & 255, y, 2);
  for (const [x, y, art] of [[4, 5, CLOUD], [82, 9, CLOUD_LOW], [128, 4, CLOUD], [200, 8, CLOUD_LOW]]) pic.press(cover(x, y, art), 0).stamp(x, y, art);
  for (const cell of [4, 11]) {
    pic.fill(rect(cell * 16, 0, 16, 16), 0).stamp(cell * 16, 0, FAR_KITE[frame]);
    colours[0][cell] = ACCENT;
  }
  return { pic, colours };
}

const separator = () => new Pic(8, 8).stamp(0, 0, [".11111.."]);

const PENNANTS = grid(`
  1111111111111111
  1222221.1222221.
  1232321.1232321.
  1223221.1223221.
  1232321.1232321.
  .12221..1222221.
  .12221..1222221.
  ..121...1211121.
  ..121...11...11.
  ...1....1.....1.
`);

/* ---- Tiles ---- */

const still = new Bank("bg-s2-still", 0, 1, ranges(0x00, {
  cloth: 1, seams: 2, bunting: 2, ground: 14, turf: 7, rock: 7, poles: 8, lines: 3, washing: 20, family: 12, thorn: 15, moor: 10, hamper: 4, mangle: 9, house: 13,
}));
const moving = new Bank("bg-s2-play", 0x80, 4, ranges(0x80, { plants: 44, "washing in the wind": 28, quilt: 14, kite: 10, grass: 8, thistles: 4, goat: 8, streamers: 4, hem: 8 }));
export const far = new Bank("bg-s2-far", 0x80, 2, { "clouds and ridge": [0x80, 128] });
export const blocks = new BlockSet(still, moving);

/** The tiles every bank of slot 0 starts with. */
export function bunting(bank) {
  const pennants = new Pic(16, 16).stamp(0, 4, PENNANTS);
  bank.add("cloth", [new Pic(8, 8).tile(0, 0)]);
  return {
    separator: bank.add("seams", [separator().tile(0, 0)]),
    border: bank.add("seams", [pennants.tile(0, 0)]),
    edge: [0, 1].map((col) => bank.add("bunting", [pennants.tile(col, 1)])),
  };
}
const fixed = bunting(still);

/** Rows of blocks on a line: the first row is still, the others move. */
function hang(lines, palette, draw, group = "washing") {
  const frames = eachFrame(draw);
  lines.forEach((line, j) => [...line].forEach((char, i) => {
    if (char !== " ") blocks.add(char, palette, j ? "washing in the wind" : group, j ? frames : frames[0], i * 16, j * 16);
  }));
}

addPlants(blocks)
  .addAll(LEAF, "ground", turf(), ["g"])
  .addAll(LEAF, "ground", turfEnds(), ["+&"])
  .addAll(ROCK, "ground", frieze(), ["dD"])
  .addAll(LEAF, "turf", turfWall(), ["<e>"])
  .addAll(ROCK, "rock", columns(), ["s", "#"])
  .addAll(LEAF, "poles", pole(), ["P", "i", "I"])
  .addAll(SKY, "lines", bareLine(), ["_"])
  .addAll(SKY, "lines", lowLine(), ["~"])
  .addAll(SKY, "washing", socks(), ["k"])
  .addAll(ACCENT, "kite", eachFrame(kites), ["78", "90"])
  .addAll(ACCENT, "house", house(), ["rz", "=!"])
  .addAll(LEAF, "thorn", thorn(), ["123", "4  ", "u  "])
  .addAll(ROCK, "moor", moor(), ["/f\\m"])
  .addAll(LEAF, "hamper", new Pic(16, 16).stamp(0, 0, HAMPER), ["$"])
  .addAll(ACCENT, "mangle", mangle(), ["BW", "EF"])
  .addAll(LEAF, "grass", eachFrame(runningGrass), [",;"])
  .addAll(ROCK, "thistles", eachFrame(thistles), ["*"])
  .addAll(SKY, "goat", eachFrame(goat), ["h "])
  .addAll(ACCENT, "goat", eachFrame(goat), [" H"])
  .addAll(ACCENT, "streamers", eachFrame(streamers), ["^"])
  .addAll(LEAF, "hem", eachFrame(hem), ["\"'"]);
hang(["ab", "cj", "nt"], ACCENT, sheet);
hang(["vw", "xy"], SKY, shirt);
hang(["V", "X"], ACCENT, trousers);
hang(["Y", "Z"], ACCENT, dress, "family");
blocks.add("K", SKY, "family", small()).add("M", ACCENT, "family", small(), 16);
[[ACCENT, SKY, LEAF], [ROCK, ACCENT, SKY], [SKY, LEAF, ACCENT]].forEach((palettes, j) =>
  palettes.forEach((palette, i) => blocks.add("ACJRTUGLN"[j * 3 + i], palette, "quilt", eachFrame(quilt), i * 16, j * 16)));

const farFrames = [farStrip(0), farStrip(1)];
export const picture = sceneMaker({
  far,
  strip: { cells: stripCells(far, "clouds and ridge", farFrames.map(({ pic }) => pic)), colours: farFrames[0].colours },
  separator: fixed.separator,
  border: { tile: fixed.border, edge: fixed.edge, colours: [ACCENT, SKY, LEAF, ROCK] },
});

export const pictures = [
  picture({
    name: "still-washday",
    set: blocks,
    banks: [still, moving],
    map: [
      "......78........",
      "123...90....P___",
      "4..P_abvwVkYi.<e",
      "u..i.cjxyX.Zi)<e",
      "/f\\i.cj.rz/fi\\ss",
      "mmmI*nto=!mmIm##",
      "ssssssgggsssssss",
      "dDdDdDdDdDdDdDdD",
    ],
    hemRow: "\"'",
    status: { hearts: 4, seeds: 24, score: 9850, beds: 1, ofBeds: 48, tries: 3 },
    scroll: { clouds: 0, hills: 0, play: 0, hem: 0, frame: 1 },
    actors: [
      { name: "tansy", pose: "run_1", x: 24, feet: 192 },
      { name: "whirr", x: 172, feet: 124, left: true },
      { name: "nibs", x: 178, feet: 192, left: true },
    ],
  }),
  picture({
    name: "still-family",
    set: blocks,
    banks: [still, moving],
    map: [
      "................",
      "PvwVYKMkP_ACJ_P.",
      "ixyXZ...i.RTU.i.",
      "i....123i.GLN.i.",
      "irz..4..i../f\\i/",
      "I=!,;uhHIO/mmmI$",
      "sssgggggsgggssss",
      "dDdDdDdDdDdDdDdD",
    ],
    hemRow: "\"'",
    status: { hearts: 3, seeds: 18, score: 22400, beds: 27, ofBeds: 48, tries: 2 },
    scroll: { clouds: 96, hills: 128, play: 0, hem: 0, frame: 2 },
    actors: [
      { name: "tansy", pose: "jump", x: 56, feet: 174 },
      { name: "magpie", x: 160, feet: 90, left: true },
    ],
  }),
  picture({
    name: "still-washday-growth",
    set: blocks,
    banks: [still, moving],
    map: [
      ".........78...BW",
      "...ooo...90...EF",
      ["e", "leaf-l-opening", ..."_P_~_P...", "leaf-r-opening", ..."ssss"],
      ["e", "(", "gourd-l", ..."i...i...", ")", ..."<ee>"],
      ["#", ..."..i...i^..", "leaf-r-droop", ..."<ee>"],
      ["#", "*", ".", "I", "bud-opening", "bud", "bud-droop", "I", "check-on", "$", "O", ",", ..."####"],
      "ssggggg+..&sssss",
      "dDdDdDdD..dDdDdD",
    ],
    hemRow: "\"'",
    status: { hearts: 2, seeds: 9, score: 14300, beds: 12, ofBeds: 48, tries: 3 },
    scroll: { clouds: 180, hills: 60, play: 0, hem: 0, frame: 3 },
    actors: [{ name: "tansy", pose: "land", x: 72, feet: 132 }, { name: "nibs", x: 180, feet: 192, left: true }],
  }),
];

/** Blocks whose top someone can stand on; washing is held by the line it hangs from. */
export const STANDING = [..."gs+&P_abvwkKMVYACJ$()", "gourd-l", "gourd-r"];

export const banks = [still, moving, far];
export const cycles = [null, null];
export const sheets = { "bg-s2-still": still.sheet(), "bg-s2-far": far.sheet(), "bg-s2-play": moving.sheet() };

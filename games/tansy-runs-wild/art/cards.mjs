// Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
// The eight card pictures: three for the story, three for the stages, two for the ending.

import { Bank, Pic, STRIP, STRIP_BANK, Screen, disc, either, grid, isBlank, poly, rect, writeText } from "./bg-lib.mjs";
import { CLOUD as CUT_CLOUD, DAISY, DAISY_SMALL, STUMP, TWIG, baize, ballTree } from "./scene-lawn.mjs";
import { SWALLOW, ground, leafPlant } from "./scene-terraces.mjs";
import { CLOUD, bareLine, columns, edged, house, kites, moor, pole, sheet, shirt, socks, trousers, turf } from "./scene-washday.mjs";

const SKY = 0;
const LEAF = 1;
const EARTH = 2;
const ACCENT = 3;
const [WIDE, HIGH, SQUARE] = [256, 112, 16];

const FIRST_ROW = 4;
const MIDDLE = 128;

const mirrored = (rows) => rows.map((row) => [...row].reverse().join(""));
const TURNED = mirrored(SWALLOW);

export const clashes = new Set();
const part = (art, x, y, w, h) => new Pic(w, h).fill(rect(0, 0, w, h), (i, j) => art.get(x + i, y + j));

/** A picture that knows the palette of each of its squares of 16. */
class Print {
  constructor(name) {
    this.name = name;
    this.pic = new Pic(WIDE, HIGH);
    this.squares = new Array((WIDE / SQUARE) * (HIGH / SQUARE)).fill(null);
  }

  at(x, y) {
    return (y >> 4) * (WIDE / SQUARE) + (x >> 4);
  }

  /** Lays every point that is not cloth; '_' in a grid and `solid` cover what is below with cloth. */
  lay(palette, art, x = 0, y = 0, solid = null) {
    for (let j = 0; j < art.h; j++) {
      for (let i = 0; i < art.w; i++) {
        const [px, py, v] = [x + i, y + j, art.get(i, j)];
        if ((!v && !solid?.has(i, j)) || px < 0 || py < 0 || px >= WIDE || py >= HIGH) continue;
        const square = this.at(px, py);
        if (v && this.squares[square] !== null && this.squares[square] !== palette) clashes.add(`${this.name}: two palettes in the square at ${px & ~15}, ${py & ~15}`);
        if (v) this.squares[square] = palette;
        this.pic.set(px, py, v);
      }
    }
    return this;
  }

  stamp(palette, rows, x, y) {
    return this.lay(palette, new Pic(Math.max(...rows.map((row) => row.length)), rows.length).stamp(0, 0, rows), x, y);
  }

  row(palette, art, y, from = 0, to = WIDE) {
    for (let x = from; x < to; x += art.w) this.lay(palette, art, x, y);
    return this;
  }

  lines(palette, colour, list) {
    for (const [y, from, to] of list) this.lay(palette, new Pic(to - from, 1).fill(rect(0, 0, to - from, 1), colour), from, y);
    return this;
  }
}

/* ---- Stage 1: the morning sun over a hill of terraces ---- */

const HILL = 64;
const STEP = 8;

function sunrise(pic) {
  pic.fill(rect(MIDDLE - 56, 0, 112, HILL), (x, y) => {
    const [dx, dy] = [x + 0.5 - MIDDLE, y - HILL + 8];
    const far = Math.hypot(dx, dy);
    const angle = Math.atan2(dy, dx);
    if (far < 28) return Math.cos(12 * angle) > 0.5 && far > 16 && far < 25 ? 3 : 2;
    if (far < 30) return 1;
    if (far < 34 || far > 54 || Math.cos(16 * angle) < 0.2) return 0;
    return far < 44 ? 3 : 2;
  });
}

const CROPS = [["2...2...", ".2.2....", "..2....."], ["1.1.1.1.", ".1...1..", "........"]];

function terraces(pic) {
  for (let level = 0; level < 6; level++) {
    const half = 40 + level * 16;
    const y = HILL + level * STEP;
    const golden = level === 2 || level === 3;
    pic.fill(rect(MIDDLE - half, y, half * 2, STEP), (x, py) => {
      const [near, row] = [Math.min(x - MIDDLE + half, MIDDLE + half - 1 - x), py - y];
      if (row < 3 && near < [4, 2, 1][row]) return 0;
      if (row === 0) return golden ? 3 : 2;
      if (row === 1 || near === 0) return 1;
      if (row === 7) return 0;
      const crop = CROPS[golden ? 1 : 0][row - 3]?.[x % 8];
      return crop === undefined || crop === "." ? (golden ? 2 : 3) : Number(crop);
    });
  }
}

function morning() {
  const pic = new Pic(WIDE, HIGH);
  for (const [y, from, to] of [[10, 8, 64], [18, 24, 56], [30, 0, 48], [10, 192, 248], [18, 200, 232], [30, 208, 256]]) pic.fill(rect(from, y, to - from, 1), 2);
  sunrise(pic);
  terraces(pic);
  pic.stamp(24, 33, SWALLOW).stamp(210, 33, TURNED);
  return { pic, colour: (row, col) => (row >= 8 ? (row === 10 || row === 11 ? EARTH : LEAF) : col > 7 && col < 24 ? ACCENT : SKY) };
}

/* ---- Stage 2: washing day on the ridge ---- */

function washday() {
  const print = new Print("stage 2");
  const cloud = CLOUD.map((row) => row.padEnd(38, "."));
  print.stamp(SKY, cloud, 40, 4).stamp(SKY, cloud, 176, 4);
  print.lines(SKY, 2, [[2, 88, 104], [8, 0, 32], [22, 72, 104], [22, 208, 244], [27, 8, 40], [8, 224, 256], [27, 152, 184]]);
  print.lay(ACCENT, kites(0), 112, 0);
  print.lay(ACCENT, house(), 0, 48).lay(ACCENT, house(), 224, 48);
  print.lay(LEAF, pole(), 32, 32).lay(LEAF, pole(), 208, 32);
  print.lay(ACCENT, sheet(0), 48, 32).lay(ACCENT, trousers(1), 80, 32).lay(ACCENT, trousers(1), 192, 32);
  print.row(SKY, bareLine(), 32, 96, 160).lay(SKY, shirt(0), 160, 32);
  print.lay(SKY, socks(), 144, 32);
  const wave = part(moor(), 0, 0, 48, 16);
  print.lay(EARTH, wave, 96, 64).lay(EARTH, wave, 160, 64);
  return print.row(LEAF, turf(), 80).row(EARTH, part(columns(), 0, 0, 16, 16), 96);
}

/* ---- Stage 3: a crown on the evening sun ---- */

const SUN_CROWN = grid(`
  .......................1........................
  ......................131.......................
  .11...................131...................11..
  1331.................12221.................1331.
  1321........11.......12221.......11........1231.
  .1221......1331.....1222221.....1331......1221..
  .12221.....1321.....1222221.....1231.....12221..
  .122221...122221...122222221...122221...122221..
  ..122221.12222221.12222222221.12222221.122221...
  ..12222212222222212222222222212222222212222221..
  ..1222222222222222222222222222222222222222221...
  ..1223322222332222233222332222332222233222221...
  ..1223322222332222233222332222332222233222221...
  ..1222222222222222222222222222222222222222221...
  ...11111111111111111111111111111111111111111....
  ...13333333333333333333333333333333333333331....
  ...11111111111111111111111111111111111111111....
`);

function evening() {
  const print = new Print("stage 3");
  const sun = disc(48, 44, 44, 40);
  const ball = new Pic(96, 48).fill(sun, (x, y) => {
    if (!sun.has(x, y - 1) || !sun.has(x - 1, y) || !sun.has(x + 1, y)) return 1;
    return y > 18 && (y - 19) % 6 < 2 + (y - 19) / 14 ? 3 : 2;
  });
  print.lay(SKY, new Pic(96, 48).fill(rect(0, 0, 96, 48), (x, y) => (y < 48 ? ball.get(x, y) : 0)), 80, 16);
  print.lay(SKY, new Pic(48, 17).stamp(0, 0, SUN_CROWN.map((row) => row.padEnd(48, ".").slice(0, 48))), 104, 6);
  const cloud = CUT_CLOUD.map((row) => row.padEnd(32, "."));
  print.stamp(SKY, cloud, 40, 4).stamp(SKY, cloud, 184, 4);
  print.lines(SKY, 2, [[6, 0, 32], [6, 224, 256], [14, 0, 24], [14, 232, 256], [22, 48, 80], [22, 176, 208], [30, 56, 80], [30, 176, 200]]);
  const [tree, pot] = [0, 16].map((y) => part(ballTree(), 0, y, 16, 16));
  for (const x of [0, 32, 64, 176, 208, 240]) {
    print.lay(LEAF, tree, x, 32).lay(EARTH, pot, x, 48);
    if (x < 64 || x > 176) print.lay(LEAF, tree, x, 16);
  }
  const edge = new Pic(8, 8).stamp(0, 0, ["11111111", "33333333", "22222222", "22322232", "23232323", "32223222", "22222222", "11111111"]);
  const lawn = new Pic(WIDE, 40).fill(rect(0, 0, WIDE, 40), (x, y) => {
    const from = Math.abs(x + 0.5 - MIDDLE);
    let stripe = 0;
    while ((stripe + 1) * (16 + y / 2) < from) stripe++;
    return stripe % 2 ? 3 : 2;
  });
  return print.row(LEAF, edge, 64).lay(LEAF, lawn, 0, 72);
}

/* ---- Story 1: the family walks over the hills ---- */

/** Somebody of the family in a wide hat, 16 wide; the feet are on the last line. */
function walker(high, coat) {
  const pic = new Pic(16, high);
  const top = high > 26 ? 0 : 1;
  const [brim, neck, seat] = [top + 5, top + 12, high - 6];
  edged(pic, poly([[5, neck], [11, neck], [13, seat], [3, seat]]), coat);
  edged(pic, rect(4, brim + 1, 8, neck - brim), 0).set(9, brim + 4, 1).set(10, brim + 6, 1);
  pic.fill(rect(4, top, 8, brim - top), 3).fill(rect(4, brim - 2, 8, 1), 2).fill(rect(4, top, 8, 1), 1);
  pic.fill(rect(0, brim - 1, 16, 3), (x, y) => (y === brim ? 3 : (x > 0 && x < 15) ? 1 : 0)).set(0, brim, 1).set(15, brim, 1);
  pic.fill(rect(4, seat, 2, 6), 1).fill(rect(10, seat, 2, 6), 1).fill(rect(4, high - 1, 4, 1), 1).fill(rect(10, high - 1, 4, 1), 1);
  edged(pic, rect(1, neck + 5, 6, 6), coat === 2 ? 3 : 2).line(4, neck + 4, 10, neck, 1);
  return pic.line(12, neck + 3, 14, neck + 6, 1);
}

const COMB = grid(`
  2.......
  .2...2..
  ..2.2...
  ...2....
  ........
  ....2...
  .2.2....
  ..2.....
`);

const BLOOM = grid(`
  ...__...
  .._11_..
  .__33__.
  .__33__.
  .._11_..
  ...__...
  ...1....
  ..1.....
`);

/** A round hill with printed furrows, and a flower in every square of 8 that `sown` names. */
function hill(wide, high, bend, lift = 0, sown = () => false) {
  const top = (x) => Math.max(lift, ((x + 0.5 - wide / 2) / bend) ** 2);
  const area = { ...rect(0, 0, wide, high), has: (x, y) => x >= 0 && x < wide && y < high && y >= top(x) };
  const down = 8 - (lift % 8);
  return new Pic(wide, high).fill(area, (x, y) => {
    if (!area.has(x, y - 1)) return 2;
    if (!area.has(x, y - 2)) return 1;
    const [col, row] = [x >> 3, (y + down) >> 3];
    const petal = sown(col, row) && row * 8 - down > Math.max(top(col * 8), top(col * 8 + 7)) + 2 ? BLOOM[(y + down) % 8][x % 8] : ".";
    if (petal !== ".") return petal === "_" ? 0 : Number(petal);
    return COMB[(y + down) % 8][x % 8] === "2" ? 2 : 3;
  });
}

const SPROUT = grid(`
  ................
  ................
  .....11.........
  ....1331...11...
  ....13231.1331..
  .....1323113231.
  ......13213231..
  .......12131....
  ........11......
  ........1.......
  .......11.......
  .......1........
  ................
`);

function family() {
  const print = new Print("story 1");
  print.stamp(SKY, CLOUD.map((row) => row.padEnd(38, ".")), 16, 2);
  print.lines(SKY, 2, [[6, 64, 112], [14, 72, 96], [22, 0, 40], [30, 24, 48]]).stamp(SKY, SWALLOW, 60, 20);
  const sun = new Pic(48, 48).fill(rect(0, 0, 48, 48), (x, y) => {
    const [dx, dy] = [x - 23.5, y - 23.5];
    const far = Math.hypot(dx, dy);
    if (far < 11) return far > 5 && far < 9 && Math.cos(8 * Math.atan2(dy, dx)) > 0.3 ? 3 : 2;
    if (far < 12.4) return 1;
    return far > 15 && far < 23 && Math.cos(12 * Math.atan2(dy, dx)) > 0.3 ? (far < 19 ? 3 : 2) : 0;
  });
  print.lay(ACCENT, sun, 192, 0);
  const rim = { has: (x, y) => y > ((x + 0.5 - 64) / 10) ** 2 - 2 };
  const clear = (col, row) => row * 8 + 48 <= 70 + ((col * 8 + 8.5) / 10) ** 2;
  print.lay(LEAF, hill(192, 66, 16, 2, (col, row) => col < 14 && clear(col, row) && (col * 3 + row * 5) % 7 < 2), 32, 46);
  print.lay(LEAF, hill(128, 48, 10, 0, (col, row) => (col + row * 3) % 4 === 0), -40, 72, rim);
  print.lay(LEAF, hill(128, 48, 10), 168, 72, rim);
  [[80, 32, 2], [96, 28, 3], [112, 24, 2]].forEach(([x, high, coat]) => print.lay(ACCENT, walker(high, coat), x, 48 - high));
  for (const [x, y] of [[152, 34], [160, 32], [168, 32], [176, 34], [184, 40]]) print.stamp(ACCENT, ["11", "31"], x + 2, y);
  return print;
}

/* ---- Story 2 and ending 1: Baron Baize, 64 by 80. Skin and hedge change with every 16 lines ---- */

const lit = (top) => (_, y) => (y === top ? 3 : 2);

/** A low flat hat, and two eyebrows clipped like hedges in its shade. */
function hatAndBrows() {
  const pic = new Pic(64, 16);
  edged(pic, rect(15, 0, 34, 7), lit(1));
  edged(pic, rect(2, 6, 60, 5), lit(7));
  pic.fill(rect(12, 11, 40, 5), 1);
  for (const x of [15, 35]) pic.fill(rect(x, 11, 14, 4), lit(11)).stamp(x + 2, 12, ["3.3", ".3."]).stamp(x + 9, 12, ["3.3", ".3."]);
  return pic;
}

/** open: his eyes at the sight of nine thousand daisies. */
function eyes(open) {
  const pic = new Pic(64, 16);
  for (const x of [9, 54]) edged(pic, disc(x + 0.5, 6.5, 4.5, 5.5), 2);
  pic.fill(rect(12, 0, 40, 16), (x) => (x < 16 || x > 47 ? 1 : 2));
  for (const x of [22, 41]) {
    if (open) pic.fill(either(rect(x - 2, 2, 5, 9), rect(x - 3, 4, 7, 5)), 1).fill(rect(x, 3, 2, 2), 2);
    else pic.fill(rect(x - 5, 2, 11, 2), 1).fill(rect(x - 1, 4, 4, 4), 1);
  }
  return pic.line(31, 3, 35, 10, 1).line(32, 3, 36, 10, 1).fill(rect(30, 11, 7, 1), 1);
}

const HEDGE_DAISY = grid(`
  ..._...
  ._._._.
  ..___..
  ___3___
  ..___..
  ._._._.
  ..._...
`);

/** Level, with straight ends, and its twigs in order. */
function moustache() {
  const pic = new Pic(64, 16);
  edged(pic, rect(1, 0, 62, 14), (_, y) => (y < 3 ? 3 : 2));
  for (const x of [5, 16, 41, 52]) pic.stamp(x, 4, TWIG);
  return pic.fill(rect(14, 14, 36, 2), 1);
}

function chin(open) {
  const pic = new Pic(64, 16);
  edged(pic, rect(22, 6, 20, 14), 2);
  const jaw = poly([[12, -2], [52, -2], [52, 7], [48, 11], [16, 11], [12, 7]]);
  edged(pic, jaw, 2);
  if (open) pic.fill(disc(32, 1, 8, 5), 1);
  else pic.fill(rect(27, 3, 10, 1), 1);
  return pic.fill(rect(29, 7, 6, 1), 1);
}

/** A long green coat, buttoned up to a stand-up collar. */
function coat() {
  const pic = new Pic(64, 16);
  edged(pic, poly([[6, 3], [58, 3], [62, 7], [62, 18], [2, 18], [2, 7]]), lit(4));
  pic.fill(rect(28, 0, 8, 16), 1);
  for (const x of [16, 35]) edged(pic, rect(x, 0, 13, 7), 3);
  pic.fill(rect(29, 7, 6, 9), 2).fill(rect(31, 9, 2, 2), 3).fill(rect(31, 13, 2, 2), 3);
  for (const x of [12, 51]) pic.fill(rect(x, 8, 1, 8), 1);
  return pic;
}

function baron(print, x, open) {
  const hedge = moustache();
  if (open) hedge.stamp(28, 4, HEDGE_DAISY);
  print.lay(LEAF, hatAndBrows(), x, 0).lay(EARTH, eyes(open), x, 16).lay(LEAF, hedge, x, 32);
  return print.lay(EARTH, chin(open), x, 48).lay(LEAF, coat(), x, 64);
}

/** The outline of a hill that is no longer there. */
function gone(print, left, top) {
  const pic = new Pic(80, 48);
  let run = 0;
  let last = null;
  for (let x = 0; x < 80; x += 0.25) {
    const y = ((x - 39.5) / 6) ** 2 * 0.98;
    if (last) run += Math.hypot(x - last[0], y - last[1]);
    last = [x, y];
    if (y < 48 && run % 8 < 5) pic.set(Math.floor(x), Math.floor(y), 1).set(Math.floor(x), Math.floor(y) + 1, 1);
  }
  return print.lay(SKY, pic, left, top);
}

function flatLand() {
  const print = new Print("story 2");
  gone(print, 8, 16);
  gone(print, 168, 16);
  const cloud = CUT_CLOUD.map((row) => row.padEnd(32, "."));
  print.stamp(SKY, cloud, 40, 2).stamp(SKY, cloud, 184, 2);
  const stump = new Pic(16, 16).stamp(0, 0, STUMP);
  for (const x of [0, 32, 64, 176, 208, 240]) print.lay(EARTH, stump, x, 64);
  baron(print, 96, false);
  const lawn = baize();
  const pair = new Pic(32, 16).fill(rect(0, 0, 32, 16), (x, y) => (y < 13 ? lawn.get(x, y) : lawn.get(x, 5)));
  const low = new Pic(32, 16).fill(rect(0, 0, 32, 16), (x, y) => lawn.get(x, y < 13 ? 5 : y));
  return print.row(LEAF, pair, 80).row(LEAF, low, 96);
}

/* ---- Story 3: a bag, a popper, and a target nobody has hit ---- */

function bag() {
  const pic = new Pic(48, 64);
  pic.fill({ ...rect(4, 0, 40, 30), has: (x, y) => Math.abs(Math.hypot((x - 23.5) / 17, (y - 26) / 24) - 1) < 0.07 && y < 26 }, 1);
  const body = poly([[5, 26], [43, 26], [47, 58], [42, 63], [6, 63], [1, 58]]);
  edged(pic, body, (x, y) => ((x + y) % 8 === 0 && y > 44 ? 3 : 2));
  const flap = poly([[3, 23], [45, 23], [44, 42], [24, 50], [4, 42]]);
  edged(pic, flap, (x, y) => (y === 24 ? 3 : 2));
  pic.fill(flap, (x, y) => (!flap.has(x, y + 4) && flap.has(x, y + 3) && x % 3 !== 0 ? 3 : null));
  edged(pic, rect(20, 42, 9, 13), 3);
  return pic.fill(rect(23, 45, 3, 6), 1).stamp(9, 29, ["..3..", ".333.", "33133", ".333.", "..3.."]).stamp(34, 29, ["..3..", ".333.", "33133", ".333.", "..3.."]);
}

function popper() {
  const pic = new Pic(96, 48);
  const bell = { ...rect(56, 0, 34, 48), has: (x, y) => x >= 56 && x < 88 && Math.abs(y - 17.5) < 8 + ((x - 56) / 32) ** 2 * 10 };
  edged(pic, poly([[30, 22], [44, 22], [38, 46], [24, 46]]), (x, y) => (y % 4 === 1 ? 1 : 2));
  edged(pic, rect(4, 15, 18, 6), 2);
  edged(pic, either(disc(6, 18, 6, 8)), (x, y) => (x + y < 20 ? 3 : 2));
  const shine = (x, y) => (y === 11 || y === 12 ? 0 : y > 21 ? 2 : 3);
  edged(pic, rect(16, 9, 46, 18), shine);
  edged(pic, bell, (x, y) => (y < 14 && y > 11 - (x - 56) / 5 && y < 13 - (x - 56) / 6 ? 0 : y > 21 + (x - 56) / 6 ? 2 : 3));
  for (const x of [17, 25, 49]) edged(pic, rect(x, 7, 5, 22), (px) => (px === x + 1 ? 3 : 2));
  edged(pic, disc(89, 18, 4.5, 18), 2).fill(disc(89.5, 18, 2, 14), 1);
  pic.fill(rect(44, 29, 2, 6), 1).fill(rect(43, 34, 2, 2), 1);
  return pic.fill({ ...rect(40, 26, 16, 16), has: (x, y) => y > 28 && x > 40 && Math.abs(Math.hypot(x - 43.5, y - 30.5) - 8.5) < 0.9 }, 1);
}

function target() {
  const pic = new Pic(48, 64);
  edged(pic, rect(21, 40, 6, 24), 2);
  return pic.fill(disc(24, 24, 23.4), (x, y) => {
    const far = Math.hypot(x - 23.5, y - 23.5);
    if (far > 21.8) return 1;
    if (far < 4) return 2;
    return Math.floor((far - 4) / 6) % 2 ? 2 : 3;
  });
}

function oneBag() {
  const print = new Print("story 3");
  print.lay(EARTH, bag(), 16, 16).lay(ACCENT, popper(), 80, 32).lay(ACCENT, target(), 192, 16);
  const seed = ["11", "31"];
  for (const [x, y] of [[178, 2], [162, 10], [178, 18], [186, 10], [194, 2], [210, 2], [226, 10], [242, 2], [242, 18], [250, 10], [186, 34], [242, 42]]) print.stamp(ACCENT, seed, x, y);
  for (const x of [80, 96, 128, 144, 160, 176]) print.stamp(LEAF, SPROUT, x, 83);
  for (const x of [0, 224, 240]) print.stamp(LEAF, SPROUT, x, 83);
  return print.row(EARTH, part(ground(), 0, 0, 32, 16), 96);
}

/* ---- Ending 1: nine thousand daisies ---- */

function meadow() {
  const pic = new Pic(32, 16);
  for (const [x, y] of [[2, 0], [18, 9]]) pic.line(x + 3, y + 6, x + 4, y + 15, 1).line(x + 4, y + 13, x + 7, y + 10, 1).stamp(x, y, DAISY);
  for (const [x, y] of [[11, 4], [26, 1], [8, 11], [29, 11]]) pic.line(x + 2, y + 4, x + 2, 15, 1).stamp(x, y, DAISY_SMALL);
  return pic;
}

const FULL_DAISY = grid(`
  ...__...
  .__..__.
  .______.
  ___11___
  ___11___
  .______.
  .__..__.
  ...__...
`);
const HALF_DAISY = grid(`
  .._..
  .___.
  __1__
  .___.
  .._..
`);

function daisies() {
  const print = new Print("ending 1");
  print.row(ACCENT, meadow(), 64, 0, 96).row(ACCENT, meadow(), 64, 160);
  const lawn = baize();
  const strewn = new Pic(32, 32).fill(rect(0, 0, 32, 32), (x, y) => (y < 13 ? lawn.get(x, y) : y > 28 ? lawn.get(x, y - 16) : lawn.get(x, 5)));
  for (const [x, y] of [[1, 4], [11, 3], [20, 5], [27, 9], [8, 10], [16, 12]]) strewn.stamp(x, y, HALF_DAISY);
  for (const [x, y] of [[0, 14], [22, 15], [11, 20], [1, 23], [21, 24]]) strewn.stamp(x, y, FULL_DAISY);
  print.row(LEAF, strewn, 80);
  const sun = disc(24, 24, 20);
  print.lay(SKY, new Pic(48, 48).fill(sun, (x, y) => (Math.hypot(x - 23.5, y - 23.5) > 18.6 ? 1 : y > 26 && (y - 27) % 5 < 2 ? 3 : 2)), 24, 12);
  print.stamp(SKY, TURNED, 176, 24).stamp(SKY, TURNED, 216, 8).stamp(SKY, SWALLOW, 224, 40);
  return baron(print, 96, true);
}

/* ---- Ending 2: one small square, and the rest ---- */

const SMALL_BARON = grid(`
  ....11111111....
  ....13332221....
  .11111111111111.
  .13322222222221.
  .11111111111111.
  ...112211221....
  ...11_1__1_1....
  ...11_1__1___1..
  ...11______11...
  .13333333333331.
  .12323222232321.
  .12232222223221.
  .1111______1111.
  ....1______1....
  .....111111.....
  ...1331221331...
  ..122213312221..
  .12222211222221.
  .12122211222121.
  .12122211222121.
  .12122211222121.
  .12122211222121.
  .1_1222112221_1.
  .1_1222112221_1.
  ..112222222211..
  ...1111111111...
  ....12211221....
  ....12211221....
  ....12211221....
  ....12211221....
  ...111111111....
  ...1111111111...
`);

const LONE_DAISY = grid(`
  ................
  ................
  ................
  ................
  .....1..1.......
  ....1_11_1......
  .....1331.......
  ....1_11_1......
  .....1..1.......
  ......1.........
  ......1..11.....
  ......1.131.....
  ..11..1131......
  ..1311111.......
  ...1131.........
  ......1.........
`);

const TALL = grid(`
  ................
  ..22.22.........
  .2222222........
  .2233322....33..
  .2231322...3223.
  .2233322...3113.
  .2222222...3223.
  ..22122.....33..
  ....1.......1...
  ....1...1...1...
  .11.1..131..1...
  .131111331.111..
  ..13331131.1331.
  ...1111.1111331.
  ....1....1.111..
  ....1....1.1....
`);

/** Ears of wild grass and bells, to stand between the round flowers. */
const EARS = grid(`
  ................
  ...3........3...
  ..323......323..
  ..323..11..323..
  ..323.1221.323..
  ...1..1221..1...
  ...1.122221.1...
  .3.1.122221.1.3.
  323111113111..1.
  .1.1....1..1..1.
  .1.1.11.1..1.11.
  .11113311.11111.
  ..11.1331.1331..
  ...1..1111331...
  ...1....1111....
  ...1....1.......
`);

function wild() {
  const print = new Print("ending 2");
  print.stamp(SKY, CLOUD.map((row) => row.padEnd(38, ".")), 104, 2).lines(SKY, 2, [[6, 60, 96], [6, 152, 196], [14, 40, 88], [14, 160, 184]]);
  print.stamp(SKY, SWALLOW, 60, 20).stamp(SKY, TURNED, 172, 20);
  const back = part(hill(112, 80, 7, 0, (col, row) => (col + row * 2) % 4 === 0), 0, 0, 112, 32);
  print.lay(LEAF, back, -32, 32).lay(LEAF, back, 176, 32);
  const field = new Pic(32, 32).fill(rect(0, 0, 32, 32), (x, y) => (y < 2 + [2, 1, 0, 0, 0, 0, 1, 2][x % 8] ? 0 : 3));
  field.stamp(0, 0, TALL).stamp(16, 0, EARS).stamp(16, 16, TALL).stamp(0, 16, EARS);
  print.row(ACCENT, field, 64, 0, 96).row(ACCENT, field, 64, 160);
  const lawn = new Pic(64, 16).fill(rect(0, 0, 64, 16), (x, y) => (x === 0 || x === 63 || y === 15 ? 1 : y === 0 ? 3 : y === 1 ? 1 : (x >> 3) % 2 ? 3 : 2));
  print.lay(LEAF, lawn, 96, 80).stamp(LEAF, SMALL_BARON, 112, 48).stamp(LEAF, LONE_DAISY, 144, 64);
  const deep = new Pic(32, 16);
  for (const [x, flip] of [[0, false], [16, true]]) deep.fill(rect(x, 0, 16, 16), (px, y) => leafPlant(0, flip).get(px - x, y));
  return print.row(LEAF, deep, 96);
}

/* ---- Eight cards, 2 KB each ---- */

/** stand: where Tansy may stand, the middle of her feet on the screen. */
export const CARDS = [
  { name: "intro_1", stage: "terraces", draw: family, texts: ["EVERY SPRING TANSY CARRIES", "SEED FROM HILL TO HILL.", "IT IS A FAMILY JOB."], stand: { pose: "run_1", x: 140, feet: 80 } },
  { name: "intro_2", stage: "lawn", draw: flatLand, texts: ["THIS SPRING THE HILLS ARE", "GONE. BARON BAIZE HAS MOWN", "THEM. HE LIKES THINGS FLAT."] },
  { name: "intro_3", stage: "terraces", draw: oneBag, texts: ["TANSY HAS ONE BAG LEFT,", "A BRASS POPPER, AND VERY", "POOR AIM. IT WILL DO."] },
  { name: "card_1", stage: "terraces", draw: morning, texts: ["STAGE 1", "THE TERRACES"], stand: { pose: "cheer_1", x: MIDDLE, feet: FIRST_ROW * 8 + HILL } },
  { name: "card_2", stage: "washday", draw: washday, texts: ["STAGE 2", "WASHDAY RIDGE"], stand: { pose: "cheer_1", x: MIDDLE, feet: FIRST_ROW * 8 + 80 } },
  { name: "card_3", stage: "lawn", draw: evening, texts: ["STAGE 3", "THE GREAT LAWN"], stand: { pose: "cheer_1", x: MIDDLE, feet: FIRST_ROW * 8 + 88 } },
  { name: "ending_1", stage: "lawn", draw: daisies, texts: ["BAIZE: THERE IS A DAISY", "ON MY LAWN. THERE ARE", "NINE THOUSAND DAISIES."] },
  { name: "ending_2", stage: "terraces", draw: wild, texts: ["HE KEPT ONE SMALL SQUARE.", "THE REST RAN WILD.", "THE END"], stand: { pose: "run_1", x: 232, feet: FIRST_ROW * 8 + 32 } },
];
export const TEXT_ROW = 21;
export const TEXT_STEP = 2;

function drawCard(bank, { pic, colour, squares }) {
  const screen = new Screen();
  for (let col = 0; col < 64; col++) {
    for (const [row, trim] of [[0, STRIP.trimTop], [1, STRIP.trimLow], [28, STRIP.trimTop], [29, STRIP.trimLow]]) {
      screen.put(col, row, trim[col & 1]);
      screen.colour(col, row, ACCENT);
    }
    for (let row = 0; row < pic.h / 8; row++) {
      const tile = pic.tile(col % 32, row);
      screen.put(col, FIRST_ROW + row, isBlank(tile) ? 0 : bank.add("picture", [tile]));
      screen.colour(col, FIRST_ROW + row, colour ? colour(row, col % 32) : (squares[(row >> 1) * 16 + ((col % 32) >> 1)] ?? 0));
    }
  }
  return screen;
}

const drawn = CARDS.map((card) => {
  const bank = new Bank(`bg-b-cards, ${card.name}`, 0, 1, { cloth: [0x00, 1], picture: [0x01, 127] });
  bank.add("cloth", [new Pic(8, 8).tile(0, 0)]);
  const print = card.draw();
  const shown = drawCard(bank, print);
  const screen = drawCard(bank, print);
  card.texts.forEach((words, i) => writeText(shown, (32 - words.length) >> 1, TEXT_ROW + i * TEXT_STEP, words));
  return { ...card, bank, screen, shown };
});

export const banks = drawn.map(({ bank }) => bank);
export const screens = Object.fromEntries(drawn.map(({ name, screen }) => [name, screen]));
export const pictures = drawn.map(({ name, stage, bank, shown, stand }) => ({
  name: `still-${name.replace("_", "-")}`,
  stage,
  screen: shown,
  actors: stand ? [{ name: "tansy", ...stand }] : [],
  bands: [{ line: 0, scroll: 0, chr0: bank, chr1: STRIP_BANK, frame: 0 }],
}));

export const sheets = { "bg-b-cards": banks.flatMap((bank) => bank.sheet()) };

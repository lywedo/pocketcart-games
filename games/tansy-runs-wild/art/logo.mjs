// Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
// The title: the logo printed on cloth, and under it a valley of three layers whose flowers open one after another.

import { Bank, Pic, STRIP, STRIP_BANK, Screen, TRIM, disc, either, grid, grown, isBlank, moved, poly, rect, tileKey, writeText } from "./bg-lib.mjs";
import { farTerraces, sails } from "./scene-terraces.mjs";

const SKY = 0;
const LEAF = 1;
const EARTH = 2;
const ACCENT = 3;
const FRAMES = [0, 1, 2, 3];
const NOD = [0, 1, 1, 0];

/* ---- Letters: fat rounded strokes on a field of 30 by 36 ---- */

const STROKES = {
  T: [[[4, 5], [26, 5]], [[15, 5], [15, 31]]],
  A: [[[5, 31], [15, 5], [25, 31]], [[10, 23], [20, 23]]],
  N: [[[6, 31], [6, 5], [24, 31], [24, 5]]],
  S: [[[24, 9], [20, 5], [11, 5], [6, 9], [7, 14], [15, 18], [23, 22], [24, 27], [19, 31], [10, 31], [5, 27]]],
  Y: [[[5, 5], [15, 18], [25, 5]], [[15, 18], [15, 31]]],
  R: [[[6, 31], [6, 5], [17, 5], [23, 8], [23, 14], [17, 18], [6, 18]], [[14, 18], [24, 31]]],
  U: [[[6, 5], [6, 24], [10, 30], [15, 31], [20, 30], [24, 24], [24, 5]]],
  W: [[[3, 5], [9, 31], [15, 11], [21, 31], [27, 5]]],
  I: [[[8, 5], [8, 31]]],
  L: [[[6, 5], [6, 31], [23, 31]]],
  D: [[[6, 5], [6, 31], [14, 31], [22, 26], [24, 18], [22, 10], [14, 5], [6, 5]]],
};

function toLine(x, y, [ax, ay], [bx, by]) {
  const long = (bx - ax) ** 2 + (by - ay) ** 2;
  const at = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / long));
  return Math.hypot(x - ax - at * (bx - ax), y - ay - at * (by - ay));
}

/** One letter as a shape. The size is 1 for 36 pixels; fat is half the width of the stroke. */
export function letter(char, x0, y0, size, fat) {
  const lines = STROKES[char].flatMap((points) => points.slice(1).map((to, i) => [points[i], to].map(([x, y]) => [x * size, y * size])));
  const field = rect(Math.floor(x0 - fat), Math.floor(y0 - fat), Math.ceil(32 * size + fat * 2), Math.ceil(36 * size + fat * 2));
  return { ...field, has: (x, y) => lines.some(([from, to]) => toLine(x + 0.5 - x0, y + 0.5 - y0, from, to) <= fat) };
}

export const TANSY = [["T", 0], ["A", 32], ["N", 66], ["S", 100], ["Y", 132]];
export const RUNS_WILD = [["R", 0], ["U", 28], ["N", 57], ["S", 85], ["W", 126], ["I", 155], ["L", 170], ["D", 196]];

/** The word on a dark print of itself that landed a few pixels off, with a thin gap of cloth between them. */
export function printWord(pic, shapes, drop) {
  const word = either(...shapes);
  pic.fill(moved(word, drop, drop), 1).fill(grown(word), 0).fill(word, 2);
  pic.fill(word, (x, y) => (word.has(x, y - 1) ? null : 3));
  pic.fill(word, (x, y) => (word.has(x - 1, y) || !word.has(x, y - 1) ? null : 3));
  const deep = (x, y) => word.has(x - 3, y) && word.has(x + 3, y) && word.has(x, y - 2) && word.has(x, y + 2);
  pic.fill(word, (x, y) => (deep(x, y) && x % 8 === y % 8 && (x % 8 === 3 || x % 8 === 4) ? 3 : null));
  return pic.fill(word, (x, y) => (word.has(x + 1, y) && word.has(x, y + 1) ? null : 1));
}

const BUTTON = grid(`
  ..1111..
  .133331.
  13323331
  13332331
  13233331
  13333321
  .133331.
  ..1111..
`);
const LEAFLET = grid(`
  ......33.
  ...33331.
  ..333231.
  .3332331.
  .332331..
  133331...
  1311.....
  .1.......
`);

/* ---- The four characters on a seal ---- */

export const HANZI = [
  grid(`
    ...#....#######.
    #..#..#......#..
    .#.#.#......#...
    .#.#.#.....#....
    ...#.......#....
    ######.....#....
    ...#...#########
    ..##.......#....
    ..###......#....
    .#.#.#.....#....
    .#.#.#.....#....
    #..#.......#....
    ...#.......#....
    ...#.......#....
    ...#.....###....
  `),
  grid(`
    #####..#.....#..
    ....#...#...#...
    ....#.#########.
    #####.#...#...#.
    #.....#########.
    #.....#...#...#.
    #####.#########.
    ....#.....#.....
    ....#.....#.....
    ....#.##########
    ....#.....#.....
    ....#.....#.....
    #...#.....#.....
    .###......#.....
    ..........#.....
  `),
  grid(`
    ....#.....#.....
    ....#.....#.....
    ################
    ....#.....#.....
    ....#..#..#.....
    ...#...#........
    ...#...#....##..
    ..##...#...#....
    ..##...#.##.....
    .#.#...##.......
    #..#...#........
    ...#...#......#.
    ...#...#......#.
    ...#...#......#.
    ...#....######..
  `),
  grid(`
    .##############.
    ....#.....#.....
    ....#.....#.....
    ....#.....#.....
    ....#.....#.....
    ....#.....#.....
    ################
    ....#.....#.....
    ....#.....#.....
    ....#.....#.....
    ...#......#.....
    ...#......#.....
    ..#.......#.....
    ..#.......#.....
    .#........#.....
  `),
];

function seal(pic, x, y) {
  pic.fill(rect(x, y, 40, 40), 1).fill(rect(x, y, 39, 39), 2);
  HANZI.forEach((rows, i) => pic.stamp(x + 3 + (i & 1) * 18, y + 3 + (i >> 1) * 18, rows, { map: { "#": 0 } }));
  return pic;
}

/* ---- The logo: lines 0 to 95 ---- */

const LOGO_ROWS = 12;

function logo() {
  const pic = new Pic(256, LOGO_ROWS * 8);
  for (let x = 0; x < 256; x += 16) pic.stamp(x, 0, TRIM);
  printWord(pic, TANSY.map(([char, x]) => letter(char, 13 + x, 22, 1.08, 5.4)), 3);
  for (const [x, y] of [[8, 20], [2, 29], [178, 22], [185, 31]]) pic.stamp(x, y, BUTTON);
  seal(pic, 200, 24);
  printWord(pic, RUNS_WILD.map(([char, x]) => letter(char, 19 + x, 68, 0.72, 3.7)), 2);
  for (const [x, y, flip] of [[39, 64, false], [67, 63, true], [134, 65, false], [183, 64, true]]) pic.stamp(x, y, LEAFLET, { flip });
  return pic;
}

const logoColour = (row) => (row < 8 ? ACCENT : LEAF);

/* ---- The valley, 128 pixels wide, over and over ---- */

const WIDE = 128;
const round = (x) => Math.sin((Math.PI * 2 * x) / WIDE);

function farHills() {
  const pic = new Pic(WIDE, 24);
  for (const [y, from, to] of [[1, 6, 90], [4, 20, 118], [7, 2, 60]]) pic.fill(rect(from, y, to - from, 1), 2);
  pic.stamp(96, 1, ["1.....1", ".1...1.", "..111.."]).stamp(110, 5, ["1...1", ".1.1.", "..1.."]);
  const ridge = (x) => Math.round(12 + 2.5 * round(x + 20) + 1.5 * round(x * 3));
  const near = (x) => Math.round(18 + 2 * round(x * 2 + 70));
  return pic.fill(rect(0, 8, WIDE, 15), (x, y) => {
    if (y === ridge(x) || y === near(x)) return 1;
    if (y > near(x)) return [3, 2, 2][(y - near(x)) % 3];
    if (y === near(x) - 1 || y < ridge(x)) return 0;
    return (y - ridge(x)) % 3 === 0 ? 2 : 3;
  });
}

function hut() {
  const pic = new Pic(32, 32).fill(rect(3, 14, 26, 17), 3);
  for (const x of [3, 7, 12, 24, 28]) pic.fill(rect(x, 14, 1, 17), 1);
  pic.fill(either(disc(19, 23, 3.6, 4), rect(15, 23, 7, 8)), 1);
  const roof = poly([[7, 1], [25, 1], [32, 16], [0, 16]]);
  return pic.fill(roof, (x, y) => (y === 1 ? 3 : y % 5 === 0 || x % 4 === 0 ? 1 : x % 4 === 1 && y % 5 < 4 ? 3 : 2));
}

function pump(frame) {
  const pic = new Pic(32, 32);
  for (let y = 14; y < 31; y++) {
    const wide = 2 + (y - 14) * 0.32;
    if (y % 5 === 0) pic.fill(rect(Math.round(15.5 - wide), y, Math.round(wide * 2), 1), 2);
    pic.set(Math.round(15.5 - wide), y, 1).set(Math.round(15.5 + wide), y, 1);
  }
  const wheel = sails(frame);
  return pic.fill(rect(4, 0, 24, 24), (x, y) => wheel.get(Math.floor((x - 4) * 1.34), Math.floor(y * 1.34)) || null);
}

function middle(frame) {
  const pic = new Pic(WIDE, 32);
  const [fields, wheel, house] = [farTerraces(), pump(frame), hut()];
  pic.fill(rect(0, 0, 32, 31), (x, y) => wheel.get(x, y));
  pic.fill(rect(32, 0, 48, 31), (x, y) => fields.get(x - 32, y));
  pic.fill(rect(80, 0, 32, 31), (x, y) => house.get(x - 80, y));
  const tree = either(disc(120, 11, 7.5, 9), disc(116.5, 16, 4.5), disc(123.5, 16, 4.5));
  pic.fill(rect(119, 20, 3, 11), 1).fill(tree, 2);
  return pic.fill(tree, (x, y) => (!tree.has(x, y - 1) ? 3 : !tree.has(x, y + 1) || !tree.has(x + 1, y + 1) ? 1 : (x * 2 + y * 3) % 7 === 0 ? 3 : null));
}

const middleColour = (col) => (col < 4 ? ACCENT : col < 10 ? LEAF : col < 14 ? EARTH : LEAF);

const OPENING = {
  daisy: [
    ["..1..", ".121.", "12221", "12221", ".111."],
    ["..2.2..", ".22222.", "2223222", "1222221", ".12221.", "..111.."],
    ["...222...", ".2222222.", ".2233322.", "222333222", "222333222", ".2233322.", ".2222222.", "...222..."],
    ["...2.2...", ".22222222", "22233322.", ".22333222", "22233322.", ".22333222", "2222222.", "..2.2...."],
  ],
  tulip: [
    ["..2..", ".222.", ".232.", ".222.", ".111."],
    [".2.2.2.", ".22222.", ".23232.", ".22222.", "..111.."],
    ["2..2..2", "22.2.22", "2223222", "2232322", "2222222", ".22222.", "..111.."],
    ["2..3..2", "22.3.22", "2233322", "2232322", "2222222", ".22222.", "..111.."],
  ],
};

/** Shut, half open, open, nodding. */
function flower(pic, kind, x, high, step, nod) {
  const art = OPENING[kind][step];
  const [wide, tall] = [art[0].length, art.length];
  pic.line(x, 17, x + nod, 16 - high, 1).set(x - 1, 13, 1).set(x - 2, 12, 1).set(x + 1, 11, 1).set(x + 2, 10, 1);
  return pic.stamp(x + nod - (wide >> 1), 16 - high - (tall >> 1), art);
}

const FLOWERS = [
  ["daisy", 5, 11, 0], ["tulip", 12, 8, 1], ["tulip", 37, 11, 1], ["daisy", 43, 7, 2], ["tulip", 66, 8, 3],
  ["daisy", 73, 11, 2], ["daisy", 101, 11, 3], ["tulip", 108, 8, 0],
];
const GRASS = [5, 9, 13, 8, 11, 6, 10, 4];

function front(frame) {
  const pic = new Pic(WIDE, 24);
  FLOWERS.forEach(([kind, x, high, wait]) => flower(pic, kind, x, high, (frame + wait) % 4, NOD[(frame + wait) % 4]));
  for (const x0 of [16, 48, 80, 112]) {
    GRASS.forEach((high, i) => {
      const lean = NOD[(frame + (i >> 2)) % 4] + (i % 3) - 1;
      for (let k = 0; k < high; k++) pic.set(x0 + i * 2 + Math.round((k / high) ** 2 * lean), 15 - k, k < 3 ? 1 : i % 3 === 1 ? 3 : 2);
    });
  }
  return pic.fill(rect(0, 16, WIDE, 8), (x, y) => {
    if (y === 16) return 3;
    if (y === 17) return 1;
    if (Math.hypot(((x + 4) % 8) - 3.5, y - 21) < 2.2) return y === 20 ? 3 : 2;
    return y > 21 ? 2 : 1;
  });
}

const frontColour = (col) => ((col >> 1) % 2 ? LEAF : ACCENT);

/* ---- Tiles ---- */

const still = new Bank("bg-a-title, still", 0, 1, { cloth: [0x00, 1], seams: [0x01, 2], hills: [0x03, 36], logo: [0x27, 89] });
const letters = new Bank("bg-a-title, logo", 0x80, 1, { logo: [0x80, 128] });
const valley = new Bank("bg-a-title, valley", 0x80, 4, { valley: [0x80, 128] });
export const banks = [still, letters, valley];

still.add("cloth", [new Pic(8, 8).tile(0, 0)]);
const SEAM = still.add("seams", [new Pic(8, 8).stamp(0, 0, ["........", ".11111.."]).tile(0, 0)]);
const FOOT = still.add("seams", [new Pic(8, 8).stamp(0, 0, ["22222222", "11111111", "1.1.1.1.", "........"]).tile(0, 0)]);
const bankOfLogo = (tile) => (letters.byKey.has(tileKey(tile)) || letters.used < 128 ? letters : still);

/** First line and speed of each band under the logo. The speed is in 256ths of a pixel for each frame. */
export const BANDS = {
  far: { line: 100, speed: 24 },
  middle: { line: 128, speed: 64 },
  front: { line: 160, speed: 160 },
  text: { line: 188, speed: 0 },
};
const [SEAM_ROW, FAR_ROW, MIDDLE_ROW, FRONT_ROW, FOOT_ROW, TRIM_ROW] = [12, 13, 16, 20, 23, 29];

/** Row and words, as story.c prints them; the last line only with PocketCart Link. */
export const TEXTS = [[24, "PRESS START"], [26, "B SHOOT  A JUMP"], [27, "DOWN+B IN AIR GROWS A SPRING"], [28, "BUZZ AND GLOW ON POCKETCART"]];

const print = logo();
const hills = farHills();
const mid = FRAMES.map(middle);
const near = FRAMES.map(front);

function drawTitle() {
  const screen = new Screen();
  const place = (bank, group, col, row, seq) => screen.put(col, row, seq.every(isBlank) ? 0 : bank.add(group, seq));
  for (let col = 0; col < 64; col++) {
    const at = col % (WIDE / 8);
    for (let row = 0; row < LOGO_ROWS; row++) {
      const tile = print.tile(col % 32, row);
      place(bankOfLogo(tile), "logo", col, row, [tile]);
      screen.colour(col, row, logoColour(row));
    }
    screen.put(col, SEAM_ROW, SEAM);
    screen.colour(col, SEAM_ROW, SKY);
    for (let row = 0; row < 3; row++) place(still, "hills", col, FAR_ROW + row, [hills.tile(at, row)]);
    screen.colour(col, FAR_ROW + 1, LEAF);
    for (let row = 0; row < 4; row++) {
      place(valley, "valley", col, MIDDLE_ROW + row, mid.map((pic) => pic.tile(at, row)));
      screen.colour(col, MIDDLE_ROW + row, middleColour(at));
    }
    for (let row = 0; row < 3; row++) {
      place(valley, "valley", col, FRONT_ROW + row, near.map((pic) => pic.tile(at, row)));
      screen.colour(col, FRONT_ROW + row, row < 2 ? frontColour(at) : EARTH);
    }
    screen.put(col, FOOT_ROW, FOOT);
    screen.put(col, TRIM_ROW, STRIP.trimTop[col & 1]);
    screen.colour(col, TRIM_ROW, ACCENT);
  }
  return screen;
}

export const titleScreen = drawTitle();

const shown = drawTitle();
for (const [row, words] of TEXTS) writeText(shown, (32 - words.length) >> 1, row, words);

const picture = (name, frame, [far, middling, close]) => {
  const band = (line, chr1, scroll) => ({ line, scroll, chr0: still, chr1, frame });
  return {
    name,
    screen: shown,
    actors: [],
    bands: [
      { ...band(0, letters, 0), frame: 0 }, band(BANDS.far.line, valley, far), band(BANDS.middle.line, valley, middling),
      band(BANDS.front.line, valley, close), { ...band(BANDS.text.line, STRIP_BANK, 0), frame: 0 },
    ],
  };
};

export const pictures = [picture("still-title", 2, [0, 0, 0]), picture("still-title-later", 0, [20, 53, 134])];
export const sheets = { "bg-a-title": [...still.sheet(), ...letters.sheet(), ...valley.sheet()] };

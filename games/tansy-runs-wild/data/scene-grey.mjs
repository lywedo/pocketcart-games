#!/usr/bin/env node
// Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
// Plain stand-in pictures for the grey stage. Run it to write assets/chr/bg-g-*.png and art/tiles-grey.txt.

import { writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { writeIndexed } from "../tools/pngio.mjs";

const NOTICE = "Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.";
const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const TILE = 8;
const WIDE = 16;
const BANK = 128;
const GREYS = [[0, 0, 0], [85, 85, 85], [170, 170, 170], [255, 255, 255]];
const [SKY, LEAF, EARTH, ACCENT] = [0, 1, 2, 3];

class Sheet {
  constructor(first, frames) {
    Object.assign(this, { first, frames, tiles: [], known: new Map() });
  }

  add(draw) {
    const cells = Array.from({ length: this.frames }, (_, f) => Uint8Array.from({ length: 64 }, (__, i) => draw(i & 7, i >> 3, f)));
    const key = cells.map((c) => c.join("")).join("|");
    if (!this.known.has(key)) {
      if (this.tiles.length === BANK) throw new Error("a sheet of the grey stage is full");
      this.known.set(key, this.first + this.tiles.length);
      this.tiles.push(cells);
    }
    return this.known.get(key);
  }

  rows() {
    const rows = Array.from({ length: this.frames * (BANK / WIDE) * TILE }, () => new Uint8Array(WIDE * TILE));
    this.tiles.forEach((cells, n) => cells.forEach((cell, f) => cell.forEach((v, i) => {
      const at = f * BANK + n;
      rows[Math.floor(at / WIDE) * TILE + (i >> 3)][(at % WIDE) * TILE + (i & 7)] = v;
    })));
    return rows;
  }
}

const still = new Sheet(0x00, 1);
const play = new Sheet(0x80, 4);
const far = new Sheet(0x80, 2);
const cast = new Sheet(0x80, 2);
const common = new Sheet(0x00, 1);

const blank = still.add(() => 0);
const separator = still.add((x, y) => (y === 1 && x > 0 && x < 6 ? 1 : 0));
const border = still.add((x, y) => [3, 2, 1, 1, 2, 2, 1, (x & 3) === 1 ? 1 : 0][y]);

/* ---- Blocks ---- */

const speck = (x, y) => (x * 5 + y * 3) % 16;
const earth = (x, y) => (y === 15 ? 0 : speck(x, y) === 0 ? 3 : speck(x, y) < 3 ? 1 : 2);
const brick = (x, y) => (y % 8 === 7 || (x + (y >> 3) * 8) % 16 === 15 ? (y === 15 ? 0 : 1) : y % 8 === 0 ? 3 : 2);
const edge = (under) => (x, y) => (y === 0 ? 3 : y === 1 ? 1 : under(x, y));
const near = (x, y, cx, cy, far2) => (x - cx) ** 2 + (y - cy) ** 2 <= far2;
const ring = (x, y, cx, cy, out, into, v) => (near(x, y, cx, cy, out) && !near(x, y, cx, cy, into) ? v : 0);

const LEAF_STEPS = [
  (x, y) => (x < 7 && y < 4 ? (y === 0 ? 3 : y === 3 ? 1 : 2) : 0),
  (x, y, f) => (y === 0 ? 3 : y === 1 ? 1 : y < 7 - (x >> 2) + (f & 1) ? ((x + y) % 4 ? 2 : 3) : 0),
  (x, y, f) => (y < 2 ? (x % 5 === 4 ? 0 : 1) : y < 9 - (x >> 2) + (f & 1) * 2 ? ((x * 3 + y) % 5 ? 2 : 0) : 0),
];
const BUD_STEPS = [
  (x, y) => (y > 11 && Math.abs(x - 7.5) < 4 ? (y === 12 ? 3 : 1) : 0),
  (x, y, f) => (y < 8 || Math.abs(x - 7.5) > 5.5 + (f & 1) ? 0 : y === 8 ? 3 : y === 9 ? 1 : x % 4 === f ? 3 : 2),
  (x, y, f) => (y < 10 + (f & 1) || Math.abs(x - 7.5) > 7 ? 0 : (x + y) % 3 ? 1 : 0),
];
const mirror = (draw) => (x, y, f) => draw(15 - x, y, f);

const BLOCKS = {
  "leaf-l-opening": [LEAF, play, LEAF_STEPS[0]],
  "leaf-l": [LEAF, play, LEAF_STEPS[1]],
  "leaf-l-droop": [LEAF, play, LEAF_STEPS[2]],
  "leaf-r-opening": [LEAF, play, mirror(LEAF_STEPS[0])],
  "leaf-r": [LEAF, play, mirror(LEAF_STEPS[1])],
  "leaf-r-droop": [LEAF, play, mirror(LEAF_STEPS[2])],
  "bud-opening": [LEAF, play, BUD_STEPS[0]],
  bud: [LEAF, play, BUD_STEPS[1]],
  "bud-droop": [LEAF, play, BUD_STEPS[2]],
  "gourd-l": [LEAF, play, (x, y) => (y === 0 ? 3 : y < 5 ? 1 + (x & 1) : 0)],
  "gourd-r": [LEAF, play, (x, y) => (y === 0 ? 3 : y < 5 ? 1 + ((x + y) & 1) : 0)],
  o: [ACCENT, play, (x, y) => (y > 11 ? 1 : y > 6 && x % 5 === 2 ? 1 : 0)],
  O: [ACCENT, play, (x, y, f) => (y > 13 ? 1 : ring(x, y, 7.5 + (f & 1), 6, 30, 5, 2) || (near(x, y, 7.5 + (f & 1), 6, 5) ? 3 : y > 10 && x === 7 ? 1 : 0))],
  check: [LEAF, play, (x, y) => (x === 2 || x === 13 ? 1 : 0)],
  "check-on": [ACCENT, play, (x, y, f) => (x === 2 || x === 13 ? 1 : y > 2 && y < 8 && x > 2 && x < 13 ? ((x + f) % 4 < 2 ? 2 : 3) : 0)],

  "#": [EARTH, still, brick],
  G: [EARTH, still, edge(brick)],
  e: [EARTH, still, earth],
  g: [EARTH, still, edge(earth)],
  d: [EARTH, still, (x, y) => (y === 15 ? 0 : (x + y) % 8 === 0 ? 1 : 2)],
  t: [EARTH, still, (x, y) => (y === 0 ? 3 : y < 3 ? 2 : y === 3 ? 1 : y < 7 && x % 8 === 3 ? 1 : 0)],
  c: [ACCENT, still, (x, y) => (x === 0 || y === 0 || x === 15 || y === 15 ? 1 : x === y || x === 15 - y ? 3 : 2)],
  "^": [ACCENT, still, (x, y) => (Math.abs((x % 8) - 3.5) * 2 < y - 6 ? 1 : 0)],
  "~": [SKY, play, (x, y, f) => (y === 15 || y < 3 ? 0 : (x + y * 2 + f * 4) % 16 < 4 ? 3 : y === 3 ? 1 : 2)],

  b: [LEAF, still, (x, y) => (near(x, y, 7.5, 13, 50) ? ((x + y) % 5 ? 2 : 3) : 0)],
  a: [LEAF, play, (x, y, f) => (near(x, y, 7.5, 7.5, 58) ? ((x + y + (f & 1)) % 6 ? 2 : 1) : 0)],
  i: [EARTH, still, (x, y) => (x > 5 && x < 10 ? (x === 9 ? 1 : 2) : y > 13 && x > 3 && x < 12 ? 1 : 0)],
  s: [EARTH, still, (x, y) => (y > 11 ? (x === 7 || x === 8 ? 1 : 0) : y === 0 || y === 11 || x === 0 || x === 15 ? 1 : y > 5 && Math.abs(x - 7.5) < 9.5 - y ? 1 : y > 1 && y < 6 && Math.abs(x - 7.5) < 1 ? 1 : 3)],
  S: [EARTH, still, (x, y) => (x % 8 === 7 ? 1 : (x + y * 3) % 11 === 0 ? 2 : 3)],
  r: [EARTH, still, (x, y) => (y % 5 === 4 ? 1 : (x + (y >> 2)) % 4 ? 2 : 3)],
  w: [ACCENT, still, (x, y) => (x < 2 || y < 2 || x > 13 || y > 13 ? 1 : 3)],
  h: [SKY, still, (x, y) => ring(x, y, 7.5, 7.5, 56, 30, 2) || ring(x, y, 7.5, 7.5, 12, 3, 1)],
  k: [LEAF, still, (x, y) => (y === 0 ? 3 : Math.abs(x - 7.5 - ((y >> 1) & 1) * 2) < 6 - y / 3 ? 1 : 2)],
  l: [ACCENT, still, (x, y) => (y === 0 ? 3 : y === 1 ? 1 : 0)],
  L: [ACCENT, still, (x, y) => (y === 4 ? 3 : y === 5 ? 1 : 0)],
  W: [ACCENT, play, (x, y, f) => (x < 2 || y < 2 || x > 13 || y > 13 ? 1 : near(x, y, 7.5, 9, 14) ? 1 + (f & 1) : 3)],
  F: [ACCENT, still, (x, y) => (x < 3 || x > 12 || y < 3 ? 1 : (x + y) % 4 ? 0 : 2)],
  y: [EARTH, play, (x, y, f) => (x % 4 === 1 && y > 3 + (x % 3) ? 2 : (x + (f & 1)) % 4 === 1 && y > 1 && y < 7 ? 3 : 0)],

  1: [EARTH, still, (x, y) => (y === 15 ? 0 : y < 2 || y === 14 || x % 8 === 7 ? 1 : 3)],
  2: [EARTH, still, (x, y) => (y === 0 || y === 15 ? 1 : (x + y) % 6 === 0 ? 3 : 2)],
  3: [ACCENT, play, (x, y, f) => (y < 15 && near(x, y, 7.5, 7.5, 58) ? ((x + f * 4) % 16 < 5 ? 1 : 2) : 0)],
};

function cutBlock([palette, sheet, draw]) {
  const tiles = [[0, 0], [8, 0], [0, 8], [8, 8]].map(([dx, dy]) => {
    const tile = (x, y, f) => draw(x + dx, y + dy, f);
    const empty = Array.from({ length: sheet.frames * 64 }, (_, i) => tile(i & 7, (i >> 3) & 7, i >> 6)).every((v) => v === 0);
    return empty ? blank : sheet.add(tile);
  });
  return { palette, tiles };
}

const looks = Object.entries(BLOCKS).map(([name, block]) => [name, cutBlock(block)]);

/* ---- The slow strips and the hem ---- */

const TAU = Math.PI * 2;
const hill = (x) => 8 + Math.round(5 * Math.sin((TAU * x) / 128) + 2 * Math.sin((TAU * 3 * x) / 128));
function farPixel(x, y, f) {
  if (y < 24) {
    const cloud = near(x, y * 2, 24, 18, 90) || near(x, y * 2, 38, 24, 140) || near(x, y * 2, 96, 26, 100);
    return cloud ? ((x + y + f) % 7 === 0 ? 2 : 3) : 0;
  }
  const at = y - 24;
  if (at === 23) return 0;
  return at === hill(x) ? 1 : at > hill(x) ? ((x + at) % 6 === 0 ? 3 : 2) : 0;
}
const hemPixel = (x, y, f) => (y > 9 ? (y === 10 ? 1 : 2) : y > 9 - ((x * 7) % 9) && (x + (y < 4 ? f & 1 : 0)) % 3 === 1 ? (x % 2 ? 1 : 3) : 0);

const COLS = 64;
const HALF = COLS / 2;

function baseScreen() {
  const names = new Uint8Array(30 * COLS);
  const attrs = new Uint8Array(15 * HALF);
  for (let col = 0; col < COLS; col++) {
    names[3 * COLS + col] = separator;
    names[10 * COLS + col] = border;
    for (let row = 0; row < 6; row++) {
      names[(4 + row) * COLS + col] = far.add((x, y, f) => farPixel(((col & 15) * TILE) + x, row * TILE + y, f));
    }
    for (let row = 0; row < 2; row++) {
      names[(28 + row) * COLS + col] = play.add((x, y, f) => hemPixel((col & 3) * TILE + x, row * TILE + y, f));
    }
  }
  for (let row = 4; row < 15; row++) attrs.fill(LEAF, row * HALF, (row + 1) * HALF);
  return { names, attrs };
}

const base = baseScreen();

/* ---- Sprites ---- */

function cutSprite(sheet, wide, high, palette, draw, { x = -wide / 2, y = -high, first = sheet.first } = {}) {
  const parts = [];
  for (let top = 0; top < high; top += TILE) {
    for (let left = 0; left < wide; left += TILE) {
      const cell = (px, py, f) => draw(left + px, top + py, f);
      const empty = Array.from({ length: sheet.frames * 64 }, (_, i) => cell(i & 7, (i >> 3) & 7, i >> 6)).every((v) => v === 0);
      if (!empty) parts.push({ dx: x + left, dy: y + top, tile: first + sheet.add(cell) - sheet.first, flip: 0, palette });
    }
  }
  return parts;
}

const boxed = (wide, high, fill) => (x, y, f) => (x === 0 || y === 0 || x === wide - 1 || y === high - 1 ? 1 : fill(x, y, f));
const wheel = (r, f) => (x, y) => (near(x, y, r, r, r * r) ? (near(x, y, r, r, (r - 2) ** 2) ? ((x + y + f * 4) % 8 < 2 ? 1 : 2) : 1) : 0);

const POSES = {
  snips: { walk: [16, 32, 1, (x, y, f) => (Math.abs(x - 7.5) < 1.5 + Math.abs(y - 16) / (f ? 3 : 2.4) ? ((x + y) % 5 ? 2 : 1) : 0)] },
  nibs: { crawl: [24, 8, 2, (x, y, f) => (near(x % 8, y, 3.5, 5 - (((x >> 3) + f) & 1), 14) ? (y < 3 ? 3 : 2) : 0)] },
  rolly: { roll: [24, 24, 3, (x, y, f) => wheel(11.5, f)(x, y)] },
  whirr: { level: [24, 16, 2, (x, y, f) => (y < 8 ? (y > 2 && y < 6 ? ((x + f * 3) % 6 < 3 ? 1 : 3) : 0) : x > 7 && x < 16 ? 2 : 0)] },
  magpie: { dive: [24, 16, 2, (x, y, f) => (y < 8 ? (Math.abs(x - 12) > (y ^ (f * 7)) ? 1 : 3) : x > 3 && x < 20 ? 2 : 0)] },
  tom: { stand: [16, 32, 3, boxed(16, 32, (x, y) => (y < 10 ? 3 : 2))] },
  huff: { shut: [16, 16, 1, boxed(16, 16, (x, y, f) => ((x + f) % 4 ? 2 : 1))] },
  drencher: { stand: [16, 16, 3, boxed(16, 16, () => 2)] },
  edger: { cut: [16, 16, 1, (x, y, f) => (near(x, y, 7.5, 7.5, 56) && !near(x, y, f ? 11 : 4, 7.5, 40) ? 2 : 0)] },
  clip: { sit: [24, 16, 2, boxed(24, 16, () => 2)] },
  kite: { level: [32, 8, 3, boxed(32, 8, (x) => (x % 8 < 4 ? 2 : 3))] },
};
const castPictures = Object.fromEntries(Object.entries(POSES).map(([kind, poses]) => [
  kind, Object.fromEntries(Object.entries(poses).map(([pose, [wide, high, palette, draw]]) => [pose, cutSprite(cast, wide, high, palette, draw)])),
]));
const parts = {
  seat: { up: cutSprite(cast, 16, 24, 1, boxed(16, 24, (x, y) => (y < 10 ? 3 : 2))) },
  puff: { puff: cutSprite(cast, 16, 16, 3, (x, y, f) => ring(x, y, 7.5, 7.5, 50, f ? 30 : 12, 2)) },
};

/* The order is draw.s's T_ numbers. */
const dot = (cy, r2, v) => (x, y) => (near(x, y, 3.5, cy, r2) ? (near(x, y, 3.5, cy, r2 - 2) ? v : 1) : 0);
const FACES = [
  [7, 5, 5, 5, 7], [2, 6, 2, 2, 7], [7, 1, 7, 4, 7], [7, 1, 3, 1, 7], [5, 5, 7, 1, 1], [7, 4, 7, 1, 7], [7, 4, 7, 5, 7], [7, 1, 1, 2, 2], [7, 5, 7, 5, 7], [7, 5, 7, 1, 7],
];
const digit = (n) => (x, y) => (y > 0 && y < 6 && x > 0 && x < 4 && (FACES[n][y - 1] >> (3 - x)) & 1 ? 1 : 0);
const SPRITES = [
  dot(5.5, 4.5, 3), dot(1.5, 4.5, 3), dot(5.5, 4.5, 2), dot(1.5, 4.5, 2),
  dot(3.5, 13, 2), (x, y) => ((x + y) % 3 === 0 && near(x, y, 3.5, 3.5, 12) ? 3 : 0),
  (x, y) => (y > 2 && x > 0 ? (y === 3 ? 1 : 2) : 0), (x, y) => (y > 2 && x < 7 ? (y === 3 ? 1 : 2) : 0),
  dot(3.5, 7, 3), (x, y) => (x > 2 && x < 5 ? (y > 5 ? 1 : 2) : 0), (x, y) => (x === 1 ? 1 : x < 7 && y < 5 ? 2 : 0), dot(4, 9, 2),
  (x, y) => ring(x, y, 3.5, 3.5, 8, 1, 2), (x, y) => ring(x, y, 3.5, 3.5, 15, 8, 2),
  (x, y) => (x === 3 || y === 3 ? 3 : 0), (x, y) => (x === y || x === 6 - y ? 3 : 0),
  (x, y) => (x > 1 && x < 6 && y > 1 && y < 6 ? (x === 2 || y === 2 ? 1 : 2) : 0), (x, y) => (x + y > 5 && x + y < 10 && x > 1 ? 2 : 0),
  (x, y) => (x === 3 ? 1 : y < 4 && x > 1 && x < 6 ? 2 : 0), (x, y) => (near(x, y, 3.5, 3.5, 13) && (x === 3 || y === 3 || x === y) ? 3 : 0),
  (x, y) => (y > 3 && x > 3 ? 1 : 0), (x, y) => (y > 3 && x < 4 ? 1 : 0),
  (x, y) => (y + x > 5 ? 2 : 0), (x, y) => (y + 7 - x > 5 ? 2 : 0), (x, y) => (y + x > 5 && (x + y) % 3 ? 1 : 0), (x, y) => (y + 7 - x > 5 && (x + y) % 3 ? 1 : 0),
  dot(3.5, 11, 2), (x, y) => (y > 1 && x > 0 && x < 7 ? (y === 2 ? 1 : 3) : 0), (x, y) => (Math.abs(x - 3.5) < y - 1 && y < 7 ? 2 : 0),
  (x, y) => (x === 0 || x === 7 || y === 0 || y === 7 ? 1 : 2), (x, y) => (Math.abs(x - 3.5) + Math.abs(y - 3.5) < 4 ? 3 : 0), () => 0,
  ...FACES.map((_, n) => digit(n)),
];
const commonRows = () => {
  const sheet = new Sheet(0x00, 1);
  sheet.tiles = SPRITES.map((draw) => [Uint8Array.from({ length: 64 }, (_, i) => draw(i & 7, i >> 3))]);
  return sheet.rows();
};

/* ---- What make-data.mjs asks a scene for ---- */

const PALETTE = [
  [0x00, 0x2d, 0x30], [0x0b, 0x1a, 0x2a], [0x07, 0x17, 0x28], [0x06, 0x16, 0x30],
  [0x0f, 0x28, 0x26], [0x0f, 0x16, 0x30], [0x0f, 0x12, 0x30], [0x0f, 0x27, 0x30],
];
const CLOTH = 0x10;
const palette = PALETTE.flatMap((colours) => [CLOTH, ...colours]);

export const look = {
  chr: {
    still: "CHR_BG_G_STILL", far: "CHR_BG_G_FAR", play: "CHR_BG_G_PLAY", cast: "CHR_BG_G_CAST", common: "CHR_BG_G_COMMON",
    room: "CHR_BG_G_STILL", xboss: "CHR_BG_G_PLAY", parts: "CHR_BG_G_CAST",
  },
  palette,
  roomPalette: palette,
  cycles: [
    { at: 1, rate: 10, on: true, steps: [[0x00, 0x2d, 0x30], [0x00, 0x3d, 0x30], [0x2d, 0x3d, 0x30], [0x00, 0x3d, 0x30]] },
    { at: 13, rate: 6, on: false, steps: [[0x06, 0x16, 0x30], [0x06, 0x26, 0x30], [0x16, 0x27, 0x30], [0x06, 0x26, 0x30]] },
  ],
  base,
  roomBase: base,
  cast: castPictures,
  parts,
};

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const sheets = { still: still.rows(), far: far.rows(), play: play.rows(), cast: cast.rows(), common: commonRows() };
  for (const [name, rows] of Object.entries(sheets)) writeIndexed(join(ROOT, "assets", "chr", `bg-g-${name}.png`), rows, GREYS);
  const hex = (v) => v.toString(16).padStart(2, "0").toUpperCase();
  writeFileSync(
    join(ROOT, "art", "tiles-grey.txt"),
    `# ${NOTICE}
# Generated by data/scene-grey.mjs. How each block of the grey stage looks. Tiles are hexadecimal.
# char  palette  four tiles, left to right, top to bottom
[grey]
${looks.map(([name, { palette: p, tiles }]) => `${name}  ${p}  ${tiles.map(hex).join(" ")}`).join("\n")}
`,
  );
  console.log(`Wrote the grey stage's sheets: still ${still.tiles.length}, play ${play.tiles.length}, far ${far.tiles.length}, cast ${cast.tiles.length} of ${BANK} tiles.`);
}

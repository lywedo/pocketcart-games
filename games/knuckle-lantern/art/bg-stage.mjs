// Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
// Paints the stage, a rooftop night market in one-point perspective. Every frame is a whole picture.

import { Pic, art } from "./bg-lib.mjs";
import { BACK_HEAD, PEOPLE } from "./bg-crowd.mjs";
import { BOWL_ICON, BUN_ICON, MOON, PAGODA, SIGN_HANZI, burst, lantern, neonMask, neonText } from "./bg-shapes.mjs";

export const STAGE_COLS = 40;
const RIGHT = STAGE_COLS * 8;
const CENTRE = 160;
export const HORIZON = 48;
export const DECK_LINE = 120;
export const BANNER_ROW = 6;
export const FLOOR_BOX = { col0: 0, col1: 31, row0: 16, row1: 27 };
const FLOOR_TOP = 128;

const deckWeight = (line, rows) => Math.round(96 + ((line + rows * 4 - DECK_LINE) * 4) / 3);

export const STAGE_BANDS = [
  { line: 0, move: 0, bank: null, frames: 1, rate: 1, name: "HUD" },
  { line: 40, move: 14, bank: "sky", frames: 8, rate: 8, name: "sky and skyline" },
  { line: 72, move: 52, bank: "market", frames: 4, rate: 9, name: "neon signs and lanterns" },
  { line: 96, move: 84, bank: null, frames: 1, rate: 1, name: "crowd and railing" },
  { line: 120, move: 0, bank: "deck", frames: 2, rate: 16, name: "deck 1", deck: 3, near: 3 },
  { line: 144, move: 0, bank: null, frames: 1, rate: 1, name: "deck 2", deck: 2 },
  { line: 160, move: 0, bank: null, frames: 1, rate: 1, name: "deck 3", deck: 2 },
  { line: 176, move: 0, bank: null, frames: 1, rate: 1, name: "deck 4", deck: 4 },
  { line: 208, move: 0, bank: null, frames: 1, rate: 1, name: "deck 5", deck: 4 },
].map((b) => (b.deck ? { ...b, move: deckWeight(b.line, b.deck) } : b));

export const STAGE_FRAMES = 8;
export const SEPARATORS = { 5: "00010101", 9: "02211010", 15: "03221100" };
export const stageCommon = (row) => row < 5 || row in SEPARATORS;

export const STAGE_PALS = [
  [0x0f, 0x04, 0x28, 0x30],
  [0x0f, 0x06, 0x16, 0x27],
  [0x0f, 0x04, 0x25, 0x2c],
  [0x0f, 0x0c, 0x04, 0x27],
];
export const STAGE_CYCLES = [
  { pal: 1, rate: 8, colours: [
    [0x06, 0x16, 0x27], [0x06, 0x16, 0x27], [0x06, 0x16, 0x28],
    [0x06, 0x16, 0x28], [0x06, 0x16, 0x38], [0x06, 0x16, 0x28],
  ] },
  { pal: 2, rate: 5, colours: [
    [0x04, 0x25, 0x2c], [0x04, 0x25, 0x2c], [0x04, 0x25, 0x2c],
    [0x04, 0x25, 0x3c], [0x04, 0x25, 0x2c], [0x04, 0x25, 0x2c],
    [0x04, 0x15, 0x2c], [0x04, 0x25, 0x2c], [0x04, 0x15, 0x2c], [0x04, 0x25, 0x2c], [0x04, 0x25, 0x1c],
  ] },
];

const uniform = (pic, row) => [...SEPARATORS[row]].forEach((v, y) => pic.rect(0, row * 8 + y, pic.w, 1, Number(v)));

const STARS = [[20, 5], [75, 11], [131, 3], [180, 14], [231, 6], [290, 12]];

const TOWERS = [
  [0, 58, 14], [14, 64, 12], [26, 60, 10], [36, 65, 20], [56, 61, 12], [68, 55, 14], [82, 63, 12], [94, 59, 12],
  [106, 65, 14], [120, 61, 10], [130, 66, 14], [178, 65, 14], [192, 60, 12], [204, 53, 14], [218, 63, 12],
  [230, 58, 16], [246, 65, 12], [258, 61, 22], [280, 64, 10], [290, 56, 12], [302, 62, 18],
];

export function towers(pic, f) {
  for (const [x, top, w] of [[8, 57, 18], [46, 56, 18], [88, 60, 22], [110, 57, 14], [184, 55, 16], [214, 59, 26],
    [242, 55, 12], [272, 57, 16], [296, 60, 22]]) {
    pic.each(x, top - 2, w, 74 - top, (px, py) => ((px + py) & 1 ? 0 : 1));
  }
  TOWERS.forEach(([x, top, w], n) => {
    pic.rect(x, top, w, 72 - top, 0);
    if (n % 3 === 0) pic.rect(x + 3, top - 5, 1, 5, 0);
    if (n % 6 === 0) pic.set(x + 3, top - 6, f < 4 ? 2 : 3);
    if (n % 3 === 1) pic.rect(x + 3, top - 2, w - 6, 2, 0);
    for (let y = top + 3; y < 71; y += 3) {
      for (let i = x + 2; i < x + w - 2; i += 3) {
        const roll = (i * 31 + y * 17 + n * 11) % 13;
        if (roll < 6 && !(roll === 0 && f > 3)) pic.rect(i, y, 1, 2, roll === 5 ? 3 : 2);
      }
    }
  });
}

function sky(pic, f) {
  pic.rect(0, 48, RIGHT, 24, 1);
  for (const [x, y, phase] of [[6, 51, 0], [31, 53, 3], [104, 50, 5], [140, 52, 2], [198, 50, 6], [228, 52, 1],
    [312, 50, 4]]) {
    pic.set(x, y, (f + phase) % 8 < 2 ? 2 : 3);
  }
  pic.stamp(168, 48, MOON);
  pic.palette(4, 6, 7, 7, 2);
  pic.palette(32, 6, 35, 7, 2);
  burst(pic, 48, 55, f);
  burst(pic, 270, 56, f + 5);
  towers(pic, f);
  pic.stamp(141, 48, PAGODA);
}

// Units of 16 px: L a lantern, B S N four-unit neon signs, k n b one-unit signs. The title shows all 32.
export const STREET ="LB...LkLS...LnLN...LB...LnLS...k";

function market(pic, f, width) {
  const lean = [0, 1, 0, -1][f % 4];
  const flip = f % 4 < 2;
  [...STREET].forEach((kind, u) => {
    const x = u * 16;
    if (x >= width || kind === ".") return;
    if (kind === "L") {
      pic.palette(u * 2, 10, u * 2 + 1, 13, 1);
      lantern(pic, x + 1, 80, u & 1 ? lean : -lean);
      return;
    }
    const units = "BSN".includes(kind) ? 4 : 1;
    pic.palette(u * 2, 10, (u + units) * 2 - 1, 13, 2);
    if (units === 1) {
      neonMask(pic, x + 1, 82, SIGN_HANZI[{ k: "skewer", n: "noodle", b: "bun" }[kind]], kind === "b" ? 2 : 3);
      return;
    }
    for (let i = 0; i < units * 16; i++) {
      const lit = ((i >> 2) + f) % 4 < 2;
      pic.set(x + i, 81, lit ? 2 : 1);
      pic.set(x + i, 94, lit ? 1 : 2);
    }
    if (kind === "B") {
      neonText(pic, x + 1, 83, "BAO", flip ? 3 : 2);
      neonText(pic, x + 33, 83, "BAO", flip ? 2 : 3);
      pic.stamp(x + 56, 85, BUN_ICON);
    } else if (kind === "S") neonText(pic, x + 1, 83, "HOT SOUP", f % 4 === 3 ? 2 : 3);
    else {
      neonText(pic, x + 1, 83, "NOODLES", 2);
      pic.stamp(x + 56, 85, BOWL_ICON);
    }
  });
  pic.rect(0, 95, width, 1, 0);
}

function crowd(pic, f, width) {
  pic.rect(0, 97, width, 15, 1);
  for (let i = 0; i <= width >> 4; i++) pic.stamp(i * 16 - 5, 98 + ((i + (f >> 1)) & 1), BACK_HEAD);
  for (let i = 0; i < width >> 4; i++) {
    const bob = (i + f) & 1;
    const warm = STREET[i] === "L" ? { 2: 3, 3: 2 } : {};
    PEOPLE[i % 5].forEach((row, j) => {
      if (99 + bob + j < 112) pic.stamp(i * 16, 99 + bob + j, [row], warm);
    });
  }
  pic.rect(0, 112, width, 1, 3);
  pic.rect(0, 113, width, 1, 2);
  pic.rect(0, 114, width, 1, 1);
  pic.palette(0, 14, (width >> 3) - 1, 15, 3);
  for (let x = 0; x < width; x += 8) {
    for (let j = 0; j < 4; j++) pic.rect(x + j + 1, 115 + j, 7 - j * 2, 1, (x >> 3) & 1 ? 2 : 3);
  }
}

export const lineAt = (m, y) => (
  m >= 0 ? CENTRE + Math.floor((m * (y - HORIZON)) / 8) : CENTRE - Math.floor((-m * (y - HORIZON)) / 8));

const SEAMS = STAGE_BANDS.filter((b) => b.deck && !b.bank).map((b) => b.line);
const onSeam = (y) => SEAMS.some((s) => y === s || y === s - 1);

// Planks get wider toward the viewer; a groove is one scanline.
const GROOVES = new Set();
for (const y of [130, 133, 138, 141, 147, 155, 163, 171, 179, 187, 195, 203, 211, 219, 227, 235]) GROOVES.add(y);

// The painted ring is a true circle on the floor: top and bottom are its scanlines, size its floor radius.
export const RING = { top: 144, bottom: 199, size: 142, line: 3.2, graze: 4 };
export function ringAt(x, y) {
  const [far, near] = [1 / (RING.top - HORIZON), 1 / (RING.bottom - HORIZON)];
  const deep = (2 / (y - HORIZON) - far - near) / (far - near);
  return Math.hypot(((x + 0.5 - CENTRE) * 192) / (y - HORIZON), deep * RING.size) - RING.size;
}

// A tile the ring only grazes is left plain: a few loose pixels cost a tile and look like dirt.
const grazed = new Map();function inRing(x, y) {
  if (Math.abs(ringAt(x, y)) >= RING.line) return false;
  const k = (y >> 3) * 64 + (x >> 3);
  if (!grazed.has(k)) {
    let n = 0;
    for (let j = 0; j < 8; j++) {
      const line = (y & ~7) + j;
      for (let i = 0; i < 8 && !onSeam(line); i++) if (Math.abs(ringAt((x & ~7) + i, line)) < RING.line) n++;
    }
    grazed.set(k, n < RING.graze);
  }
  return !grazed.get(k);
}

function floor(pic) {
  for (let y = FLOOR_TOP; y < pic.h; y++) {
    const section = SEAMS.filter((s) => s <= y).length;
    for (let m = -16; m < 16; m += 4) {
      const [a, b] = [m === -16 ? 0 : lineAt(m, y), m === 12 ? RIGHT : lineAt(m + 4, y)];
      const dark = ((m >> 2) + section) & 1;
      const tone = dark ? 1 : 2;
      for (let x = Math.max(a, 0); x < Math.min(b, RIGHT); x++) pic.set(x, y, GROOVES.has(y) ? tone - 1 : tone);
      if (m > -16) pic.set(a, y, 0);
    }
    for (let x = 0; x < RIGHT; x++) {
      if (inRing(x, y)) pic.set(x, y, 3);
    }
  }
  for (const s of SEAMS) pic.rect(0, s - 1, RIGHT, 2, 0);
  pic.palette(0, 16, STAGE_COLS - 1, 29, 3);
}

// Stacks of bamboo steamers, one basket to 16 px so that a seam always falls between two baskets.
const BASKET = ["0", "3", "2", "2", "1", "W", "W", "0", "0", "W", "W", "W", "1", "2", "1", "0"];
function steamers(pic, x, width, row0, row1, f) {
  const right = x + width - 1;
  for (let row = row0; row < row1; row += 2) {
    pic.palette(x >> 3, row, right >> 3, row, 1);
    BASKET.forEach((ch, j) => {
      const y = row * 8 + j;
      const lower = j > 8 ? 1 : 0;
      const weave = (i) => 1 + lower + ((i + lower * 2) % 4 < 2 ? 1 : 0);
      for (let i = 0; i < width; i++) pic.set(x + i, y, ch === "W" ? weave(i) : Number(ch));
      const inset = [0, 2, 1, 0, 0, 1, 1, 1, 1, 1, 1, 1, 0, 0, 1, 0][j];
      for (let i = 0; i < inset; i++) {
        pic.set(x + i, y, 0);
        pic.set(right - i, y, 0);
      }
    });
  }
  const top = row0 * 8;
  pic.palette(x >> 3, row0 - 2, right >> 3, row0 - 2, 1);
  [15, 15, 14, 9, 6, 4, 3, 2, 2, 1, 1, 1, 0, 0, 0, 0].forEach((inset, j) => {
    const y = top - 16 + j;
    pic.rect(x, y, width, 1, 0);
    if (j === 0 || j === 15) return;
    const tone = j === 1 || j === 3 || j === 13 ? 3 : j < 3 || j > 11 ? 2 : 1;
    pic.each(x + inset, y, width - inset * 2, 1, (px) => (tone === 1 && ((px + j) & 3) < 2 ? 2 : tone));
  });
  for (let j = 1; j < 7; j++) {
    for (const at of [18, 26]) pic.set(x + at + (((j >> 1) + f) & 1), top - 16 + j, 3);
  }
}

export const CRATE = art(`
  0000000000000000
  0333333333333330
  0333333333333330
  0330022222200330
  0333300220033330
  0320333003330230
  0322003333002230
  0000000000000000
  0000000000000000
  0322003333002230
  0320333003330230
  0333300220033330
  0330022222200330
  0333333333333330
  0111111111111110
  0000000000000000`);

// Plain planks to put back where no exact tile is known: even rows from under a seam, odd rows from above one.
export const FLOOR_PATCH = [[18, 19], [20, 21]];

// Everything above the deck. At the title's width the first 256 px of sky repeat, so the layer wraps round.
export function paintBackdrop(f, width) {
  const pic = new Pic();
  uniform(pic, 5);
  sky(pic, f);
  if (width > RIGHT) {
    pic.each(256, 48, 256, 24, (x, y) => pic.get(x - 256, y));
    for (let c = 0; c < 16; c++) for (const r of [3, 4]) pic.pal[r][16 + c] = pic.pal[r][c];
  }
  uniform(pic, 9);
  market(pic, f, width);
  crowd(pic, f, width);
  uniform(pic, 15);
  return pic;
}

export function paintStage(f) {
  const pic = paintBackdrop(f, RIGHT);
  for (const [x, y] of STARS) pic.set(x, y, 3);
  floor(pic, f);
  steamers(pic, 0, 48, 22, 30, f);
  steamers(pic, 272, 48, 24, 30, f);
  return pic;
}

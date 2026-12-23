// Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
// The rooftop underfoot: wet slabs that hold the lights above, skylights, and the near parapet with what stands on it.

import { art } from "./bg-lib.mjs";

const COURSES = [[8], [0, 8], [0], [0, 16], [0]];
const TALL = [8, 8, 16, 16, 24];
const LONG = [48, 56, 64, 80, 96];
// Pools of light on the wet slabs: centre and radii.
const LIGHTS = [
  [[24, 12, 14, 3], [72, 12, 14, 3]], [[28, 8, 21, 5], [84, 8, 21, 5]], [[32, 8, 26, 5.5], [96, 8, 26, 5.5]], [], [],
];

function slab(piece, x0, y0, w, h, seed) {
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const lit = (y === 0 && x < w - 6) || (x === 1 && y < h - 2);
      piece.set((x0 + x) % piece.w, y0 + y, x === 0 || y === h - 1 ? 0 : lit ? 2 : 1);
    }
  }
  for (let k = 0; k < w >> 4; k++) {
    const x = x0 + 8 * ((k * 2 + seed) % (w >> 3)) + 3;
    const y = y0 + 3 + ((k * 5 + seed * 3) % Math.max(1, h - 6));
    piece.set((x + 1) % piece.w, y, 0);
    piece.set((x + 2) % piece.w, y, 0);
    if (h > 12) {
      piece.set((x + 2) % piece.w, y + 1, 0);
      piece.set((x + 3) % piece.w, y + 2, 0);
    }
  }
}

// One flat tone, with the lamp itself as a few short dashes that shiver in the middle.
function light(piece, oval, f) {
  const [mid, cy, , ry] = oval;
  piece.each(0, 0, piece.w, piece.h, (x, y) => (piece.get(x, y) === 1 && inOval(x, y, oval) < 1 ? 2 : null));
  for (let y = Math.ceil(cy - ry) + 1, n = 0; y < cy + ry - 1; y += 2, n++) {
    const half = [2, 4, 3, 1, 1][n];
    const at = mid - half + [0, 1, 0, -1][(f + n) & 3];
    piece.each(at, y, half * 2, 1, (x, py) => (piece.get(x, py) === 2 ? 3 : null));
  }
}

// Glass over the stairs below, lit from inside: a black frame, eight panes, warm light in the middle ones.
function skylight(piece, x0, f) {
  for (let y = 3; y < 29; y++) {
    const half = 26 + ((y - 3) >> 2);
    const mid = x0 + 40;
    for (let i = -half; i < half; i++) {
      const edge = i < 2 - half || i >= half - 2 || y < 5 || y > 26;
      const bar = y === 14 || y === 15 || (i + half) % (half >> 1) < 2;
      let v = 2;
      if (edge) v = y === 3 ? 2 : i === 1 - half ? 2 : 0;
      else if (bar) v = 0;
      else {
        const d = Math.hypot(i / 1.6, y - 16);
        const flick = f & 1 ? 0.6 : 0;
        if (d < 5 + flick) v = (i + y) & 1 ? 3 : 2;
        else if (d < 10 + flick) v = (i + 2 * y) % 4 === 0 ? 3 : 2;
        else if (d < 14) v = 2;
        else v = (i + y) & 1 ? 2 : 1;
      }
      piece.set((mid + i) % piece.w, y, v);
    }
  }
}

// Along the foot of the far parapet: a bolted pipe on brackets and a cable that dips between them.
function gutter(piece) {
  piece.rect(0, 0, piece.w, 8, 1);
  for (const [y, v] of [[0, 0], [1, 2], [2, 1], [3, 1], [4, 0], [7, 0]]) piece.rect(0, y, piece.w, 1, v);
  for (let x = 0; x < piece.w; x += 48) {
    piece.rect(x + 20, 0, 5, 7, 0);
    piece.rect(x + 21, 0, 3, 6, 2);
    piece.rect(x + 22, 1, 1, 4, 3);
    for (let i = 5; i < 44; i++) piece.set((x + 22 + i) % piece.w, i > 8 && i < 40 ? 6 : 5, 2);
    piece.rect(x + 2, 1, 1, 3, 0);
    piece.rect(x + 40, 1, 1, 3, 0);
  }
}

const LEDGE = 25;

const CAT = art(`
  ....0......0....
  ...020....020...
  ...0220000220...
  ...0222222220...
  ...0233223320...
  ...0230223020...
  ...0222222220...
  ....02200220....
  ...0022222200...
  ..022222222220..
  ..02222222222000
  .022222222222020
  .022222222222020
  .022222222222020
  .022202222022020
  .00000000000000.`);
const PIGEON = art(`
  ....0000........
  ...022220.......
  ..02302220......
  .33022222000....
  ...022222222000.
  ...0222000222220
  ...0220222022200
  ....0222222000..
  .....022220.....
  ......3..3......`);
const PECKING = art(`
  ................
  ................
  ................
  .....0000000....
  ...002222222000.
  ..0222000222220.
  .02220222022200.
  0230222222000...
  30022222220.....
  3..0003..3......`);

const inOval = (x, y, [cx, cy, rx, ry]) => ((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2;

function plant(piece, x, f) {
  const sway = f & 1;
  const leaves = [[8, 13, 7, 4], [23, 13, 8, 4], [15.5, 10.5, 7, 3], [4, 17, 4, 2], [28, 17, 4, 2]];
  piece.each(x, 8, 32, 12, (px, py, i, j) => {
    const at = [i - (j < 4 ? sway : 0), j + 8];
    const d = Math.min(...leaves.map((o) => inOval(...at, o)));
    if (d > 1.25) return null;
    if (d > 0.85) return 0;
    return (i * 3 + j * 5) % 11 === 0 ? 3 : (i + j * 2) % 5 === 0 ? 0 : 2;
  });
  for (let j = 0; j < 7; j++) {
    const half = 9 - (j >> 1);
    piece.rect(x + 16 - half, 18 + j, half * 2, 1, 0);
    piece.rect(x + 17 - half, 18 + j, half * 2 - 2, 1, j === 1 ? 0 : 3);
    if (j > 1) piece.rect(x + 16 + (half >> 1), 18 + j, (half >> 1) - 1, 1, 2);
  }
}

function dish(piece, x, f) {
  piece.each(x, 8, 32, 17, (px, py, i, j) => {
    const d = inOval(i + (j - 8) * 0.5, j, [15, 8, 10, 8]);
    if (d > 1) return null;
    if (d > 0.8) return 0;
    if (d > 0.6) return 3;
    return (i + j) & 1 && i + j > 22 ? 1 : 2;
  });
  for (let i = 0; i < 9; i++) piece.rect(x + 14 - i, 16 - (i >> 1), 2, 1, 0);
  piece.rect(x + 4, 11, 3, 3, 0);
  piece.set(x + 5, 12, f & 2 ? 3 : 2);
  piece.rect(x + 19, 19, 3, 6, 0);
  piece.rect(x + 14, 23, 13, 2, 0);
}

function post(piece, x, f) {
  piece.rect(x + 7, 8, 3, LEDGE - 8, 0);
  const lean = [0, 1, 0, -1][f];
  piece.each(x, 9, 16, 14, (px, py, i, j) => {
    const d = inOval(i - Math.round((lean * j) / 12), j, [8, 6.5, 7.5, 6]);
    if (d > 1) return null;
    if (d > 0.74) return 0;
    return d < 0.3 || (d < 0.5 && (i + j) & 1) ? 3 : i % 4 === 0 ? 0 : 2;
  });
  piece.rect(x + 5, 8, 6, 2, 3);
  piece.rect(x + 5 + lean, 21, 6, 1, 3);
  for (const i of [5, 7, 9]) piece.rect(x + i + lean, 22, 1, 3, 2);
}

// The near parapet, between the viewer and the fight. Crates never stand as low as this.
function edge(piece, f) {
  piece.each(0, 8, piece.w, LEDGE - 8, (x, y) => (y > 18 && (x + y) & 1 ? 0 : 1));
  for (let i = 0; i < piece.w; i++) {
    const at = i % 96;
    const y = 10 + Math.round(4 * Math.sin((at / 96) * Math.PI));
    piece.set(i, y, 0);
    if (at % 12 !== 6 || at < 12 || at > 84) continue;
    piece.rect(i - 1, y + 1, 4, 4, 0);
    piece.rect(i, y + 1, 2, 3, (Math.floor(at / 12) + f) & 1 ? 3 : 2);
  }
  plant(piece, 16, f);
  dish(piece, 112, f);
  for (const x of [0, 96]) {
    post(piece, x, f);
    piece.stamp(x + 48, LEDGE - CAT.length, CAT);
    piece.stamp(x + 74, LEDGE - PIGEON.length, f === 2 ? PECKING : PIGEON);
  }
  for (const c of [0, 1, 2, 6, 9]) for (const r of [0, 1]) piece.pal[r][c] = 1;
  piece.rect(0, LEDGE, piece.w, 1, 3);
  piece.each(0, LEDGE + 1, piece.w, 6, (x, y, i, j) => (
    j === 1 || (j > 1 && (x + (j > 3 ? 8 : 0)) % 16 === 0) || j === 3 ? 0 : 1));
}

export function paintRoof(piece, strip, f) {
  piece.rect(0, 0, piece.w, piece.h, 1);
  const long = LONG[strip];
  COURSES[strip].forEach((top, n) => {
    const push = ((n + strip) & 1) * 8 * (long >> 4);
    for (let k = 0; k < piece.w / long; k++) slab(piece, k * long + push, top, long, TALL[strip], strip + n * 2);
  });
  if (strip === 0) gutter(piece);
  for (const one of LIGHTS[strip]) light(piece, one, f);
  if (strip === 3) for (const x of [0, 80]) skylight(piece, x, f);
  if (strip === 4) edge(piece, f);
}

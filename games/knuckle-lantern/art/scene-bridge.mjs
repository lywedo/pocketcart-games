// Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
// Scene 2, the temple bridge: a moonlit sky, the fair on the far bank, the canal, and a deck between two railings.

import { art } from "./bg-lib.mjs";
import {
  BOATMAN, DANCER, DRAGON_HEAD, FAR_POST, GLOBE, LOTUS, PASSENGER, dragon, hanzi, outlined, person, roof, smallLantern,
} from "./bridge-shapes.mjs";
import { put } from "./stack-scenery.mjs";

const SKY_WIDE = 328;
const BANK_WIDE = 376;
const WATER_WIDE = 408;
const BAY = 96;

const hash = (a, b = 0) => {
  const n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return n - Math.floor(n);
};

const clipped = (pic, top, end) => ({
  set: (x, y, v) => y >= top && y < end && pic.set(x, y, v),
});

const CLOUD = art(`
  ......2222..........
  ....22....2...222...
  ...2..22...2.2...2..
  222...2.2..22.22..22
  ......22...2..2.2...
  2222222222222222222.`);

const RISER = art(`
  ..222..
  .23332.
  2333332
  2333332
  2333332
  .23332.
  ..222..
  ...2...`);

function spark(pic, cx, cy, f) {
  const at = clipped(pic, 48, 64);
  const [from, to] = [[0, 2], [2, 5], [4, 8], [7, 9]][f];
  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * Math.PI * 2 + 0.26;
    for (let r = from; r <= to; r += f === 3 ? 2 : 1) {
      at.set(Math.round(cx + Math.cos(a) * r * 1.5), Math.round(cy + Math.sin(a) * r * 0.9), r === to ? 3 : 2);
    }
  }
}

function riser(pic, x, start, f) {
  const at = clipped(pic, 48, 64);
  const y0 = 48 + ((((start - f * 4) % 16) + 16) % 16);
  for (const y of [y0 - 16, y0]) {
    RISER.forEach((row, j) => [...row].forEach((ch, i) => ch !== "." && at.set(x + i, y + j, Number(ch))));
  }
}

const hill = (x) => 60 + 2 * Math.sin(x / 17) + 1.4 * Math.sin(x / 7.3 + 1);

function pagoda(pic, cx, foot, tiers) {
  for (let t = 0; t < tiers; t++) {
    const y = foot - t * 4;
    const w = 7 - t;
    pic.rect(cx - w + 2, y - 3, w * 2 - 3, 4, 0);
    pic.rect(cx - w, y - 3, w * 2 + 1, 1, 0);
    pic.set(cx - w - 1, y - 4, 0);
    pic.set(cx + w + 1, y - 4, 0);
    for (let i = -w + 3; i < w - 2; i += 2) pic.set(cx + i, y - 1, 2);
  }
  pic.rect(cx, foot - tiers * 4 - 2, 1, 3, 0);
}

function sky(pic, f, party) {
  pic.rect(0, 48, SKY_WIDE, 16, 1);
  for (let x = 9, i = 0; x < SKY_WIDE; x += 17, i++) {
    pic.set(x + Math.floor(hash(i, 1) * 9), 49 + Math.floor(hash(i, 2) * 8), (i + f) % 4 ? 2 : 3);
  }
  const moon = 212;
  pic.disc(moon, 55, 9.5, 9, 0);
  pic.disc(moon, 55, 7.5, 7, 3);
  for (const [x, y, r] of [[208, 53, 2], [214, 57, 1.8], [215, 51, 1.2]]) pic.disc(x, y, r, r * 0.8, 2);
  for (const [x, y] of [[124, 50], [306, 50]]) {
    pic.rect(x + 1, y + 1, 18, 5, 1);
    pic.stamp(x, y, CLOUD);
  }
  if (party) {
    for (const [i, x] of [38, 120, 150, 182, 246, 308].entries()) spark(pic, x, 55 + (i % 3), (f + i) & 3);
    for (let x = 6; x < SKY_WIDE; x += 24) riser(pic, x, (x * 5) & 15, f);
  } else {
    spark(pic, 58, 55, f);
    spark(pic, 266, 55, (f + 2) & 3);
  }
  for (const [x, start] of [[36, 3], [86, 10], [152, 6], [184, 13], [238, 2], [294, 9]]) {
    riser(pic, x, start, f);
  }
  pic.each(0, 48, SKY_WIDE, 16, (x, y) => (y >= hill(x) ? 0 : null));
  pagoda(pic, 104, 63, 3);
  pagoda(pic, 284, 63, 3);
  for (let x = 2; x < SKY_WIDE; x += 5) {
    if (hash(x, 7) < 0.4) pic.set(x, 61 + Math.floor(hash(x, 8) * 3), hash(x + f, 9) < 0.15 ? 3 : 2);
  }
}

function strand(pic, x0, x1, y, sag, f) {
  const at = (x) => y + Math.round(sag * (1 - ((2 * (x - x0)) / (x1 - x0) - 1) ** 2));
  for (let x = x0; x <= x1; x++) pic.set(x, at(x), 0);
  for (let x = x0 + 3, i = 0; x + 6 < x1; x += 11, i++) smallLantern(pic, x, at(x + 3) + 1, (i + f) % 4 === 0 ? 1 : 0);
}

function drumTower(pic, f) {
  roof(pic, 56, 72, 17, 6, 3, { ridge: 0.3 });
  pic.rect(44, 79, 25, 6, 0);
  for (const x of [44, 50, 61, 67]) pic.rect(x, 79, 2, 6, 2);
  const hit = f === 1 ? 1 : 0;
  pic.disc(56.5, 82, 5 + hit, 4, 2);
  pic.disc(56.5, 82, 3.4 + hit, 2.8, 3);
  pic.rect(56, 81, 1, 2, 2);
  roof(pic, 56, 84, 23, 5, 3, { ridge: 0.45 });
  pic.rect(38, 90, 37, 6, 2);
  for (let x = 38; x < 75; x += 4) pic.rect(x + ((x >> 2) & 1), 90, 1, 6, 1);
  pic.rect(38, 92, 37, 1, 1);
  pic.rect(50, 90, 13, 6, 0);
  pic.rect(52, 91, 9, 5, 3);
  pic.rect(56, 91, 1, 5, 0);
}

function stall(pic, x, w, f, kind) {
  pic.rect(x, 80, w, 16, 0);
  for (let i = 0; i < w; i++) {
    const stripe = (i >> 2) & 1;
    const deep = 5 + ((i & 3) === 1 || (i & 3) === 2 ? 1 : 0);
    pic.rect(x + i, 80, 1, deep, stripe ? 3 : 2);
    pic.set(x + i, 80, 1);
  }
  person(pic, x + 5, 85 + ((f >> 1) & 1), kind, 92);
  person(pic, x + w - 13, 85 + (((f + 1) >> 1) & 1), kind + 2, 92);
  pic.rect(x, 91, w, 1, 3);
  pic.rect(x, 92, w, 4, 2);
  for (let i = 2; i < w; i += 5) pic.rect(x + i, 92, 1, 4, 1);
  pic.rect(x + (w >> 1) - 3, 88, 6, 3, 2);
  pic.rect(x + (w >> 1) - 2, 87, 4, 1, 3);
  for (let y = 0; y < 2; y++) pic.set(x + (w >> 1) - 1 + ((y + f) & 1), 86 - y - (f & 1), 3);
}

function board(pic, x, y, w, h, words, f, ground = 2) {
  pic.rect(x, y, w, h, ground);
  for (let i = 0; i < w; i++) {
    const lit = ((i >> 1) + f) & 1;
    pic.set(x + i, y, lit ? 3 : 1);
    pic.set(x + i, y + h - 1, lit ? 1 : 3);
  }
  pic.rect(x, y, 1, h, 3);
  pic.rect(x + w - 1, y, 1, h, 3);
  words.forEach((name, i) => hanzi(pic, x + 2 + i * 15, y + 2, name, 3));
}

function gate(pic, f) {
  const [x, cx] = [288, 320];
  pic.rect(x, 80, 64, 16, 0);
  roof(pic, cx, 72, 19, 6, 3, { ridge: 0.4 });
  roof(pic, cx - 24, 77, 13, 5, 3, { ridge: 0.2 });
  roof(pic, cx + 23, 77, 13, 5, 3, { ridge: 0.2 });
  pic.rect(cx - 10, 79, 20, 2, 2);
  for (let i = -10; i < 10; i += 2) pic.set(cx + i, 80, 3);
  pic.rect(x + 2, 84, 60, 3, 2);
  for (let i = x + 3; i < x + 62; i += 3) pic.set(i, 85, 3);
  pic.rect(x + 2, 87, 60, 1, 1);
  for (const at of [x + 3, cx - 13, cx + 10, x + 58]) {
    pic.rect(at, 82, 3, 14, 2);
    pic.rect(at, 82, 1, 14, 3);
    pic.rect(at - 1, 94, 5, 2, 3);
  }
  pic.rect(cx - 9, 81, 18, 6, 3);
  pic.rect(cx - 8, 82, 16, 4, 2);
  for (let i = -6; i < 7; i += 4) pic.rect(cx + i, 83, 2, 2, 3);
  for (const at of [x + 11, cx + 15]) smallLantern(pic, at, 88, f === 1 ? 1 : 0);
  for (let s = 0; s < 4; s++) pic.rect(cx - 5 - s, 88 + s * 2, 10 + s * 2, 1, s & 1 ? 1 : 3);
  pic.rect(cx - 2, 86, 4, 3, 3);
}

function tree(pic, x, w, f) {
  pic.rect(x, 80, w, 16, 0);
  for (let i = 0; i < w; i++) {
    const long = 4 + Math.floor(hash(x + (i >> 1), 3) * 9);
    const sway = (i + f) % 4 === 0 ? 1 : 0;
    for (let y = 80; y < 80 + long + sway; y++) pic.set(x + i, y, (i + y) % 3 === 0 ? 2 : 1);
    if (i % 5 === 2) pic.set(x + i, 80 + long, 3);
  }
}

function farBank(pic, f) {
  pic.rect(0, 72, BANK_WIDE, 8, 1);
  pic.rect(0, 80, BANK_WIDE, 16, 0);
  pic.palette(0, 8, 46, 9, 1);
  pic.palette(0, 10, 46, 11, 1);

  for (let x = 16; x < BANK_WIDE; x++) {
    const y = 72 + Math.round(4 * Math.abs(Math.sin((x / 36) * Math.PI)));
    pic.set(x, y, 0);
    if (x % 5 === 0) pic.rect(x, y + 1, 2, 2, (x / 5 + f) & 3 ? 3 : 2);
  }

  roof(pic, 12, 73, 20, 6, 2, {});
  pic.palette(2, 10, 3, 11, 2);
  tree(pic, 16, 16, f);
  // The camera never shows the first 16 pixels, so they cost one tile.
  pic.rect(0, 72, 16, 24, 0);
  person(pic, 17, 89 - (f & 1), 0);
  person(pic, 25, 89 - ((f >> 1) & 1), 3);

  drumTower(pic, f);
  for (const [x, kind] of [[33, 1], [41, 3], [65, 0], [72, 2]]) {
    pic.rect(x, 90, 8, 6, 0);
    person(pic, x, 88 + ((kind + f) & 1), kind);
  }

  pic.palette(10, 10, 13, 11, 2);
  roof(pic, 98, 73, 19, 6, 2, {});
  stall(pic, 80, 32, f, 0);
  pic.rect(108, 72, 24, 24, 0);

  roof(pic, 146, 74, 24, 5, 2, {});
  roof(pic, 232, 73, 22, 6, 2, {});
  for (let x = 128; x < 256; x += 8) pic.rect(x + 2, 81, 4, 6, 1);
  strand(pic, 170, 210, 71, 2, f);
  dragon(pic, 136, 226, 85, f);
  for (let x = 128, i = 0; x < 248; x += 16, i++) {
    outlined(pic, x + 1, 89 + ((i + f) & 1), DANCER);
  }
  outlined(pic, 222, 78 + [0, 1, 2, 1][f], DRAGON_HEAD);
  pic.disc(251.5, 84.5 + [0, 1, 2, 1][f], 3, 3, (x, y) => (x + y + f) % 3 ? 3 : 2);

  strand(pic, 252, 290, 71, 1, f);
  board(pic, 256, 80, 31, 15, ["temple", "fair"], f);

  gate(pic, f);
  person(pic, 311, 89 - (f & 1), 0);
  person(pic, 321, 89 - ((f + 1) & 1), 3);
  put(pic, "lantern", 120, 72, f, { from: 72, to: 95 });
}

function ripples(pic, f) {
  const drift = [0, 1, 2, 1][f];
  pic.rect(0, 104, WATER_WIDE, 16, 1);
  [105, 108, 111, 115, 118].forEach((y, n) => {
    const step = 22 + n * 5;
    const push = n & 1 ? drift : -drift;
    for (let x = n * 13 - 20, i = 0; x < WATER_WIDE; x += step, i++) {
      const long = 7 + n * 2 + Math.floor(hash(i, n) * 5);
      pic.rect(x + push, y, long, 1, (i + n) % 3 ? 0 : 2);
      if ((i + n) % 3) pic.rect(x + push + 3, y + 1, long - 5, 1, 0);
    }
  });
}

function shine(pic, cx, y0, y1, wide, f) {
  for (let y = y0; y < y1; y += 2) {
    const w = Math.max(2, wide - (y - y0));
    pic.rect(cx - (w >> 1) + [0, 1, 0, -1][((y >> 1) + f) & 3], y, w, 1, 3);
  }
}

const floatUp = (k, f) => [0, 0, 1, 1][(f + k) & 3];

function lotus(pic, x, f, k) {
  const y = 104 + floatUp(k, f);
  pic.rect(x - 1, y + 7, 22, 3, 0);
  outlined(pic, x, y, LOTUS);
  shine(pic, x + 10, 115, 120, 9, f + k);
}

function boat(pic, x, f) {
  const y = 104 + floatUp(0, f);
  const hull = (i) => Math.abs(i - 31.5) / 32;
  for (let i = -1; i < 65; i++) pic.rect(x + i, y + 8 - Math.round(4 * hull(i) ** 4), 1, 7, 0);
  pic.disc(x + 32, y + 9, 16, 10, 0);
  pic.each(x + 18, y, 28, 10, (px, py, i, j) => {
    const d = ((i - 13.5) / 14) ** 2 + ((j - 9) / 9) ** 2;
    if (d > 1) return null;
    if (i > 6 && i < 21 && j > 3) return 3;
    return d > 0.8 ? 3 : i % 4 === 1 ? 1 : 2;
  });
  for (const i of [27, 34]) {
    pic.rect(x + i, y + 5, 3, 3, 0);
    pic.rect(x + i - 1, y + 8, 5, 2, 0);
  }
  outlined(pic, x + 6, y, BOATMAN);
  pic.line(x + 5, y, x + 2, 119, 3);
  outlined(pic, x + 47, y + 3, PASSENGER);
  pic.rect(x + 54, y, 8, 7, 0);
  pic.disc(x + 58, y + 3, 3, 3, 3);
  for (let i = 0; i < 64; i++) {
    const top = y + 9 - Math.round(4 * hull(i) ** 4);
    const low = y + 13 - Math.round(3 * hull(i) ** 3);
    pic.set(x + i, top, 3);
    for (let q = top + 1; q <= low; q++) if (i > 1 && i < 62) pic.set(x + i, q, q === low || i % 9 === 4 ? 1 : 2);
  }
  shine(pic, x + 58, 117, 120, 5, f);
  shine(pic, x + 32, 119, 120, 13, f);
}

function canal(pic, f) {
  pic.palette(0, 12, 50, 15, 2);
  ripples(pic, f);
  [44, 82, 272, 332, 368].forEach((x, k) => lotus(pic, x, f, k < 2 ? k : k + 1));
  for (const side of [228, 254]) pic.rect(side + (f & 1), 116, 10, 1, 3);
  put(pic, "umbrella", 246, 118, f, { from: 104, to: 119 });
  boat(pic, 136, f);
  for (let x = 16; x < WATER_WIDE; x += BAY) outlined(pic, x, 104, FAR_POST);
}

const FRET = art(`
  1111111111111111
  1222222112222221
  1211112112111121
  1212212222122121
  1212112112112121
  1212222112222121
  1211111111111121
  1111111111111111`);

function slabs(piece, top, end, long, push) {
  for (let x = 0; x < piece.w; x++) {
    const at = (x + push) % long;
    for (let y = top; y < end; y++) piece.set(x, y, at === 0 || y === end - 1 ? 0 : 1);
    if (end - top > 12 && at > long - 13 && at < long - 6) piece.set(x, top + 10 + (at & 1), 0);
  }
}

// Light from a lamp on the stone, one flat tone with a clean edge.
function pool(piece, cx, top, end, rx) {
  const mid = (top + end) / 2;
  const ry = (end - top) / 2;
  for (let y = top; y < end; y++) {
    const half = Math.round(rx * Math.sqrt(Math.max(0, 1 - ((y + 0.5 - mid) / ry) ** 2)));
    for (let i = -half; i <= half; i++) piece.set((cx + i + piece.w) % piece.w, y, 2);
  }
}

function petal(piece, x, y) {
  piece.set(x, y, 3);
  piece.set(x + 1, y, 3);
  piece.set(x + 1, y - 1, 3);
}

function farFoot(piece) {
  slabs(piece, 9, 16, 48, 0);
  pool(piece, 24, 10, 15, 13);
  for (let x = 0; x < 96; x += 16) piece.stamp(x, 0, FRET);
  for (const x of [16, 64]) {
    piece.rect(x + 1, 0, 14, 8, 0);
    piece.rect(x + 2, 0, 12, 8, 2);
    piece.rect(x + 3, 1, 10, 6, 1);
    piece.rect(x + 5, 2, 6, 4, 3);
    piece.rect(x + 6, 3, 4, 2, 1);
  }
  piece.rect(0, 8, 96, 1, 0);
}

function runner(piece) {
  piece.rect(0, 1, 160, 30, 1);
  piece.rect(0, 2, 160, 1, 3);
  piece.rect(0, 28, 160, 1, 3);
  piece.rect(0, 4, 160, 1, 0);
  piece.rect(0, 26, 160, 1, 0);
  for (let x = 0; x < 160; x += 80) {
    piece.each(x, 6, 40, 18, (px, y, i, j) => {
      const d = Math.abs(i - 19.5) * 0.62 + Math.abs(j - 8.5) * 1.1;
      return d < 2 || Math.abs(d - 5) < 0.9 || Math.abs(d - 9) < 0.6 ? 0 : null;
    });
    piece.each(x + 40, 6, 40, 18, (px, y, i, j) => {
      const d = Math.hypot(i - 19.5, j - 8.5);
      if (d < 9.3) return 0;
      const curl = Math.hypot(Math.abs(i - 19.5) - 14, j - 8.5);
      return Math.abs(curl - 3.2) < 0.6 || curl < 1 ? 0 : null;
    });
    // Dark red on black: brighter ink here would swallow Bao's red.
    hanzi(piece, x + 54, 10, "luck", 1);
  }
}

function nearRail(piece, f) {
  slabs(piece, 0, 12, 64, 0);
  for (let x = 0; x < 192; x += 64) {
    pool(piece, x + 24, 2, 20, 20 + f);
    piece.each(x, 12, 64, 20, (px, y, i, j) => {
      if (j === 2) return 3;
      if (j < 4) return 0;
      if (j < 7 || j > 17) return 1;
      if (j === 7 || j === 17) return 0;
      const d = Math.abs((i & 15) - 7.5) + Math.abs(j - 12);
      return (i & 15) === 0 || (i & 15) === 15 ? 1 : d < 2 ? 3 : d < 5 ? 2 : 0;
    });
    piece.rect(x + 17, 13, 14, 19, 0);
    outlined(piece, x + 16, 8, GLOBE);
    piece.rect(x + 18, 17, 12, 3, 2);
    piece.rect(x + 19, 21, 10, 11, 2);
    piece.rect(x + 21, 23, 6, 9, 1);
  }
}

function deck(piece, strip, f) {
  const [low, high] = [piece.pal[0], piece.pal[1]];
  if (strip === 0) farFoot(piece);
  else if (strip === 1) {
    slabs(piece, 0, 16, 56, 28);
    pool(piece, 0, 3, 13, 18);
    petal(piece, 40, 6);
    petal(piece, 71, 11);
  } else if (strip === 2) {
    slabs(piece, 0, 16, 64, 24);
    pool(piece, 104, 3, 14, 21);
    petal(piece, 20, 10);
    petal(piece, 62, 5);
  } else if (strip === 3) {
    runner(piece);
    low.fill(1);
    high.fill(1);
  } else {
    nearRail(piece, f);
    high.fill(1);
  }
}

function backdrop(pic, f, party) {
  sky(pic, f, party);
  farBank(pic, f);
  canal(pic, f);
}

export const scene = {
  name: "bridge",
  title: "TEMPLE BRIDGE",
  sheets: "bridge-",
  bands: [
    { line: 40, move: 24, bank: "sky", frames: 4, rate: 12, name: "sky and hills" },
    { line: 64, move: 68, bank: "fair", frames: 4, rate: 9, name: "the fair on the far bank" },
    { line: 96, move: 95, bank: "canal", frames: 4, rate: 11, name: "canal and railing" },
  ],
  separators: { 5: "00000111", 8: "00000111", 12: "31100101", 15: "00031110" },
  pals: [
    [0x0f, 0x0c, 0x28, 0x30],
    [0x0f, 0x06, 0x16, 0x28],
    [0x0f, 0x0c, 0x2c, 0x28],
    [0x0f, 0x0c, 0x1c, 0x27],
  ],
  cycles: [
    { pal: 1, rate: 9, colours: [
      [0x06, 0x16, 0x28], [0x06, 0x16, 0x28], [0x06, 0x16, 0x38], [0x06, 0x16, 0x28], [0x06, 0x16, 0x27],
    ] },
    { pal: 2, rate: 7, colours: [
      [0x0c, 0x2c, 0x28], [0x0c, 0x2c, 0x28], [0x0c, 0x2c, 0x38], [0x0c, 0x2c, 0x38], [0x0c, 0x2c, 0x28],
      [0x0c, 0x2c, 0x27],
    ] },
  ],
  paint: (pic, f) => backdrop(pic, f, false),
  steam: {
    hold: 4,
    pals: [
      [0x0f, 0x13, 0x32, 0x30],
      [0x0f, 0x03, 0x32, 0x30],
      [0x0f, 0x03, 0x32, 0x30],
      [0x0f, 0x0c, 0x03, 0x32],
    ],
  },
  floor: { frames: 2, rate: 24, share: 1, paint: deck },
  festival: {
    frames: 4,
    hold: 5,
    pals: [
      [0x0f, 0x14, 0x28, 0x30],
      [0x0f, 0x06, 0x27, 0x38],
      [0x0f, 0x1c, 0x2c, 0x38],
      [0x0f, 0x0c, 0x1c, 0x28],
    ],
    paint: (pic, f) => backdrop(pic, f, true),
  },
};

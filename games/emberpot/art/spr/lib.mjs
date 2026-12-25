// Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
// Shared helpers for the sprite generator: text drawings, 8x8 tiles, preview pictures.

import { readFileSync } from "node:fs";
import { writeIndexed } from "../../tools/pngio.mjs";

// Preview colours only; they match the PocketCart default palette, so pictures look like the test screenshots.
export const NES_RGB = [
  [82, 82, 82], [0, 0, 180], [0, 0, 160], [61, 0, 177], [105, 0, 116], [91, 0, 0], [95, 0, 0], [64, 24, 0],
  [16, 47, 0], [8, 74, 8], [0, 103, 0], [0, 66, 18], [0, 40, 109], [0, 0, 0], [0, 0, 0], [0, 0, 0],
  [231, 213, 196], [0, 64, 255], [34, 14, 220], [107, 71, 255], [159, 0, 215], [215, 10, 104], [188, 25, 0],
  [177, 84, 0], [91, 106, 0], [3, 140, 0], [0, 171, 0], [0, 136, 44], [0, 114, 164], [0, 0, 0], [0, 0, 0],
  [0, 0, 0], [248, 248, 248], [60, 171, 255], [129, 121, 255], [197, 91, 255], [242, 72, 255], [255, 73, 223],
  [255, 109, 71], [247, 180, 0], [255, 224, 0], [117, 227, 0], [43, 244, 3], [46, 184, 120], [24, 226, 229],
  [120, 120, 120], [0, 0, 0], [0, 0, 0], [255, 255, 255], [190, 242, 255], [184, 184, 248], [216, 184, 248],
  [255, 182, 255], [255, 195, 255], [255, 209, 199], [255, 218, 154], [248, 237, 136], [221, 255, 131],
  [184, 248, 184], [172, 248, 245], [176, 255, 255], [248, 216, 248], [0, 0, 0], [0, 0, 0],
];
export const PAPER = 64;
export const INK = 65;
export const LABEL = 66;
const EXTRA_RGB = [[236, 233, 226], [0, 0, 0], [96, 92, 104]];

const FLIP_H = 0x40;
const FLIP_V = 0x80;
const SHADES = { ".": 0, o: 1, "+": 2, "#": 3 };

/** Turns a drawing ('.' clear, 'o' light, '+' middle, '#' outline) into rows of colour indexes. */
export function pixels(art, what) {
  const lines = art.split("\n").map((l) => l.trim()).filter(Boolean);
  const width = lines[0].length;
  return lines.map((line, y) => {
    if (line.length !== width) throw new Error(`${what}, line ${y}: ${line.length} pixels, not ${width}`);
    return [...line].map((c) => {
      if (!(c in SHADES)) throw new Error(`${what}, line ${y}: unknown pixel "${c}"`);
      return SHADES[c];
    });
  });
}

export const mirrored = (px) => px.map((row) => [...row].reverse());

export function tileAt(px, x0, y0) {
  const t = new Uint8Array(64);
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) t[y * 8 + x] = px[y0 + y]?.[x0 + x] ?? 0;
  return t;
}

const key = (t) => t.join("");
const turned = (t, flip) => t.map((_, i) => {
  const x = i & 7;
  const y = i >> 3;
  return t[(flip & FLIP_V ? 7 - y : y) * 8 + (flip & FLIP_H ? 7 - x : x)];
});

/** A list of tiles in which a tile that is a flipped copy of another is stored once. */
export class TileBank {
  constructor() {
    this.tiles = [];
    this.known = new Map();
  }

  add(t) {
    if (!this.known.has(key(t))) {
      const tile = this.tiles.length;
      this.tiles.push(t);
      for (const flip of [0, FLIP_H, FLIP_V, FLIP_H | FLIP_V]) {
        const k = key(turned(t, flip));
        if (!this.known.has(k)) this.known.set(k, { tile, flip });
      }
    }
    return this.known.get(key(t));
  }
}

/** Cuts a drawing into sprites of 8x8 placed from its middle; empty tiles are left out. */
export function parts(px, palette, bank) {
  const h = px.length;
  const w = px[0].length;
  const list = [];
  for (let y = 0; y < h; y += 8) {
    for (let x = 0; x < w; x += 8) {
      const t = tileAt(px, x, y);
      if (!t.some(Boolean)) continue;
      const { tile, flip } = bank.add(t);
      list.push({ dx: x - w / 2, dy: y - h / 2, tile, attr: flip | palette });
    }
  }
  return list;
}

export function mostOnLine(list) {
  const lines = new Map();
  for (const { dy } of list) for (let y = dy; y < dy + 8; y++) lines.set(y, (lines.get(y) ?? 0) + 1);
  return Math.max(0, ...lines.values());
}

const FONT = readFileSync(new URL("../../tools/font8x8_basic.h", import.meta.url), "utf8")
  .match(/\{\s*(?:0x[0-9A-Fa-f]{2},?\s*){8}\}/g)
  .map((g) => g.match(/0x[0-9A-Fa-f]{2}/g).map((v) => parseInt(v, 16)));

export class Canvas {
  constructor(w, h, fill = PAPER) {
    this.w = w;
    this.h = h;
    this.px = new Uint8Array(w * h).fill(fill);
  }

  rect(x, y, w, h, colour) {
    for (let j = Math.max(0, y); j < Math.min(this.h, y + h); j++) {
      for (let i = Math.max(0, x); i < Math.min(this.w, x + w); i++) this.px[j * this.w + i] = colour;
    }
  }

  /** colours: what the indexes 1, 2 and 3 become; index 0 leaves the picture as it is. */
  draw(px, x, y, colours, scale = 1) {
    px.forEach((row, j) => row.forEach((v, i) => {
      if (v) this.rect(x + i * scale, y + j * scale, scale, scale, colours[v - 1]);
    }));
  }

  copy(from, x, y, scale = 1) {
    for (let j = 0; j < from.h; j++) {
      for (let i = 0; i < from.w; i++) this.rect(x + i * scale, y + j * scale, scale, scale, from.px[j * from.w + i]);
    }
  }

  text(x, y, words, colour = LABEL) {
    [...words.toUpperCase()].forEach((letter, n) => {
      (FONT[letter.charCodeAt(0)] ?? FONT[63]).forEach((bits, j) => {
        for (let i = 0; i < 8; i++) if ((bits >> i) & 1) this.rect(x + n * 8 + i, y + j, 1, 1, colour);
      });
    });
  }

  write(path) {
    const rows = Array.from({ length: this.h }, (_, y) => this.px.subarray(y * this.w, (y + 1) * this.w));
    writeIndexed(path, rows, [...NES_RGB, ...EXTRA_RGB]);
  }
}

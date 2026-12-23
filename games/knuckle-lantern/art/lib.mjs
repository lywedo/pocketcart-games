// Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
// Shared helpers for the art generator: text grids, tile banks, metasprite slicing, previews, screen packing.

import { readFileSync } from "node:fs";
import { writeIndexed } from "../tools/pngio.mjs";

// Preview colours only; they match the PocketCart default palette so previews look like the test screenshots.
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
export const UI = { panel: 64, label: 65, line: 66, dim: 67 };
const UI_RGB = [[36, 36, 44], [230, 230, 230], [70, 70, 84], [150, 150, 160]];

export function grid(text) {
  const lines = text.replace(/\r/g, "").split("\n");
  while (lines.length && !lines[0].trim()) lines.shift();
  while (lines.length && !lines.at(-1).trim()) lines.pop();
  const indent = Math.min(...lines.filter((l) => l.trim()).map((l) => l.match(/^ */)[0].length));
  return lines.map((l) => l.slice(indent).replace(/\s+$/, ""));
}

export function layer(lines, map) {
  const w = Math.max(...lines.map((l) => l.length));
  return lines.map((l) => Array.from({ length: w }, (_, x) => map[l[x]] ?? 0));
}

export const blankPx = (w, h) => Array.from({ length: h }, () => new Array(w).fill(0));

export function cut(px, x0, y0) {
  const t = new Uint8Array(64);
  let any = false;
  for (let y = 0; y < 8; y++) {
    const row = px[y0 + y];
    if (!row) continue;
    for (let x = 0; x < 8; x++) {
      const v = row[x0 + x] ?? 0;
      t[y * 8 + x] = v;
      if (v) any = true;
    }
  }
  return any ? t : null;
}

export const key = (t) => t.join("");

export function flipH(t) {
  const o = new Uint8Array(64);
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) o[y * 8 + x] = t[y * 8 + 7 - x];
  return o;
}

export function flipV(t) {
  const o = new Uint8Array(64);
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) o[y * 8 + x] = t[(7 - y) * 8 + x];
  return o;
}

export class SpriteBank {
  constructor() {
    this.tiles = [];
    this.map = new Map();
  }

  add(t) {
    const hit = this.map.get(key(t));
    if (hit) return hit;
    const id = this.tiles.length;
    this.tiles.push(t);
    const variants = [[t, 0], [flipH(t), 0x40], [flipV(t), 0x80], [flipH(flipV(t)), 0xc0]];
    for (const [v, flip] of variants) if (!this.map.has(key(v))) this.map.set(key(v), { tile: id, flip });
    return this.map.get(key(t));
  }
}

export class BgBank {
  constructor() {
    this.slots = new Array(256).fill(null);
    this.names = new Array(256).fill("");
    this.map = new Map();
  }

  put(id, t, name = "") {
    this.slots[id] = t;
    this.names[id] = name;
    if (!this.map.has(key(t))) this.map.set(key(t), id);
  }

  add(t, name = "") {
    const k = key(t);
    if (this.map.has(k)) return this.map.get(k);
    const id = this.slots.findIndex((s) => s === null);
    if (id < 0) throw new Error(`background tile table is full (adding ${name})`);
    this.put(id, t, name);
    return id;
  }

  get used() {
    return this.slots.filter((s) => s !== null).length;
  }
}

function cutsFor(colHas, w, alignX) {
  const greedy = [];
  for (let c = 0; c < w; ) {
    if (colHas(c)) {
      greedy.push(c);
      c += 8;
    } else c++;
  }
  const aligned = [];
  for (let c = alignX - Math.ceil(alignX / 8) * 8; c < w; c += 8) {
    let any = false;
    for (let x = Math.max(0, c); x < c + 8 && x < w; x++) if (colHas(x)) any = true;
    if (any) aligned.push(c);
  }
  return aligned.length <= greedy.length ? aligned : greedy;
}

// Cuts a pixel layer into 8x8 parts on bands aligned to bandRow, so stacked parts never share a scanline.
export function slice(px, { ax, oy, bandRow, pal, bank, alignX = ax }) {
  const h = px.length;
  const w = Math.max(0, ...px.map((r) => r.length));
  let top = -1;
  let bottom = -1;
  for (let y = 0; y < h; y++) {
    if (px[y].some((v) => v)) {
      if (top < 0) top = y;
      bottom = y;
    }
  }
  if (top < 0) return [];
  const parts = [];
  for (let r0 = bandRow - Math.ceil((bandRow - top) / 8) * 8; r0 <= bottom; r0 += 8) {
    const colHas = (c) => {
      for (let y = r0; y < r0 + 8; y++) if (y >= 0 && y < h && px[y][c]) return true;
      return false;
    };
    for (const x0 of cutsFor(colHas, w, alignX)) {
      const t = cut(px, x0, r0);
      if (!t) continue;
      const { tile, flip } = bank.add(t);
      parts.push({ dx: x0 - ax, dy: r0 - oy, tile, attr: flip | pal });
    }
  }
  return parts;
}

export function linesUsed(parts) {
  const count = new Map();
  for (const p of parts) for (let y = p.dy; y < p.dy + 8; y++) count.set(y, (count.get(y) ?? 0) + 1);
  return Math.max(0, ...count.values());
}

const FONT_FILE = new URL("../tools/font8x8_basic.h", import.meta.url);
export function font8x8() {
  const text = readFileSync(FONT_FILE, "utf8");
  const glyphs = text.match(/\{\s*(?:0x[0-9A-Fa-f]{2},?\s*){8}\}/g);
  return glyphs.map((g) => g.match(/0x[0-9A-Fa-f]{2}/g).map((v) => parseInt(v, 16)));
}

export function glyphTile(rowsBits, colour = 3) {
  const t = new Uint8Array(64);
  rowsBits.forEach((bits, y) => {
    for (let x = 0; x < 8; x++) if ((bits >> x) & 1) t[y * 8 + x] = colour;
  });
  return t;
}

export class Canvas {
  constructor(w, h, fill = UI.panel) {
    this.w = w;
    this.h = h;
    this.px = new Uint8Array(w * h).fill(fill);
  }

  set(x, y, c) {
    if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.px[y * this.w + x] = c;
  }

  rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, c);
  }

  // colours: four NES colour numbers; index 0 is skipped when transparent.
  tile(t, x, y, flip, colours, transparent = true) {
    for (let j = 0; j < 8; j++) {
      for (let i = 0; i < 8; i++) {
        const sx = flip & 0x40 ? 7 - i : i;
        const sy = flip & 0x80 ? 7 - j : j;
        const v = t[sy * 8 + sx];
        if (v || !transparent) this.set(x + i, y + j, colours[v]);
      }
    }
  }

  // Sprite parts in contract order: the first part wins where parts overlap.
  sprite(parts, tiles, ax, ay, facingLeft, palettes, flash = false) {
    for (let n = parts.length - 1; n >= 0; n--) {
      const p = parts[n];
      const x = facingLeft ? ax - p.dx - 8 : ax + p.dx;
      const flip = facingLeft ? p.attr ^ 0x40 : p.attr;
      const pal = flash ? palettes[3] : palettes[p.attr & 3];
      this.tile(tiles[p.tile], x, ay + p.dy, flip, pal);
    }
  }

  scaled(n) {
    const c = new Canvas(this.w * n, this.h * n);
    for (let y = 0; y < c.h; y++) for (let x = 0; x < c.w; x++) c.px[y * c.w + x] = this.px[Math.floor(y / n) * this.w + Math.floor(x / n)];
    return c;
  }

  text(x, y, str, colour = UI.label, scale = 1) {
    const font = font8x8();
    [...str.toUpperCase()].forEach((ch, i) => {
      const g = font[ch.charCodeAt(0)] ?? font[63];
      g.forEach((bits, gy) => {
        for (let gx = 0; gx < 8; gx++) {
          if ((bits >> gx) & 1) this.rect(x + (i * 8 + gx) * scale, y + gy * scale, scale, scale, colour);
        }
      });
    });
  }

  write(path) {
    const rows = [];
    for (let y = 0; y < this.h; y++) rows.push(Array.from(this.px.subarray(y * this.w, (y + 1) * this.w)));
    writeIndexed(path, rows, [...NES_RGB, ...UI_RGB]);
  }
}

// Screen data: $01-$7F n literal bytes follow; $80+k-1, count (0 = 256), k bytes repeated, k at most 32;
// $A0+n-1, one byte: n bytes counting up from it; $00 ends.
export function packScreen(bytes) {
  const end = bytes.length;
  const cost = new Array(end + 1).fill(Infinity);
  const token = new Array(end);
  cost[end] = 1;
  for (let at = end - 1; at >= 0; at--) {
    const left = end - at;
    const offer = (count, head, k) => {
      const size = cost[at + count] + head.length + k;
      if (size < cost[at]) {
        cost[at] = size;
        token[at] = { count, head, k };
      }
    };
    for (let n = 1; n <= Math.min(left, 127); n++) offer(n, [n], n);
    for (let n = 1; n <= Math.min(left, 96); n++) {
      if (bytes[at + n - 1] !== ((bytes[at] + n - 1) & 0xff)) break;
      offer(n, [0xa0 + n - 1], 1);
    }
    for (let k = 1; k <= Math.min(left, 32); k++) {
      for (let n = k; n <= Math.min(left, 256); n++) {
        if (bytes[at + n - 1] !== bytes[at + ((n - 1) % k)]) break;
        offer(n, [0x80 + k - 1, n & 0xff], k);
      }
    }
  }
  const out = [];
  for (let at = 0; at < end; at += token[at].count) {
    out.push(...token[at].head, ...bytes.slice(at, at + token[at].k));
  }
  out.push(0);
  return out;
}

export function unpackScreen(data) {
  const out = [];
  let i = 0;
  for (;;) {
    const t = data[i++];
    if (t === 0) return out;
    if (t < 0x80) {
      for (let n = 0; n < t; n++) out.push(data[i++]);
    } else if (t >= 0xa0) {
      for (let n = 0; n <= t - 0xa0; n++) out.push((data[i] + n) & 0xff);
      i++;
    } else {
      const k = (t & 0x7f) + 1;
      const n = data[i++] || 256;
      for (let j = 0; j < n; j++) out.push(data[i + (j % k)]);
      i += k;
    }
  }
}

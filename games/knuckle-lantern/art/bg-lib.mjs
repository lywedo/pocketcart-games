// Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
// Helpers for the background generator: a 512x240 picture of colour numbers, animated tile banks, band layouts.

import { grid, key } from "./lib.mjs";

export const COLS = 64;
export const ROWS = 30;
export const WIDE = COLS * 8;
export const HIGH = ROWS * 8;
export const BANK_TILES = 128;
export const BANK_BASE = 0x80;

export class Pic {
  constructor(w = WIDE, h = HIGH) {
    this.w = w;
    this.h = h;
    this.px = new Uint8Array(w * h);
    this.pal = Array.from({ length: h >> 4 }, () => new Uint8Array(w >> 4));
  }

  get(x, y) {
    return x >= 0 && y >= 0 && x < this.w && y < this.h ? this.px[y * this.w + x] : 0;
  }

  set(x, y, v) {
    if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.px[y * this.w + x] = v;
  }

  rect(x, y, w, h, v) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, v);
  }

  each(x, y, w, h, fn) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const v = fn(x + i, y + j, i, j);
        if (v !== undefined && v !== null) this.set(x + i, y + j, v);
      }
    }
  }

  line(x0, y0, x1, y1, v) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    const at = (from, to, i) => Math.round(from + ((to - from) * i) / n);
    for (let i = 0; i <= n; i++) this.set(at(x0, x1, i), at(y0, y1, i), v);
  }

  disc(cx, cy, rx, ry, v) {
    this.each(Math.floor(cx - rx), Math.floor(cy - ry), Math.ceil(rx * 2) + 2, Math.ceil(ry * 2) + 2, (x, y) => (
      ((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2 <= 1 ? (typeof v === "function" ? v(x, y) : v) : null));
  }

  // '.' leaves the picture alone, '0'..'3' are colours; map can rename letters.
  stamp(x, y, art, map = {}, flip = false) {
    art.forEach((row, j) => [...row].forEach((ch, i) => {
      const v = ch in map ? map[ch] : "0123".includes(ch) ? Number(ch) : null;
      if (v !== null && v !== undefined) this.set(x + (flip ? row.length - 1 - i : i), y + j, v);
    }));
  }

  palette(col0, row0, col1, row1, p) {
    for (let r = row0 >> 1; r <= row1 >> 1; r++) for (let c = col0 >> 1; c <= col1 >> 1; c++) this.pal[r][c] = p;
  }

  tile(col, row) {
    return Uint8Array.from({ length: 64 }, (_, i) => this.px[(row * 8 + (i >> 3)) * this.w + col * 8 + (i & 7)]);
  }
}

export const art = (text) => grid(text);

// Pixels that differ. On a seam line none may; one that gains or loses the bright colour counts double.
function apart(a, b) {
  let n = 0;
  for (let i = 0; i < 64; i++) {
    if (a[i] === b[i]) continue;
    const edge = i < 8 || i > 55;
    if (edge && (a[i] === 0) !== (b[i] === 0)) return 64;
    n += a[i] === 3 || b[i] === 3 ? 2 : 1;
  }
  return n;
}

export class FrameBank {
  // near: a tile that differs from a stored one by at most this many pixels a frame uses the stored one.
  constructor(name, frames, near = 0) {
    this.near = near;
    this.name = name;
    this.frames = frames;
    this.tiles = [];
    this.lit = [];
    this.map = new Map();
    this.wanted = 0;
  }

  // lit: the same cell's frames during the festival. Two cells share a number only if both pictures agree,
  // so the festival bank never needs two pictures for one number.
  add(seq, lit = null) {
    if (seq.length !== this.frames) throw new Error(`${this.name}: a tile needs ${this.frames} frames`);
    const plain = seq.map(key).join("|");
    const k = lit ? `${plain}#${lit.map(key).join("|")}` : plain;
    if (!this.map.has(k) && this.near) {
      const alike = (a, b) => a.every((t, f) => apart(t, b[f]) <= this.near);
      const close = this.tiles.findIndex((have, i) => (
        alike(seq, have) && (!lit || (this.lit[i] && alike(lit, this.lit[i])))));
      if (close >= 0) this.map.set(k, close);
    }
    if (!this.map.has(k)) {
      this.map.set(k, this.wanted++);
      this.tiles.push(seq);
      this.lit.push(lit);
    }
    if (!this.map.has(plain)) this.map.set(plain, this.map.get(k));
    return BANK_BASE + this.map.get(k);
  }

  get used() {
    return this.wanted;
  }
}

export function attributes(pal, screen) {
  const out = [];
  const at = (r, c) => (r < 15 ? pal[r][screen * 16 + c] : 0);
  for (let ay = 0; ay < 8; ay++) {
    for (let ax = 0; ax < 8; ax++) {
      const [r, c] = [ay * 2, ax * 2];
      out.push(at(r, c) | (at(r, c + 1) << 2) | (at(r + 1, c) << 4) | (at(r + 1, c + 1) << 6));
    }
  }
  return out;
}

export const bandAt = (bands, row) => bands.findLast((b) => b.line <= row * 8);

// Turns painted frames into tile numbers. Rows named in `common` may use only the common bank.
// texts are written in the small font; blank, if given, is the common tile for cells that stay empty.
// colsAt(band) is how many columns can come on screen; the rest repeat the last one and cost no tiles.
export function layout({
  name, pics, litPics = null, bands, common, banks, commonBank, colsAt = () => COLS, texts = [], blank = null,
}) {
  const nt = new Array(COLS * ROWS).fill(0);
  const pal = pics[0].pal.map((r) => [...r]);
  for (let row = 0; row < ROWS; row++) {
    const band = bandAt(bands, row);
    const cols = colsAt(band);
    for (let col = 0; col < COLS; col++) {
      const from = col < cols ? col : cols - 1;
      if (from !== col && !(row & 1) && !(col & 1)) pal[row >> 1][col >> 1] = pal[row >> 1][from >> 1];
      if (common(row)) {
        nt[row * COLS + col] = commonBank.add(pics[0].tile(from, row), `${name} row ${row}`);
        continue;
      }
      const bank = banks[band.bank];
      const seq = Array.from({ length: bank.frames }, (_, f) => pics[f % pics.length].tile(from, row));
      const empty = blank !== null && seq.every((t) => t.every((v) => v === 0));
      const lit = litPics && !band.strip ? litPics.map((p) => p.tile(from, row)) : null;
      nt[row * COLS + col] = empty ? blank : bank.add(seq, lit);
    }
  }
  for (const { row, col, text } of texts) [...text].forEach((ch, i) => (nt[row * COLS + col + i] = ch.charCodeAt(0)));
  const screen = (s) => [
    ...Array.from({ length: ROWS * 32 }, (_, i) => nt[Math.floor(i / 32) * COLS + s * 32 + (i % 32)]),
    ...attributes(pal, s),
  ];
  return { name, nt, pal, bands, bytes: [screen(0), screen(1)] };
}
// Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.

import { cut, flipH, flipV, key } from "./lib.mjs";

function bounds(t) {
  let left = 8;
  let top = 8;
  for (let y = 0; y < 8; y++) {
    for (let x = 0; x < 8; x++) {
      if (!t[y * 8 + x]) continue;
      left = Math.min(left, x);
      top = Math.min(top, y);
    }
  }
  return { left, top };
}

function moved(t, left, top) {
  const o = new Uint8Array(64);
  for (let y = top; y < 8; y++) for (let x = left; x < 8; x++) o[(y - top) * 8 + x - left] = t[y * 8 + x];
  return o;
}

// A tile that is an existing one flipped or slid inside its 8x8 cell is reused with a corrected position.
export class SlideBank {
  constructor() {
    this.tiles = [];
    this.across = new Map();
    this.free = new Map();
  }

  copy() {
    const c = new SlideBank();
    c.tiles = [...this.tiles];
    c.across = new Map(this.across);
    c.free = new Map(this.free);
    return c;
  }

  add(t, freeY = false) {
    const { left, top } = bounds(t);
    const map = freeY ? this.free : this.across;
    const hit = map.get(key(moved(t, left, freeY ? top : 0)));
    if (hit) return { tile: hit.tile, flip: hit.flip, sx: left - hit.left, sy: freeY ? top - hit.top : 0 };
    const tile = this.tiles.length;
    this.tiles.push(t);
    for (const [v, flip] of [[t, 0], [flipH(t), 0x40], [flipV(t), 0x80], [flipH(flipV(t)), 0xc0]]) {
      const b = bounds(v);
      const entry = { tile, flip, left: b.left, top: b.top };
      const kx = key(moved(v, b.left, 0));
      const kxy = key(moved(v, b.left, b.top));
      if (!this.across.has(kx)) this.across.set(kx, entry);
      if (!this.free.has(kxy)) this.free.set(kxy, entry);
    }
    return { tile, flip: 0, sx: 0, sy: 0 };
  }
}

function columns(has, w, alignX) {
  const greedy = [];
  for (let c = 0; c < w; ) {
    if (has(c)) {
      greedy.push(c);
      c += 8;
    } else c++;
  }
  const aligned = [];
  for (let c = alignX - Math.ceil(alignX / 8) * 8; c < w; c += 8) {
    let any = false;
    for (let x = Math.max(0, c); x < c + 8 && x < w; x++) if (has(x)) any = true;
    if (any) aligned.push(c);
  }
  return aligned.length <= greedy.length ? aligned : greedy;
}

export function sliceParts(px, { ax, oy, bandRow, pal, bank, alignX = ax, freeY = false }) {
  const h = px.length;
  const w = Math.max(0, ...px.map((r) => r.length));
  const parts = [];
  for (let r0 = bandRow - Math.ceil(bandRow / 8) * 8; r0 < h; r0 += 8) {
    const has = (c) => {
      for (let y = Math.max(0, r0); y < r0 + 8 && y < h; y++) if (px[y][c]) return true;
      return false;
    };
    for (const x0 of columns(has, w, alignX)) {
      const t = cut(px, x0, r0);
      if (!t) continue;
      const { tile, flip, sx, sy } = bank.add(t, freeY);
      parts.push({ dx: x0 - ax + sx, dy: r0 - oy + sy, tile, attr: flip | pal });
    }
  }
  return parts;
}

export const mirrored = (tl) => {
  const rows = tl.trim().split("\n").map((l) => l.trim());
  const top = rows.map((r) => r + [...r].reverse().join(""));
  return [...top, ...[...top].reverse()].join("\n");
};

export function lineCounts(parts) {
  const count = new Map();
  for (const p of parts) for (let y = p.dy; y < p.dy + 8; y++) count.set(y, (count.get(y) ?? 0) + 1);
  return count;
}

export const mostOnLine = (parts) => Math.max(0, ...lineCounts(parts).values());

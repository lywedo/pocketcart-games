// Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
// Brush tools for the painted dishes: curves, strokes of changing width, filled shapes, 8 by 8 tiles.
// A picture holds colour numbers 0 to 3 of one palette.

export const TILE = 8;
export const CELL = 16;

export class Paper {
  constructor(w, h, fill = 0) {
    this.w = w;
    this.h = h;
    this.px = new Uint8Array(w * h).fill(fill);
  }

  inside(x, y) {
    return x >= 0 && y >= 0 && x < this.w && y < this.h;
  }

  get(x, y) {
    return this.inside(x, y) ? this.px[y * this.w + x] : 0;
  }

  set(x, y, value) {
    if (this.inside(x, y)) this.px[y * this.w + x] = value;
  }

  each(visit) {
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) visit(x, y);
  }

  // '.' leaves the picture alone, '0' to '3' are colours.
  stamp(left, top, rows) {
    rows.forEach((row, y) => [...row].forEach((ch, x) => {
      if (ch !== ".") this.set(left + x, top + y, Number(ch));
    }));
  }

  tile(left, top) {
    return Uint8Array.from({ length: TILE * TILE }, (_, i) => this.get(left + (i % TILE), top + (i >> 3)));
  }
}

export function grid(text, width = CELL) {
  const rows = text.split("\n").map((line) => line.trim()).filter(Boolean);
  rows.forEach((row, i) => {
    if (row.length !== width) throw new Error(`grid row ${i} "${row}" is ${row.length} wide, not ${width}`);
  });
  return rows;
}

export const mirror = (rows) => rows.map((row) => [...row].reverse().join(""));
export const recolour = (rows, map) => rows.map((row) => [...row].map((ch) => map[ch] ?? ch).join(""));
export const paperOf = (rows) => {
  const paper = new Paper(rows[0].length, rows.length);
  paper.stamp(0, 0, rows);
  return paper;
};

const lerp = (a, b, t) => a + (b - a) * t;

function catmull(p0, p1, p2, p3, t) {
  const axis = (i) => 0.5 * (
    2 * p1[i] + (p2[i] - p0[i]) * t
    + (2 * p0[i] - 5 * p1[i] + 4 * p2[i] - p3[i]) * t * t
    + (3 * p1[i] - p0[i] - 3 * p2[i] + p3[i]) * t * t * t);
  return [axis(0), axis(1)];
}

// Points a quarter pixel apart along a smooth curve; each has its place, direction and length so far.
export function curve(points, closed = false) {
  const n = points.length;
  const at = (i) => (closed ? points[(i + n) % n] : points[Math.max(0, Math.min(n - 1, i))]);
  const raw = [];
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const [a, b] = [at(i), at(i + 1)];
    const steps = Math.max(4, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) * 4));
    for (let k = 0; k < steps; k++) raw.push(catmull(at(i - 1), a, b, at(i + 2), k / steps));
  }
  raw.push(at(closed ? 0 : n - 1));
  let s = 0;
  const line = raw.map(([x, y], i) => {
    if (i) s += Math.hypot(x - raw[i - 1][0], y - raw[i - 1][1]);
    const [ax, ay] = raw[Math.max(0, i - 1)];
    const [bx, by] = raw[Math.min(raw.length - 1, i + 1)];
    const d = Math.hypot(bx - ax, by - ay) || 1;
    return { x, y, s, tx: (bx - ax) / d, ty: (by - ay) / d };
  });
  line.forEach((p) => (p.t = p.s / (s || 1)));
  return line;
}

const pick = (value, ...args) => (typeof value === "function" ? value(...args) : value);

// One pixel wide, without the doubled corner pixels that make a thin line look rough.
export function hair(paper, points, value) {
  const path = [];
  for (const p of curve(points)) {
    const [x, y] = [Math.floor(p.x), Math.floor(p.y)];
    const last = path.at(-1);
    if (last && last.x === x && last.y === y) continue;
    path.push({ x, y, t: p.t });
    const n = path.length;
    if (n > 2 && Math.abs(path[n - 3].x - x) === 1 && Math.abs(path[n - 3].y - y) === 1) path.splice(n - 2, 1);
  }
  for (const { x, y, t } of path) {
    const v = pick(value, t, x, y);
    if (v !== null && v !== undefined) paper.set(x, y, v);
  }
}

// A brush stroke; width is a number or a function of the place along the stroke, 0 to 1.
export function stroke(paper, points, width, value) {
  for (const p of curve(points)) {
    const r = pick(width, p.t) / 2;
    if (r <= 0) continue;
    for (let y = Math.floor(p.y - r); y <= p.y + r; y++) {
      for (let x = Math.floor(p.x - r); x <= p.x + r; x++) {
        if (Math.hypot(x + 0.5 - p.x, y + 0.5 - p.y) > Math.max(r, 0.5)) continue;
        const v = pick(value, p.t, x, y);
        if (v !== null && v !== undefined) paper.set(x, y, v);
      }
    }
  }
}

export const swell = (thin, thick) => (t) => lerp(thin, thick, Math.sin(Math.PI * t));
export const taper = (from, to) => (t) => lerp(from, to, t);

export class Mask {
  constructor(paper) {
    this.w = paper.w;
    this.h = paper.h;
    this.on = new Uint8Array(paper.w * paper.h);
  }

  has(x, y) {
    return x >= 0 && y >= 0 && x < this.w && y < this.h && this.on[y * this.w + x] === 1;
  }

  // Pixels of the shape that touch the outside.
  edge(x, y) {
    return this.has(x, y) && !(this.has(x - 1, y) && this.has(x + 1, y) && this.has(x, y - 1) && this.has(x, y + 1));
  }

  each(visit) {
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) if (this.on[y * this.w + x]) visit(x, y);
  }

  minus(other) {
    for (let i = 0; i < this.on.length; i++) if (other.on[i]) this.on[i] = 0;
    return this;
  }
}

export function maskWhere(paper, test) {
  const mask = new Mask(paper);
  for (let y = 0; y < paper.h; y++) {
    for (let x = 0; x < paper.w; x++) if (test(x + 0.5, y + 0.5)) mask.on[y * paper.w + x] = 1;
  }
  return mask;
}

export function maskOf(paper, points, smooth = true) {
  const line = smooth ? curve(points, true) : [...points, points[0]].map(([x, y]) => ({ x, y }));
  return maskWhere(paper, (x, y) => {
    let odd = false;
    for (let i = 1; i < line.length; i++) {
      const [a, b] = [line[i - 1], line[i]];
      if ((a.y > y) !== (b.y > y) && x < a.x + ((y - a.y) * (b.x - a.x)) / (b.y - a.y)) odd = !odd;
    }
    return odd;
  });
}

// Fills a shape and, if given, draws its edge.
export function wash(paper, mask, value, edge = null) {
  mask.each((x, y) => {
    const v = edge !== null && mask.edge(x, y) ? pick(edge, x, y) : null;
    const colour = v ?? pick(value, x, y);
    if (colour !== null && colour !== undefined) paper.set(x, y, colour);
  });
}

export function disc(paper, cx, cy, r, value, edge = null) {
  wash(paper, maskWhere(paper, (x, y) => Math.hypot(x - cx, y - cy) <= r), value, edge);
}

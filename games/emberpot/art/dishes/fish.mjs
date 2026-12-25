// Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
// A carp painted along any curve, from its tail to its mouth. size 1 is a body of 36 pixels.

import { curve, disc, hair, maskOf, stroke, swell, taper, wash } from "./brush.mjs";

export const PALE = 1;
export const BLUE = 2;
export const DEEP = 3;

// Place along the body, half its height above and below the middle line.
const BODY = [
  [0, 3.5, 3.5], [0.12, 6, 5.5], [0.28, 12, 11], [0.45, 17, 15.5], [0.6, 18.5, 17.5], [0.72, 18, 17.5],
  [0.82, 16, 15.5], [0.9, 13, 12.5], [0.96, 9, 8.5], [1, 4.5, 4],
];
const GILL = 0.735;
const SCALE = { step: 8, row: 4.5, radius: 5.6 };
const REACH = 26;
const SMALLEST_SCALES = 0.6;

function widthAt(t, side) {
  let i = 1;
  while (i < BODY.length - 1 && BODY[i][0] < t) i++;
  const [a, b] = [BODY[i - 1], BODY[i]];
  const k = Math.min(1, Math.max(0, (t - a[0]) / (b[0] - a[0])));
  return a[side] + (b[side] - a[side]) * (0.5 * k + 0.5 * k * k * (3 - 2 * k));
}

// For every pixel of the body: how far along it, how far from the middle line, and where it is across, -1 to 1.
function bodyMap(paper, line, size, up) {
  const map = new Array(paper.w * paper.h).fill(null);
  paper.each((x, y) => {
    const [px, py] = [x + 0.5, y + 0.5];
    let best = null;
    let near = (REACH * size) ** 2;
    for (const p of line) {
      const d = (p.x - px) ** 2 + (p.y - py) ** 2;
      if (d < near) [near, best] = [d, p];
    }
    if (!best || Math.abs((px - best.x) * best.tx + (py - best.y) * best.ty) > 0.9) return;
    const b = ((px - best.x) * -best.ty + (py - best.y) * best.tx) * up;
    const v = b / (widthAt(best.t, b < 0 ? 1 : 2) * size);
    if (Math.abs(v) <= 1) map[y * paper.w + x] = { s: best.s / size, t: best.t, b: b / size, v };
  });
  return map;
}

function scaleAt(s, b) {
  const { step, row, radius } = SCALE;
  let top = null;
  for (let j = Math.floor(b / row) - 2; j <= Math.floor(b / row) + 2; j++) {
    const shift = j & 1 ? step / 2 : 0;
    for (let i = Math.floor(s / step) - 1; i <= Math.floor(s / step) + 2; i++) {
      const [cs, cb] = [i * step + shift, j * row];
      const d = Math.hypot(s - cs, (b - cb) * 1.05);
      if (d <= radius && (!top || cs > top.cs)) top = { cs, d };
    }
  }
  return top;
}

function skin({ s, t, b, v }, size) {
  const zone = v < -0.42 ? 2 : v < 0.38 ? 1 : 0;
  if (t < 0.1) return zone ? BLUE : PALE;
  if (size < SMALLEST_SCALES) {
    const mark = (Math.floor(s / 5) + Math.floor(b / 5)) & 1;
    return zone === 2 ? (mark ? BLUE : DEEP) : zone === 1 ? (mark ? PALE : BLUE) : mark ? 0 : PALE;
  }
  const scale = scaleAt(s, b);
  const rim = !scale || scale.d > SCALE.radius - 1.05 / size;
  const shine = scale && scale.d < 2.4 && s > scale.cs - 2.2;
  if (zone === 2) return rim ? DEEP : shine ? PALE : BLUE;
  if (zone === 1) return rim ? BLUE : shine ? 0 : PALE;
  return rim && v < 0.86 ? PALE : 0;
}

function rays(paper, base, rim, count, value) {
  const [from, to] = [curve(base), curve(rim)];
  for (let i = 0; i <= count; i++) {
    const at = (line) => line[Math.round((i / count) * (line.length - 1))];
    const [a, b] = [at(from), at(to)];
    hair(paper, [[a.x, a.y], [(a.x + b.x) / 2 + 0.8, (a.y + b.y) / 2 - 0.8], [b.x, b.y]], value);
  }
}

export function fin(paper, base, rim, { count, fill = PALE, ray = BLUE, edge = BLUE }) {
  const thin = (points) => curve(points).filter((_, i) => i % 8 === 0).map((p) => [p.x, p.y]);
  wash(paper, maskOf(paper, [...thin(base), ...thin(rim).reverse()], false), fill);
  rays(paper, base, rim, count, ray);
  hair(paper, rim, edge);
}

function outline(paper, map) {
  const has = (x, y) => x >= 0 && y >= 0 && x < paper.w && y < paper.h && map[y * paper.w + x];
  paper.each((x, y) => {
    const m = has(x, y);
    if (!m || (has(x - 1, y) && has(x + 1, y) && has(x, y - 1) && has(x, y + 1))) return;
    paper.set(x, y, m.v < 0 || m.t > 0.7 ? DEEP : BLUE);
  });
}

function head(paper, map, at, size, blink) {
  map.forEach((m, i) => {
    if (!m || m.t < GILL) return;
    const blush = Math.hypot((m.t - 0.8) * 90, m.v * 9 - 3) < 4.2;
    paper.px[i] = m.v < -0.62 ? BLUE : m.v < -0.3 || blush ? PALE : 0;
  });
  const gill = [at(GILL + 0.005, -0.9), at(GILL + 0.045, -0.4), at(GILL + 0.05, 0.2), at(GILL, 0.85)];
  stroke(paper, gill, swell(1, 1 + 1.6 * size), DEEP);
  if (size >= SMALLEST_SCALES) hair(paper, [at(GILL + 0.06, -0.7), at(GILL + 0.085, -0.1), at(GILL + 0.06, 0.6)], BLUE);
  const [ex, ey] = at(0.885, -0.3);
  if (blink) {
    disc(paper, ex, ey, 4.4 * size, PALE, DEEP);
    hair(paper, [at(0.85, -0.3), at(0.92, -0.3)], DEEP);
    return;
  }
  disc(paper, ex, ey, Math.max(2.2, 4.4 * size), 0, DEEP);
  disc(paper, ex + 0.6 * size, ey + 0.2, Math.max(1, 2.3 * size), DEEP);
  if (size >= SMALLEST_SCALES) paper.set(Math.floor(ex), Math.floor(ey) - 1, 0);
}

function mouth(paper, line, size) {
  const { x, y, tx, ty } = line.at(-1);
  const to = (along, across) => [x + (tx * along - ty * across) * size, y + (ty * along + tx * across) * size];
  if (size < SMALLEST_SCALES) {
    disc(paper, ...to(1, 0), 1.6, PALE, DEEP);
    return;
  }
  disc(paper, ...to(1.5, -2.4), 2.9 * size, PALE, DEEP);
  disc(paper, ...to(0.2, 2.6), 2.5 * size, PALE, DEEP);
  stroke(paper, [to(-4, 0), to(1, 0.4), to(4, 0.4)], 1.5, DEEP);
}

/** up: -1 turns the back to the other side of the curve. wag bends the tail, flap moves the fins: -1, 0 or 1. */
export function carp(paper, axis, { size = 1, up = 1, behind = null, front = null, wag = 0, flap = 0, blink = false }) {
  const line = curve(axis);
  const map = bodyMap(paper, line, size, up);
  const at = (t, v) => {
    const p = line[Math.round(Math.min(1, Math.max(0, t)) * (line.length - 1))];
    const b = v * widthAt(p.t, v < 0 ? 1 : 2) * size * up;
    return [p.x - p.ty * b, p.y + p.tx * b];
  };
  if (behind) behind(paper);
  else usualFins(paper, line, at, { size, up, wag, flap });
  map.forEach((m, i) => {
    if (m) paper.px[i] = skin(m, size);
  });
  outline(paper, map);
  head(paper, map, at, size, blink);
  outline(paper, map);
  if (front) front(paper);
  else {
    const [a, b, c] = [at(0.6, 0.45), at(0.64, 0.35), at(0.68, 0.2)];
    const tip = [at(0.42, 1.5 + flap * 0.15), at(0.5, 1.75 + flap * 0.15), at(0.6, 1.6), at(0.68, 1.15)];
    fin(paper, [a, b, c], tip, { count: Math.round(7 * size), edge: DEEP });
  }
  mouth(paper, line, size);
}

function usualFins(paper, line, at, { size, up, wag, flap }) {
  const { x, y, tx, ty } = line[0];
  const to = (back, across) => [x + (-tx * back - ty * across * up) * size, y + (-ty * back + tx * across * up) * size];
  const lift = wag * 3;
  const rim = [to(34, -20 + lift), to(31, -12 + lift), to(19, -3 + lift / 2), to(17, 0), to(22, 5 + lift / 2), to(34, 11 + lift), to(37, 16 + lift)];
  fin(paper, [to(-6, -3), to(-4, 0), to(-6, 3)], rim, { count: Math.round(13 * size), edge: DEEP });
  stroke(paper, [to(-6, -4), to(9, -10), to(22, -16 + lift), to(35, -21 + lift)], taper(1 + 1.6 * size, 1), DEEP);
  stroke(paper, [to(-6, 3), to(9, 6), to(23, 12 + lift), to(37, 16 + lift)], taper(1 + 1.6 * size, 1), DEEP);
  const wave = 1 + flap * 0.08;
  fin(paper, [at(0.32, -0.9), at(0.42, -0.95), at(0.54, -0.95), at(0.68, -0.9)],
    [at(0.22, -1.75 * wave), at(0.3, -2.05 * wave), at(0.42, -2.05 * wave), at(0.54, -1.95), at(0.64, -1.5)],
    { count: Math.round(11 * size), edge: DEEP });
  fin(paper, [at(0.2, 0.9), at(0.26, 0.9), at(0.32, 0.9)], [at(0.1, 2.3), at(0.18, 2.2), at(0.27, 1.7)], { count: Math.round(5 * size) });
}

/** One breaking wave: a back that rises to a curl, water lines that follow it, foam along the lip. */
export function wave(paper, { back, belly, lines, foam, curl }, phase = 0) {
  wash(paper, maskOf(paper, [...back, ...[...belly].reverse()]), 0);
  const [outer, inner] = [curve(back), curve(belly)];
  const between = (k) => Array.from({ length: 9 }, (_, i) => {
    const [a, b] = [outer, inner].map((c) => c[Math.round((i / 8) * (c.length - 1))]);
    return [a.x + (b.x - a.x) * k, a.y + (b.y - a.y) * k];
  });
  for (const [k, width, value] of lines) stroke(paper, between(k), width, value);
  stroke(paper, back, swell(1, 2.4), DEEP);
  for (const [points, width, value] of curl) stroke(paper, points, width, value);
  foam.forEach(([x, y, r], i) => {
    const turn = ((phase + i) * Math.PI) / 2;
    disc(paper, x + Math.round(Math.cos(turn)), y + Math.round(Math.sin(turn) * 1.4), r, 0, BLUE);
  });
}

export const moveWave = (w, dx, dy, mirror = null) => {
  const p = ([x, y, ...rest]) => [mirror === null ? x + dx : mirror - x, y + dy, ...rest];
  return {
    back: w.back.map(p), belly: w.belly.map(p), lines: w.lines, foam: w.foam.map(p),
    curl: w.curl.map(([points, width, value]) => [points.map(p), width, value]),
  };
};

/** A water line that travels: phase is a quarter of its wave. */
export function waterLine(paper, x0, x1, y, value, phase = 0) {
  const points = Array.from({ length: Math.round((x1 - x0) / 6) + 1 }, (_, i) => (
    [x0 + i * 6, y + Math.sin(i * 1.3 + (phase * Math.PI) / 2) * 1.3]));
  hair(paper, points, value);
}

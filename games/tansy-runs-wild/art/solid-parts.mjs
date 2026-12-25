// Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
// Shapes for the live solids that may lean and turn within a pose. A shape tells whether it holds a point.
// x is her left, y the way she faces, z up; the middle of the ground is 0, 0, 0.

import { solid } from "../tools/stack-shapes.mjs";
import { lines } from "./rows.mjs";

const TURN = Math.PI / 128;

/** `near`: a ball that holds the whole shape, so that a build looks at few cells. */
const shape = (near, holds) => Object.assign(holds, { near });

export const ball = (rx, ry = rx, rz = rx) =>
  shape([0, 0, 0, Math.max(rx, ry, rz)], (x, y, z) => (x / rx) ** 2 + (y / ry) ** 2 + (z / rz) ** 2 <= 1);

export const block = (wide, deep, high) =>
  shape([0, 0, 0, Math.hypot(wide, deep, high) / 2], (x, y, z) => Math.abs(x) < wide / 2 && Math.abs(y) < deep / 2 && Math.abs(z) < high / 2);

/** A round bar along z from 0 to `high`, `from` and `to` its radii below and above; `squash` flattens it in y. */
export const cone = (from, to, high, squash = 1) =>
  shape([0, 0, high / 2, Math.hypot(Math.max(from, to) * Math.max(1, squash), high / 2)], (x, y, z) =>
    z >= 0 && z < high && Math.hypot(x, y / squash) <= from + ((to - from) * z) / high);

export const ring = (inner, outer, high) =>
  shape([0, 0, high / 2, Math.hypot(outer, high / 2)], (x, y, z) => {
    const far = Math.hypot(x, y);
    return z >= 0 && z < high && far >= inner && far <= outer;
  });

/** Everything nearer than r to the line from a to b, where it is `thin`. */
export const limb = (a, b, r, thin = r) => {
  const along = b.map((v, i) => v - a[i]);
  const long = along.reduce((sum, v) => sum + v * v, 0) || 1;
  const near = [...a.map((v, i) => (v + b[i]) / 2), Math.sqrt(long) / 2 + Math.max(r, thin)];
  return shape(near, (x, y, z) => {
    const t = Math.max(0, Math.min(1, ((x - a[0]) * along[0] + (y - a[1]) * along[1] + (z - a[2]) * along[2]) / long));
    return Math.hypot(x - a[0] - along[0] * t, y - a[1] - along[1] * t, z - a[2] - along[2] * t) <= r + (thin - r) * t;
  });
};

/** Rows of ink that stand upright and face y; `.` is nothing there, the last row stands on z 0. */
export const sign = (rows, thick = 1) => {
  const text = rows.trim().split("\n").map((row) => row.trim());
  const [wide, high] = [text[0].length, text.length];
  return shape([0, 0, high / 2, Math.hypot(wide, thick, high) / 2], (x, y, z) => {
    if (y < -thick / 2 || y >= thick / 2 || z < 0 || z >= high) return false;
    const ink = text[high - 1 - Math.floor(z)][Math.floor(x + wide / 2)];
    return ink && ink !== "." ? ink : false;
  });
};

export const both = (a, b) => shape(a.near, (x, y, z) => a(x, y, z) && b(x, y, z));
export const without = (a, b) => shape(a.near, (x, y, z) => a(x, y, z) && !b(x, y, z));

/** Turned and then moved. Angles count 256 to a full turn: yaw about z, tip about x, roll about y. */
export function moved(from, [mx = 0, my = 0, mz = 0] = [], { yaw = 0, tip = 0, roll = 0 } = {}) {
  const [cy, sy, ct, st, cr, sr] = [yaw, tip, roll].flatMap((a) => [Math.cos(a * TURN), Math.sin(a * TURN)]);
  const [nx, ny, nz, reach] = from.near;
  const [rx, rz] = [nx * cr + nz * sr, nz * cr - nx * sr];
  const [ty, tz] = [ny * ct - rz * st, ny * st + rz * ct];
  const near = [rx * cy - ty * sy + mx, rx * sy + ty * cy + my, tz + mz, reach];
  return shape(near, (x0, y0, z0) => {
    let [x, y, z] = [x0 - mx, y0 - my, z0 - mz];
    [x, y] = [x * cy + y * sy, y * cy - x * sy];
    [y, z] = [y * ct + z * st, z * ct - y * st];
    [z, x] = [z * cr + x * sr, x * cr - z * sr];
    return from(x, y, z);
  });
}

export const placed = (pairs, at, turn) => pairs.map(([from, ink]) => [moved(from, at, turn), ink]);

/** Turned about the point `at`, which stays where it is. */
export const turned = (pairs, turn, at = [0, 0, 0]) => placed(placed(pairs, at.map((v) => -v)), at, turn);

const span = (middle, reach, room, half) => [Math.max(0, Math.floor(middle - reach + half)), Math.min(room, Math.ceil(middle + reach + half))];

const RIM = "#";
const AROUND = [-1, 0, 1].flatMap((dy) => [-1, 0, 1].map((dx) => [dx, dy]));

/** A drawing's rows without its rim, which PocketCart draws round every solid. */
export function bare(art) {
  const rows = lines(art);
  const at = (x, y) => rows[y]?.[x] ?? ".";
  return rows.map((row, y) => [...row].map((ch, x) => (ch === RIM && AROUND.some(([dx, dy]) => at(x + dx, y + dy) === ".") ? "." : ch)));
}

/** reach(column, row, ink) lists [from, to, ink] along the axis that the drawing lacks. */
export function embossed(made, art, reach, { front = false, middle, lift = 0 } = {}) {
  const rows = bare(art);
  const [halfX, halfY] = [made.wide / 2, made.deep / 2];
  rows.forEach((row, line) => row.forEach((ch, column) => {
    if (ch === ".") return;
    const [flat, z] = [column - (middle ?? row.length / 2), rows.length - 1 - line + lift];
    for (const [from, to, ink = ch] of reach(column, line, ch) ?? []) {
      for (let i = Math.round(from); i < Math.round(to); i++) {
        made.set((front ? flat : i) + halfX, (front ? i : flat) + halfY, z, ink.charCodeAt(0));
      }
    }
  }));
  return made;
}

/** Builds a solid from [shape, ink] pairs; a later one paints over the ones before. Ink "." cuts away. */
export function shaped([wide, deep, high], pairs) {
  const made = solid(wide, deep, high);
  for (const [from, ink] of pairs) {
    const [mx, my, mz, reach] = from.near;
    const [x0, x1] = span(mx, reach, wide, wide / 2);
    const [y0, y1] = span(my, reach, deep, deep / 2);
    const [z0, z1] = span(mz, reach, high, 0);
    for (let z = z0; z < z1; z++) {
      for (let y = y0; y < y1; y++) {
        for (let x = x0; x < x1; x++) {
          const hit = from(x + 0.5 - wide / 2, y + 0.5 - deep / 2, z + 0.5);
          if (!hit) continue;
          const paint = hit === true ? ink : hit;
          made.set(x, y, z, paint === "." ? 0 : paint.charCodeAt(0));
        }
      }
    }
  }
  return made;
}

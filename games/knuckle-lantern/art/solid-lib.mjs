// Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
// More shapes for the live solids: round things that lie on their side, and paint on a finished surface.

import { solid } from "../tools/stack-shapes.mjs";

const TURN = 2 * Math.PI;
export const around = (angle) => ((angle % TURN) + TURN) % TURN;
/** Which of `count` equal parts of a turn an angle lies in, and how far along it is, from 0 to 1. */
export const part = (angle, count) => {
  const at = (around(angle) * count) / TURN;
  return [Math.floor(at), at % 1];
};
export const mirrored = (rows) => rows.map((row) => row + [...row].reverse().join(""));
export const rowsOf = (text) => text.split("\n").map((row) => row.trim()).filter(Boolean);
export const flipped = (rows) => rows.map((row) => [...row].reverse().join(""));

/** Fills where `ink(x, y, z)` names one: x and y count from the middle of the slice, z from the ground. */
export function shape(s, ink, from = 0, to = s.high) {
  for (let z = from; z < to; z++) {
    for (let y = 0; y < s.deep; y++) {
      for (let x = 0; x < s.wide; x++) {
        const name = ink(x + 0.5 - s.wide / 2, y + 0.5 - s.deep / 2, z + 0.5);
        if (name) s.set(x, y, z, name === "." ? 0 : name.charCodeAt(0));
      }
    }
  }
  return s;
}

/** The same, but only over cells that are filled already. `was` is the ink a cell has. */
export function paint(s, ink) {
  return shape(s, (x, y, z) => {
    const was = s.get(Math.floor(x + s.wide / 2), Math.floor(y + s.deep / 2), Math.floor(z));
    return was ? ink(x, y, z, String.fromCharCode(was)) : null;
  });
}

export const ball = (s, z, wide, deep, high, ink, { x: atX = 0, y: atY = 0 } = {}) => shape(s, (x, y, up) => (
  ((x - atX) / (wide / 2)) ** 2 + ((y - atY) / (deep / 2)) ** 2 + ((up - z - high / 2) / (high / 2)) ** 2 <= 1 ? ink : null));

/** A round bar from left to right; `widths` holds its thickness for every cell along it. */
export const bar = (s, z, widths, ink, { x: atX = 0, y: atY = 0 } = {}) => shape(s, (x, y, up) => {
  const at = Math.floor(x - atX + widths.length / 2);
  const wide = widths[at] ?? 0;
  return 4 * ((y - atY) ** 2 + (up - z) ** 2) <= wide * wide && wide ? (typeof ink === "function" ? ink(at, y - atY, up - z) : ink) : null;
});

/** A round bar from the back to the front. */
export const pole = (s, z, widths, ink, { x: atX = 0, y: atY = 0 } = {}) => shape(s, (x, y, up) => {
  const at = Math.floor(y - atY + widths.length / 2);
  const wide = widths[at] ?? 0;
  return 4 * ((x - atX) ** 2 + (up - z) ** 2) <= wide * wide && wide ? (typeof ink === "function" ? ink(at, x - atX, up - z) : ink) : null;
});

/** A disc that stands upright and faces the viewer. */
export const disc = (s, z, across, thick, ink, { x: atX = 0, y: atY = 0 } = {}) => shape(s, (x, y, up) => (
  Math.abs(y - atY) <= thick / 2 && 4 * ((x - atX) ** 2 + (up - z) ** 2) <= across * across ? ink : null));

/** A picture stood up through the solid from front to back, so that its outline is cut out of a board. */
export const board = (s, z, rows, thick, { x = 0, y = 0 } = {}) => s.front(z, rows, thick, { x, y: y + thick / 2 });

export { solid };

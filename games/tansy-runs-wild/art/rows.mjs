// Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
// Puts drawings written as rows of characters together.

const TILE = 8;

export const lines = (art) => art.trim().split("\n").map((row) => row.trim());
export const joined = (rows) => rows.join("\n");
export const upsideDown = (art) => joined(lines(art).reverse());
export const mirror = (art) => joined(lines(art).map((row) => [...row].reverse().join("")));
export const stacked = (...arts) => joined(arts.flatMap(lines));

export const withRows = (art, first, rows) => {
  const all = lines(art);
  all.splice(first, lines(rows).length, ...lines(rows));
  return joined(all);
};

export const beside = (...arts) => {
  const all = arts.map(lines);
  return joined(all[0].map((_, y) => all.map((rows) => rows[y]).join("")));
};

/** A quarter turn, clockwise. */
export const turned = (art) => {
  const rows = lines(art).reverse();
  return joined([...rows[0]].map((_, x) => rows.map((row) => row[x]).join("")));
};

export const whole = (half) => beside(half, mirror(half));

const redrawn = (art, colourAt) => {
  const rows = lines(art);
  return joined(rows.map((row, y) => [...row].map((ch, x) => colourAt(ch, x, y, rows)).join("")));
};

/** Draws `patch` over a drawing at x, y. `_` leaves the pixel under it as it is, `.` cuts a hole. */
export const patched = (art, x, y, patch) => {
  const over = lines(patch);
  return redrawn(art, (ch, px, py) => {
    const put = over[py - y]?.[px - x] ?? "_";
    return put === "_" ? ch : put;
  });
};

/** Moves every column down by down(x) pixels, inside the same frame. */
export const bent = (art, down) => redrawn(art, (_, x, y, rows) => rows[y - down(x)]?.[x] ?? ".");

/** Layers for a drawing whose 8 by 8 squares have palettes of their own: one digit a square. */
export const coloured = (arts, x, y, squares) => {
  const rows = lines(squares);
  const paletteAt = (px, py) => Number(rows[Math.floor(py / TILE)][Math.floor(px / TILE)]);
  return [...new Set(rows.join(""))].map(Number).map((palette) => ({
    art: [arts].flat().map((art) => redrawn(art, (ch, px, py) => (paletteAt(px, py) === palette ? ch : "."))),
    x, y, palette,
  }));
};

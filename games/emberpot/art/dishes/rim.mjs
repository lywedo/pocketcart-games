// Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
// The dish's rim and the table cloth around it, in palette 0. Each dish has its own band on the same frame.

import { CELL, Paper, TILE } from "./brush.mjs";

const PALE = 1;
const MIDDLE = 2;
const DARK = 3;
const LIP = 6;
const BAND = 8;
const FROM = 10;
const HALF = TILE / 2;

export const cloth = (x, y) => ((x + y) % 4 === 0 && (x - y) % 8 === 0 ? MIDDLE : DARK);

const wrap = (value, size) => ((value % size) + size) % size;

// Each takes the depth inside the band, the place along it, and the phase, 0 or 1.
const BANDS = {
  waves(d, s, phase) {
    const place = wrap(s, TILE) - HALF;
    const reach = 3.6 * Math.sqrt(Math.max(0, 1 - (place / HALF) ** 2));
    const lit = (Math.floor(s / TILE) + phase) % 2 === 1;
    if (d < reach - 1) return lit && d < 2 && Math.abs(place) < 1.2 ? 0 : MIDDLE;
    if (d < reach) return DARK;
    return d < 3.5 ? PALE : 0;
  },
  leaves(d, s, phase) {
    const place = wrap(s, 2 * TILE) - TILE;
    const reach = 4.6 * (1 - Math.abs(place) / TILE);
    if (d < reach - 1) return Math.abs(place) < 1 ? (phase ? 0 : PALE) : MIDDLE;
    if (d < reach) return DARK;
    return d < 1.5 ? PALE : 0;
  },
  drips(d, s, phase) {
    const which = wrap(Math.floor(s / HALF), 4);
    const long = [3.8, 1.6, 2.8, 1.2][which] + (phase && which % 2 === 0 ? 1 : 0);
    const place = Math.abs(wrap(s, HALF) - HALF / 2);
    if (d < long && place < 1.6) return place < 0.6 && d < long - 1.4 ? PALE : MIDDLE;
    return d < 1 ? MIDDLE : d < long + 1 && place < 1.6 ? DARK : 0;
  },
};

const TOPS = {
  waves: ["33333333", "00000000", "22222222", "32222223", "03222230", "10333301", "11000011", "00000000"],
  leaves: ["33333333", "00000000", "22222222", "22222222", "32211223", "03211230", "10322301", "11033011"],
  drips: ["33333333", "00000000", "22222222", "22122212", "32122312", "02320020", "02200030", "03300000"],
};

/** Row 3: one tile in every column, the top of the rim. */
export const separator = (band) => TOPS[band];

/** A small dish on the cloth of a card, with the same rim. Its corners are quarter circles of the given radius. */
export function paintTray(paper, { left, top, wide, high, radius = CELL, band = "waves", phase = 0 }) {
  for (let y = top; y < top + high; y++) {
    for (let x = left; x < left + wide; x++) {
      const [px, py] = [x + 0.5 - left, y + 0.5 - top];
      const [side, up] = [Math.min(px, wide - px), Math.min(py, high - py)];
      let [depth, along] = side < up ? [side, py] : [up, px];
      if (side < radius && up < radius) {
        depth = radius - Math.hypot(radius - side, radius - up);
        along = (Math.atan2(radius - up, radius - side) / (Math.PI / 2)) * Math.round((radius * 1.2) / TILE) * TILE;
      }
      if (depth < 0) continue;
      paper.set(x, y, depth < 2 ? 0 : depth < 4 ? MIDDLE : depth > 10 ? 0 : BANDS[band](depth - 4, along, phase));
    }
  }
}

/** The left and right edges beside the field, and the bottom edge with its two round corners. */
export function paintRim(wide, high, band, phase) {
  const inner = BANDS[band];
  const at = (d, s, x, y) => {
    if (d < LIP - 1) return cloth(x, y);
    if (d < LIP) return DARK;
    if (d < BAND) return 0;
    return d < FROM ? MIDDLE : inner(d - FROM, s, phase);
  };
  const paper = new Paper(wide, high);
  paper.each((x, y) => {
    const [px, py] = [x + 0.5, y + 0.5];
    const side = Math.min(px, wide - px);
    const below = high - py;
    if (side >= CELL && below >= CELL) return;
    if (side < CELL && below < CELL) {
      const [ax, ay] = [CELL - side, CELL - below];
      const angle = Math.atan2(ay, ax) / (Math.PI / 2);
      paper.set(x, y, at(CELL - Math.hypot(ax, ay), angle * 2 * TILE, x, y));
    } else {
      paper.set(x, y, side < CELL ? at(side, py, x, y) : at(below, px, x, y));
    }
  });
  return paper;
}

// Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
// Ground that moves: the four streams of dish 2 and the kiln vents of dish 3, four drawings for each.

import { CELL, Paper, disc } from "./brush.mjs";
import { BLUE, DEEP, PALE } from "./fish.mjs";
import { CLAY } from "./things.mjs";

const PAINTING = 1;
const FRAMES = 4;
const PERIOD = 8;
const frames = (paint) => Array.from({ length: FRAMES }, (_, f) => {
  const paper = new Paper(CELL, CELL);
  paint(paper, f);
  return paper;
});

// along runs with the water, across from one bank to the other; both 0 to 15.
function water(along, across, f) {
  const edge = Math.min(across, 15 - across);
  if (edge === 0) return PALE;
  if (edge === 1) return DEEP;
  const middle = Math.floor(Math.abs(across - 7.5));
  const place = (((along + middle - f * (PERIOD / FRAMES)) % PERIOD) + PERIOD) % PERIOD;
  if (place < 2) return 0;
  return place === 2 ? PALE : BLUE;
}

const stream = (turn) => ({
  palette: PAINTING,
  frames: frames((paper, f) => paper.each((x, y) => paper.set(x, y, water(...turn(x, y), f)))),
});

export const streams = {
  right: stream((x, y) => [x, y]),
  left: stream((x, y) => [15 - x, y]),
  down: stream((x, y) => [y, x]),
  up: stream((x, y) => [15 - y, x]),
};

const [LIGHT, BODY, DARK] = [1, 2, 3];

function grate(paper, glow) {
  paper.each((x, y) => {
    const side = Math.min(x, 15 - x, y, 15 - y);
    if (side === 0) return;
    if (side === 1) paper.set(x, y, DARK);
    else if (side === 2) paper.set(x, y, y < 8 ? LIGHT : BODY);
    else paper.set(x, y, x % 4 === 1 ? BODY : glow(x, y));
  });
}

const PUFFS = [[8, 8, 3], [5, 6, 3.4], [11, 9, 3.6], [8, 4, 3]];

export const vents = {
  vent: { palette: CLAY, frames: frames((paper) => grate(paper, () => DARK)) },
  ventWarn: { palette: CLAY, frames: frames((paper, f) => grate(paper, (x, y) => ((y + f * 2) % 6 < 3 ? LIGHT : f % 2 ? 0 : BODY))) },
  ventSteam: {
    palette: CLAY,
    frames: frames((paper, f) => {
      grate(paper, () => LIGHT);
      PUFFS.forEach(([x, y, r], i) => {
        const rise = (f + i) % FRAMES;
        disc(paper, x + (rise & 1 ? 1 : -1), y + 3 - rise * 1.6, r + rise * 0.5, 0, LIGHT);
      });
    }),
  },
};

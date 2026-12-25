// Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
// The Cat's paw from above, in the clay palette: 1 cream, 2 ginger, 3 dark. Pose 1 has its claws out.

import { CELL, Paper, disc, hair, maskOf, stroke, wash } from "./brush.mjs";

const [CREAM, GINGER, DARK] = [1, 2, 3];
const ACROSS = 3 * CELL;
const BLOCKS_OF_CAT = 16;
const MIDDLE = ACROSS / 2;

const fur = (x, y) => (((x & 7) === 2 && (y & 7) < 2) || ((x & 7) === 6 && (y & 7) > 4) ? CREAM : GINGER);

function arm(paper) {
  const [left, right] = [5, ACROSS - 6];
  paper.each((x, y) => {
    if (x < left || x > right) return;
    const edge = x === left || x === right;
    const lit = x < left + 3;
    paper.set(x, y, edge ? DARK : lit ? CREAM : fur(x, y));
  });
  for (const side of [-1, 1]) {
    for (const y of [3, 11]) {
      const from = MIDDLE + side * (MIDDLE - 6);
      stroke(paper, [[from, y - 2], [from - side * 6, y], [from - side * 11, y + 1]], (t) => 2.8 - 2 * t, DARK);
    }
  }
}

const TOES = [[9, 32], [19, 37], [29, 37], [39, 32]];

function paw(paper, out) {
  const shape = maskOf(paper, [[5, -6], [5, 4], [2, 14], [2, 28], [10, 38], [24, 40], [38, 38], [46, 28], [46, 14], [42, 4], [42, -6]]);
  wash(paper, shape, (x, y) => (x < 7 && y > 6 ? CREAM : fur(x, y)), DARK);
  TOES.forEach(([x, y], i) => {
    const away = out ? (i - 1.5) * 1.2 : 0;
    const [cx, cy] = [x + away, y + (out ? 1 : 0)];
    if (out) {
      const claw = maskOf(paper, [[cx - 2.4, cy + 4], [cx + 2.4, cy + 4], [cx + away * 0.4, cy + 10]], false);
      wash(paper, claw, 0, DARK);
    }
    disc(paper, cx, cy, 6.6, CREAM, DARK);
    disc(paper, cx + 1, cy - 2, 4, GINGER);
    hair(paper, [[cx - 1, cy + 3], [cx - 1, cy + 5]], DARK);
    hair(paper, [[cx + 2, cy + 3], [cx + 2, cy + 5]], DARK);
  });
  for (const side of [-1, 1]) {
    stroke(paper, [[MIDDLE + side * 21, 9], [MIDDLE + side * 14, 12], [MIDDLE + side * 9, 12]], (t) => 3 - 2 * t, DARK);
    stroke(paper, [[MIDDLE + side * 21, 18], [MIDDLE + side * 15, 20], [MIDDLE + side * 11, 20]], (t) => 3 - 2 * t, DARK);
  }
  stroke(paper, [[MIDDLE, 3], [MIDDLE, 10], [MIDDLE, 16]], (t) => 2.6 - 1.6 * t, DARK);
}

export const PAW_BOX = { from: 3, columns: 3, rows: 3 };
export const TAIL_BOX = { from: 0, columns: 3, rows: 2 };

/** Blocks 0 to 2 the arm, 3 to 11 the paw, 12 to 15 the eyes, all in one row. */
export function catBlocks(pose, eyes = null) {
  const out = new Paper(BLOCKS_OF_CAT * CELL, CELL);
  const copy = (from, top, block) => {
    for (let y = 0; y < CELL; y++) for (let x = 0; x < ACROSS; x++) out.set(block * CELL + x, y, from.get(x, top + y));
  };
  const upper = new Paper(ACROSS, CELL);
  arm(upper);
  copy(upper, 0, 0);
  const lower = new Paper(ACROSS, 3 * CELL);
  paw(lower, pose === 1);
  for (let row = 0; row < 3; row++) copy(lower, row * CELL, 3 + row * 3);
  if (eyes) for (let y = 0; y < CELL; y++) for (let x = 0; x < 4 * CELL; x++) out.set(12 * CELL + x, y, eyes.get(x, y));
  return out;
}

const TAIL_LONG = 3 * CELL;
const TAIL_HIGH = 2 * CELL;

// One piece of body, then the tip; the body repeats, so its stripe falls once in 16 pixels.
function tail(pose) {
  const paper = new Paper(TAIL_LONG, TAIL_HIGH);
  const half = pose ? 14 : 11.5;
  paper.each((x, y) => {
    const across = Math.abs(y - 15.5);
    const ragged = pose && x % 4 < 2 ? 1.6 : 0;
    const reach = half - ragged - (x > 30 ? ((x - 30) / 16) ** 2 * half : 0);
    if (across > reach || x > 46) return;
    if (across > reach - 1.4 || x === 46) paper.set(x, y, DARK);
    else if (x > 35) paper.set(x, y, CREAM);
    else if ((x + Math.floor(across / 3)) % 16 < 4 && across > 3) paper.set(x, y, DARK);
    else paper.set(x, y, y < 8 && x % 4 === 1 ? CREAM : fur(x, y));
  });
  return paper;
}

/** Blocks 0 to 5 the tail that sweeps to the right, 6 to 11 the one that sweeps to the left; two rows each. */
export function tailBlocks(pose) {
  const out = new Paper(BLOCKS_OF_CAT * CELL, CELL);
  const paper = tail(pose);
  for (let block = 0; block < 12; block++) {
    const [left, top] = [(block % 3) * CELL, (Math.floor(block / 3) % 2) * CELL];
    for (let y = 0; y < CELL; y++) {
      for (let x = 0; x < CELL; x++) {
        const at = left + x;
        out.set(block * CELL + x, y, paper.get(block < 6 ? at : TAIL_LONG - 1 - at, top + y));
      }
    }
  }
  return out;
}

/** Two open eyes, 32 by 16 each; the game puts the pupils on them. */
export function catEyes(pose) {
  const paper = new Paper(4 * CELL, CELL);
  for (const [middle, slant] of [[16, 1], [48, -1]]) {
    paper.each((x, y) => {
      const a = (x + 0.5 - middle) / 15;
      if (Math.abs(a) >= 1) return;
      const line = 8 - a * slant * -2;
      const high = (pose ? 7 : 6) * Math.sqrt(1 - a * a);
      const off = Math.abs(y + 0.5 - line);
      if (off < high) paper.set(x, y, off > high - 1.5 ? DARK : off > high - 3 ? GINGER : CREAM);
    });
  }
  return paper;
}

/** For looking at: the arm above the paw. */
export function pawPicture(pose) {
  const blocks = catBlocks(pose);
  const out = new Paper(ACROSS, 5 * CELL);
  [0, 0, 3, 6, 9].forEach((block, row) => {
    for (let y = 0; y < CELL; y++) for (let x = 0; x < ACROSS; x++) out.set(x, row * CELL + y, blocks.get(block * CELL + x, y));
  });
  return out;
}

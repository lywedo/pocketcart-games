// Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
// The floor around the painting: eight cells whose lines join in any order, so no pattern repeats in rows.

import { CELL, Paper, disc, hair } from "./brush.mjs";

const PALE = 1;
const MIDDLE = 2;
const CRACK = 5;
const JOIN = 9;

function cracks(paper, top, bottom, k) {
  const middle = [[7, 6], [3, 8], [9, 5], [6, 9], [2, 6], [8, 8], [5, 5], [10, 7]][k];
  if (top) hair(paper, [[CRACK, 0], [(CRACK + middle[0]) / 2 + 1, middle[1] / 2], middle], PALE);
  if (bottom) hair(paper, [middle, [(CRACK + middle[0]) / 2 - 1, middle[1] + 4], [CRACK, 15.9]], PALE);
  if (top || bottom) hair(paper, [middle, [middle[0] + (k & 1 ? 5 : -2), middle[1] + (k & 2 ? 3 : -3)]], PALE);
}

function swellLine(paper, points) {
  hair(paper, points.map(([x, y]) => [x, y + 2]), PALE);
  hair(paper, points.map(([x, y]) => [x, y + 1]), PALE);
  hair(paper, points, MIDDLE);
}

// Each draws a cell whose line reaches the left edge, the right edge or both, always at height JOIN.
const LINES = {
  water(paper, left, right, other) {
    const y = JOIN;
    if (left && right) {
      swellLine(paper, other ? [[0, y], [5, y - 3], [10, y - 2], [15.9, y]] : [[0, y], [4, y + 2], [10, y + 2], [15.9, y]]);
      if (other) hair(paper, [[3, 13], [8, 12], [13, 13]], PALE);
      else disc(paper, 8, 5, 1.8, 0, MIDDLE);
    } else if (left) {
      swellLine(paper, [[0, y], [4, y + 2], [9, y + 1]]);
      hair(paper, other
        ? [[9, y + 1], [12.5, y - 2], [11, y - 5.5], [7.5, y - 5], [7.5, y - 2.5], [9.5, y - 2.5]]
        : [[9, y + 1], [12.5, y + 0.5], [13, y - 2.5], [10.5, y - 3.5], [9.5, y - 1.8]], MIDDLE);
    } else {
      swellLine(paper, [[7, y + 1], [11, y + 2], [15.9, y]]);
      hair(paper, other
        ? [[7, y + 1], [3.5, y - 1.5], [4.5, y - 5.5], [8, y - 5.5], [8.5, y - 3], [6.5, y - 2.5]]
        : [[7, y + 1], [3, y + 0.5], [2.6, y - 2.5], [5, y - 3.5], [6.3, y - 1.8]], MIDDLE);
    }
  },
  mist(paper, left, right, other) {
    const y = JOIN;
    const bank = (points) => {
      hair(paper, points, MIDDLE);
      hair(paper, points.map(([x, h]) => [x, h + 1]), PALE);
    };
    if (left && right) {
      bank(other ? [[0, y], [3, y - 3], [7, y - 4], [10, y - 1], [13, y - 2], [15.9, y]] : [[0, y], [5, y + 1], [11, y - 1], [15.9, y]]);
      hair(paper, other ? [[4, y + 4], [9, y + 3], [14, y + 4]] : [[1, y - 4], [6, y - 5], [10, y - 4]], PALE);
    } else if (left) {
      bank([[0, y], [4, y - (other ? 4 : 2)], [8, y - (other ? 3 : 4)], [12, y - 1]]);
      hair(paper, [[2, y + 3], [7, y + 2], [13, y + 3]], other ? PALE : MIDDLE);
    } else {
      bank([[3, y + 1], [6, y - (other ? 3 : 4)], [10, y - (other ? 4 : 2)], [15.9, y]]);
      hair(paper, [[3, y + (other ? 4 : 3)], [8, y + 3], [14, y + 4]], other ? MIDDLE : PALE);
    }
  },
  grass(paper, left, right, other) {
    const y = JOIN;
    const blade = (x, foot, dx, tall) => hair(paper, [[x, foot], [x + dx / 3, foot - tall / 2], [x + dx, foot - tall]], MIDDLE);
    const ground = left && right ? [[0, y], [8, y + 2], [15.9, y]] : left ? [[0, y], [6, y + 2], [11, y + 2]] : [[5, y + 2], [10, y + 2], [15.9, y]];
    hair(paper, ground, MIDDLE);
    hair(paper, ground.map(([x, h]) => [x, h + 1.4]), PALE);
    const x = left && right ? 8 : left ? 5 : 11;
    blade(x, y + 1, other ? -4 : -2, 6);
    blade(x, y + 1, other ? 1 : 3, 8);
    if (other) blade(x + 1, y + 1, 4, 5);
    else disc(paper, x + 3, 2, 1.2, MIDDLE);
  },
};

const mirrored = (rows) => rows.map((row) => row + [...row].reverse().join(""));
const none = "................";

const ORNAMENTS = {
  lilyPad: [
    none, none, ".....222222.....", "...2211111122...", "..21112111.122..", "..2111211.1112..",
    ".211111211.1112.", ".21222112.22212.", ".211111211.1112.", "..2111211111122.", "..21121111211...", "...2211112122...",
    ".....222222.....", none, none, none,
  ],
  lotus: mirrored([
    "........", ".......2", "......21", "..22..21", "..212211", "..211211", "...21121", ".2222112",
    "21111212", ".2111121", "..222112", "....2222", ".1111111", "...11111", "........", "........",
  ]),
  cloud: [
    none, none, "......222.......", "....22...22.....", "...2..222..2....", "...2.2...2.2.22.", "..12.2.2.2.22..2", ".1.2..22.2.2..2.",
    "2..12....2..22..", ".22.122221.1...2", "...2......1..22.", "....2222222222..", "..1111111111....", "......11111111..", none, none,
  ],
  reeds: [
    ".......22.......", ".......22...2...", "..2....22...22..", "..22...22...22..", "..22...2....22..", "..22...2...2.2..", "..2.2..2...2....",
    "..2..2.2..2.....", "...2.2.2..2..2..", "...2..22.2..2...", ".2..2.22.2.2....", "..2.2.2222......", "...222222.2.....",
    "..111111111111..", "....11111111....", none,
  ],
  shell: mirrored([
    "........", "........", "....2222", "..221112", ".2112112", ".2121112", "21121121", "21211121",
    "22111211", ".2212111", "...22211", ".....222", "...11111", "........", "........", "........",
  ]),
  bamboo: [
    none, "......2.........", "..22..22........", "...222.2...22...", ".....2222222....", "..22222.2.......", ".21112..22......",
    ".222....2.22....", "........2.2122..", ".......2...2112.", ".......2....222.", "......22........", "......2.........", "....1111111.....", none, none,
  ],
};

/** Eight cells. `top left bottom right` say where a line leaves the cell. */
export function makeMotifs(line, first, second) {
  return Array.from({ length: 8 }, (_, k) => {
    const [top, left, right] = [k >> 2, (k >> 1) & 1, k & 1];
    const bottom = top ^ left ^ right ^ 1;
    const paper = new Paper(CELL, CELL);
    cracks(paper, top, bottom, k);
    if (left || right) LINES[line](paper, left, right, top);
    else paper.stamp(0, 0, ORNAMENTS[top ? second : first]);
    return { top, left, bottom, right, paper };
  });
}

/** Chooses a motif for every free cell: lines join, no motif stands beside or under itself. */
export function layMotifs(motifs, isFree, wide, high, start = 7) {
  const laid = Array.from({ length: high }, () => new Array(wide).fill(-1));
  const used = new Array(motifs.length).fill(0);
  let seed = start;
  const random = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
  for (let row = 0; row < high; row++) {
    for (let col = 0; col < wide; col++) {
      if (!isFree(row, col)) continue;
      const near = (r, c) => laid[r]?.[c] ?? -1;
      const [west, north] = [near(row, col - 1), near(row - 1, col)];
      const cost = (k) => {
        const m = motifs[k];
        const joins = m.left === (west < 0 ? 0 : motifs[west].right) && m.top === (north < 0 ? 0 : motifs[north].bottom);
        const open = m.right && (col + 1 >= wide || !isFree(row, col + 1));
        return (joins ? 0 : 1000) + (k === west || k === north ? 500 : 0) + (open ? 40 : 0)
          + (k === near(row - 1, col - 1) || k === near(row - 1, col + 1) ? 12 : 0) + used[k] * 2 + random() * 6;
      };
      const best = motifs.map((_, k) => [cost(k), k]).sort((a, b) => a[0] - b[0])[0][1];
      laid[row][col] = best;
      used[best]++;
    }
  }
  return laid;
}

// Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
// The three carp pictures of the cobalt plate: a leaps, c lies across the whole dish, cat is a ring of four.

import { Paper, disc, hair, maskOf, stroke, taper, wash } from "./brush.mjs";
import { BLUE, DEEP, PALE, carp, fin, moveWave, waterLine, wave } from "./fish.mjs";

const WIDE = 224;
const HIGH = 192;
const TOP_C = 64;

const shifted = (dx, dy) => (points) => points.map(([x, y]) => [x + dx, y + dy]);

const LEFT_WAVE = {
  back: [[0, 14], [12, 5], [27, 2], [42, 7], [50, 16], [49, 25]],
  belly: [[0, 31], [10, 25], [22, 22], [32, 25], [38, 28], [42, 27]],
  lines: [[0.24, 2.4, BLUE], [0.45, 1.2, PALE], [0.62, 2.2, BLUE], [0.85, 1.2, PALE]],
  curl: [[[[49, 25], [44, 30], [37, 28], [37, 23], [42, 21]], taper(2.4, 1.2), DEEP]],
  foam: [[50, 15, 3.2], [55, 21, 2.8], [54, 28, 2.6], [45, 8, 2.6], [59, 15, 1.8]],
};
const RIGHT_WAVE = {
  back: [[223, 60], [211, 51], [196, 46], [181, 50], [173, 59], [174, 69]],
  belly: [[223, 79], [213, 72], [201, 68], [191, 70], [185, 74], [181, 72]],
  lines: LEFT_WAVE.lines,
  curl: [[[[174, 69], [179, 75], [186, 73], [186, 67], [181, 65]], taper(2.4, 1.2), DEEP]],
  foam: [[173, 58, 3.2], [168, 64, 2.8], [169, 71, 2.6], [178, 50, 2.6], [164, 58, 1.8]],
};

const sway = (phase) => [0, 1, 0, -1][phase % 4];

/** Picture c. The body stays still where it crosses the seam; the ends move. */
export function paintWide(phase) {
  const paper = new Paper(WIDE, HIGH);
  const p = shifted(0, TOP_C);
  const move = sway(phase);
  for (const [x0, x1, y, value] of [
    [146, 222, 3, PALE], [196, 222, 9, BLUE], [204, 223, 15, PALE], [206, 223, 24, BLUE],
    [2, 20, 51, BLUE], [2, 26, 58, PALE], [58, 74, 6, PALE], [62, 72, 11, BLUE],
  ]) waterLine(paper, x0, x1, y + TOP_C, value, phase);
  wave(paper, moveWave(RIGHT_WAVE, 0, TOP_C), phase);
  wave(paper, moveWave(LEFT_WAVE, 0, TOP_C), phase);
  const flick = phase % 2 ? 1 : 0;
  carp(paper, p([[48, 64], [68, 63], [90, 56], [110, 42], [130, 29], [152, 21], [174, 21], [193, 27]]), {
    behind() {
      fin(paper, p([[56, 61], [54, 63], [55, 65]]),
        p([[20, 41], [22, 50], [35, 58], [37, 61], [31, 66 + flick], [18, 73 + flick * 2], [15, 77 + flick * 2]]), { count: 13, edge: DEEP });
      stroke(paper, p([[57, 60], [44, 53], [31, 45], [19, 40]]), taper(2.6, 1), DEEP);
      stroke(paper, p([[57, 66], [44, 70], [30, 74 + flick * 2], [15, 77 + flick * 2]]), taper(2.6, 1), DEEP);
      fin(paper, p([[84, 45], [98, 34], [112, 22], [124, 13]]),
        p([[74, 33], [80 - move, 25], [90 - move, 15], [101 - move, 5], [112 - move, 2]]), { count: 11, edge: DEEP });
      stroke(paper, p([[125, 13], [119, 6], [112 - move, 2]]), taper(2.4, 1.2), DEEP);
      fin(paper, p([[86, 70], [94, 67], [100, 64]]), p([[78 + flick, 78], [87 + flick, 79], [97, 78]]), { count: 5 });
    },
    front() {
      fin(paper, p([[134, 41], [138, 38], [142, 34]]), p([[118, 60], [125, 65 + flick], [135, 65 + flick], [143, 59], [148, 50]]), {
        count: 7, edge: DEEP,
      });
      stroke(paper, p([[142, 33], [147, 41], [149, 50]]), taper(2.6, 1), DEEP);
      stroke(paper, p([[186, 32], [187, 38], [193, 41], [199, 38]]), taper(1.6, 0.8), DEEP);
      stroke(paper, p([[195, 24], [201, 22 + move], [205, 16 + move], [203 + move, 10]]), taper(1.6, 0.8), DEEP);
    },
  });
  for (const [x, y, r] of [[66, 24, 2.2], [72, 16, 1.6], [150, 45, 2]]) {
    disc(paper, x, y + TOP_C + (y < 30 ? move : 0), r, 0, BLUE);
  }
  return paper;
}

/** Picture a: columns 3 to 10, rows 3 to 8. */
export function paintLeap(phase) {
  const paper = new Paper(WIDE, HIGH);
  const p = shifted(48, 48);
  const move = sway(phase);
  const flick = phase % 2;
  disc(paper, 48 + 101, 48 + 19, 13, PALE);
  hair(paper, p([[90, 24], [98, 22], [106, 24], [115, 22]]), 0);
  const [near, far] = [moveWave(LEFT_WAVE, 48, 108), moveWave(LEFT_WAVE, 0, 108, 176)];
  carp(paper, p([[22, 74], [20, 60], [26, 44], [40, 31], [58, 27], [76, 34], [88, 47], [95, 58]]), { size: 0.74, flap: move });
  paper.each((x, y) => {
    if (y > 126 && x < 100) paper.set(x, y, 0);
  });
  for (const [x0, x1, y, value] of [[2, 50, 86, BLUE], [10, 40, 91, PALE], [78, 126, 87, BLUE], [90, 120, 92, PALE], [54, 74, 78, PALE]]) {
    waterLine(paper, 48 + x0, 48 + x1, 48 + y, value, flick * 2);
  }
  wave(paper, near, flick);
  wave(paper, far, flick);
  for (const [x, y, r] of [[6, 40, 2.4], [12, 28, 1.8], [4, 22, 1.3], [112, 48, 2.2], [120, 38, 1.6], [70, 88, 1.8]]) {
    disc(paper, 48 + x, 48 + y + (y < 45 ? move : 0), r, 0, BLUE);
  }
  crane(paper, 86, 17, move);
  carp(paper, [[98, 178], [110, 174], [126, 175], [138, 178], [146, 180]], { size: 0.5, wag: flick, flap: flick });
  for (const [x0, x1, y, value] of [[82, 112, 189, PALE], [118, 158, 190, BLUE]]) waterLine(paper, x0, x1, y, value, flick * 2);
  disc(paper, 154, 169 - flick, 2.2, 0, BLUE);
  return paper;
}

// Flies to the right, legs behind it; x and y are the middle of its body.
function crane(paper, x, y, beat) {
  const p = shifted(x, y);
  for (const lift of [0, 3]) hair(paper, p([[-10, 1 + lift / 2], [-24, 3 + lift], [-40, 3 + lift]]), DEEP);
  fin(paper, p([[-4, -1], [2, -3], [8, -2]]), p([[-30, -8 - beat * 2], [-22, -13 - beat * 2], [-10, -15 - beat], [0, -13]]), { count: 8, edge: DEEP });
  fin(paper, p([[-10, 0], [-12, 1], [-10, 3]]), p([[-20, -2], [-22, 1], [-18, 5]]), { count: 3 });
  wash(paper, maskOf(paper, p([[-12, 1], [-3, -4], [8, -3], [14, 0], [6, 5], [-5, 5]])), 0, DEEP);
  fin(paper, p([[-3, 1], [3, 1], [8, 0]]), p([[-14, 12 + beat], [-4, 14 + beat], [6, 12 + beat], [14, 7]]), { count: 7, edge: DEEP });
  stroke(paper, p([[12, 0], [20, 1], [28, -3], [36, -5]]), taper(3, 1.8), DEEP);
  disc(paper, x + 37, y - 5, 2.6, 0, DEEP);
  hair(paper, p([[40, -5], [45, -4], [50, -3]]), DEEP);
}

/** For the card of the first dish: 160 by 128. */
export function paintSmallCarp(paper) {
  carp(paper, [[34, 86], [50, 72], [70, 58], [92, 52], [112, 58], [124, 70]], { size: 0.68 });
  for (const [x0, x1, y, value] of [[88, 135, 99, BLUE], [16, 47, 28, PALE]]) waterLine(paper, x0, x1, y, value);
  disc(paper, 132, 58, 2, 0, BLUE);
}

const RING = [
  [[92, 44], [106, 34], [122, 30], [138, 34], [150, 44]],
  [[184, 78], [192, 88], [195, 98], [191, 111], [182, 121]],
  [[132, 148], [118, 158], [102, 162], [86, 158], [74, 148]],
  [[40, 114], [32, 104], [29, 94], [33, 81], [42, 71]],
];

/** The Cat's picture: pose 1 is the moment of the slap, when the carp beat their tails. */
export function paintRing(pose) {
  const paper = new Paper(WIDE, HIGH);
  RING.forEach((axis, i) => {
    carp(paper, axis, { size: 0.54, wag: pose, flap: pose });
    const [x, y] = axis.at(-1);
    disc(paper, x + [12, 2, -12, -2][i], y + [2, 12, -2, -12][i], pose ? 2.6 : 1.8, 0, BLUE);
  });
  for (const [side, down] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    const p = (points) => points.map(([x, y]) => [112 + side * x, 96 + down * y]);
    stroke(paper, p([[20, 28], [27, 24], [30, 17]]), taper(1.8, 1), BLUE);
    hair(paper, p([[18, 23], [23, 21], [25, 17]]), PALE);
    if (side < 0) continue;
    stroke(paper, p([[-13, 28], [0, 30], [13, 28]]), 1.8, BLUE);
    hair(paper, p([[-11, 24], [0, 26], [11, 24]]), PALE);
  }
  return paper;
}

// Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
// The pictures of the celadon pond: a two ducks under lotus, b a heron, c a wide lotus pond, cat four ducks in a ring.

import { Paper, disc, hair, maskOf, maskWhere, stroke, swell, taper, wash } from "./brush.mjs";
import { BLUE, DEEP, PALE, fin, waterLine } from "./fish.mjs";

const WIDE = 224;
const HIGH = 192;
const sway = (phase) => [0, 1, 0, -1][phase % 4];

function leaf(paper, x, y, rx, ry, notch = 0.6) {
  const shape = maskWhere(paper, (px, py) => {
    const [a, b] = [(px - x) / rx, (py - y) / ry];
    return a * a + b * b <= 1 && !(Math.abs(Math.atan2(b, a) - notch) < 0.22 && a * a + b * b > 0.04);
  });
  wash(paper, shape, PALE, BLUE);
  for (let i = 0; i < 8; i++) {
    const angle = notch + 0.4 + (i * (Math.PI * 2 - 0.8)) / 7;
    hair(paper, [[x, y], [x + Math.cos(angle) * rx * 0.85, y + Math.sin(angle) * ry * 0.85]], BLUE);
  }
}

function petal(paper, x, y, angle, long, wide, fill) {
  const at = (along, across) => [x + Math.cos(angle) * along - Math.sin(angle) * across, y + Math.sin(angle) * along + Math.cos(angle) * across];
  wash(paper, maskOf(paper, [at(0, -wide * 0.3), at(long * 0.55, -wide), at(long, 0), at(long * 0.55, wide), at(0, wide * 0.3)]), fill, DEEP);
  hair(paper, [at(long * 0.3, 0), at(long * 0.8, 0)], BLUE);
}

function blossom(paper, x, y, size, open = 0) {
  const up = -Math.PI / 2;
  const row = (count, spread, long, wide, fill) => {
    for (let i = 0; i < count; i++) {
      const side = i - (count - 1) / 2;
      const angle = up + (side / ((count - 1) / 2)) * (spread + open * 0.06);
      petal(paper, x, y, angle, long * size, wide * size, fill);
    }
  };
  row(6, 1.45, 24, 5, PALE);
  row(5, 0.95, 22, 6, 0);
  row(2, 1.25, 17, 5, 0);
  petal(paper, x, y, up, 18 * size, 7 * size, 0);
}

const stem = (paper, points) => stroke(paper, points, taper(1.6, 2.4), BLUE);

/** Swims to the right when way is 1; x and y are the middle of the body. A duck of size 1 is 60 wide. */
function duck(paper, x, y, size, way, bob = 0) {
  const q = (points) => points.map(([a, b]) => [x + way * a * size, y + b * size + bob]);
  const thick = (from, to) => taper(from * size, to * size);
  wash(paper, maskOf(paper, q([[-30, -8], [-20, -6], [-4, -10], [12, -8], [22, 0], [20, 10], [6, 15], [-14, 13], [-25, 4]])), 0, DEEP);
  fin(paper, q([[8, -2], [9, 3], [5, 8]]), q([[-20, -12], [-24, -5], [-18, 4], [-8, 9]]), { count: Math.round(8 * size), edge: DEEP });
  wash(paper, maskOf(paper, q([[-6, -8], [-14, -22], [-4, -20], [6, -8], [2, -2]])), PALE, DEEP);
  hair(paper, q([[-10, -19], [-4, -12], [0, -5]]), BLUE);
  stroke(paper, q([[16, 2], [19, -8], [17, -16]]), thick(12, 8), DEEP);
  stroke(paper, q([[16, 2], [19, -8], [17, -16]]), thick(9, 6), PALE);
  wash(paper, maskOf(paper, q([[8, -20], [12, -28], [20, -29], [26, -24], [25, -17], [17, -14]])), 0, DEEP);
  stroke(paper, q([[22, -28], [12, -28], [5, -20], [3, -13]]), thick(4.4, 1.4), BLUE);
  stroke(paper, q([[25, -22], [31, -20], [34, -19]]), thick(4, 2), DEEP);
  const [ex, ey] = q([[20, -23]])[0];
  disc(paper, ex, ey, Math.max(1.1, 1.8 * size), DEEP);
  for (const s of [3, 10]) hair(paper, q([[s, 11], [s + 6, 9], [s + 10, 4]]), BLUE);
}

/** Picture a. */
export function paintDucks(phase) {
  const paper = new Paper(WIDE, HIGH);
  const move = sway(phase);
  const flick = phase % 2;
  stem(paper, [[30, 78], [28, 58], [34, 38]]);
  stem(paper, [[62, 80], [66, 56], [60, 34]]);
  leaf(paper, 26, 56, 23, 11, 2.2);
  blossom(paper, 58 + move, 36, 1, flick);
  for (const [x0, x1, y, value] of [
    [6, 60, 124, BLUE], [70, 120, 139, PALE], [90, 146, 124, BLUE], [20, 74, 139, BLUE], [118, 156, 142, BLUE], [8, 40, 146, PALE],
  ]) waterLine(paper, x0, x1, y, value, phase);
  duck(paper, 47, 112, 1, 1, flick);
  duck(paper, 116, 113, 0.92, -1, 1 - flick);
  leaf(paper, 200, 82, 20, 9, 2.4);
  blossom(paper, 198 + move, 68, 0.8, flick);
  stem(paper, [[196, 92], [194, 108], [198, 124]]);
  leaf(paper, 200, 126, 18, 8, 0.7);
  return paper;
}

/** Picture b. The bird stands on the right and lifts one foot. */
export function paintHeron(phase) {
  const paper = new Paper(WIDE, HIGH);
  const move = sway(phase);
  const flick = phase % 2;
  const p = (points) => points.map(([x, y]) => [x + 142, y + 26]);
  const lift = phase === 1 ? 5 : phase === 2 ? 8 : 0;
  stroke(paper, p([[42, 74], [42, 92], [41, 110], [40, 126]]), 2.2, DEEP);
  stroke(paper, p([[48, 72], [52, 84], [46, 98 - lift], [50, 112 - lift]]), 2.2, DEEP);
  for (const foot of [[40, 126], [50, 113 - lift]]) for (const dx of [-7, 4]) hair(paper, p([foot, [foot[0] + dx, foot[1] + 3]]), DEEP);
  wash(paper, maskOf(paper, p([[22, 40], [34, 34], [50, 44], [66, 60], [76, 76], [60, 78], [40, 76], [26, 62]])), 0, DEEP);
  fin(paper, p([[34, 44], [32, 54], [40, 64]]), p([[62, 58], [78, 78], [70, 84], [54, 82]]), { count: 10, edge: DEEP });
  stroke(paper, p([[28, 48], [18, 38], [24, 24], [36, 16], [30, 6]]), taper(9, 6), DEEP);
  stroke(paper, p([[28, 48], [18, 38], [24, 24], [36, 16], [30, 6]]), taper(6.4, 3.6), 0);
  hair(paper, p([[24, 40], [22, 32], [28, 22]]), BLUE);
  disc(paper, 142 + 28, 26 + 4, 5, 0, DEEP);
  stroke(paper, p([[24, 5], [12, 8], [0, 12]]), taper(3.4, 1), DEEP);
  disc(paper, 142 + 26, 26 + 3, 1.3, DEEP);
  stroke(paper, p([[31, 1], [42, 2], [52, 8 + move]]), taper(2.6, 0.9), DEEP);
  for (const [x, y] of [[30, 60], [38, 70], [26, 54]]) hair(paper, p([[x, y], [x - 3, y + 9]]), BLUE);
  dragonfly(paper, 120, 14, flick);
  disc(paper, 34, 60, 17, PALE);
  hair(paper, [[12, 66], [26, 63], [40, 66], [56, 63]], 0);
  for (const [x, foot, dx, tall] of [[14, 134, -6, 50], [24, 138, 2, 62], [34, 138, 8, 46], [48, 134, 12, 34], [60, 138, 5, 52]]) {
    const tip = [x + dx + flick, foot - tall];
    stroke(paper, [[x, foot], [x + dx / 3, foot - tall / 2], tip], taper(1.8, 1), BLUE);
    stroke(paper, [tip, [tip[0], tip[1] - 9]], 3.4, DEEP);
    stroke(paper, [[x, foot], [x + 4, foot - tall * 0.4], [x + 11, foot - tall * 0.55 + flick]], taper(3, 0.8), PALE);
    hair(paper, [[x, foot], [x + 4, foot - tall * 0.4], [x + 11, foot - tall * 0.55 + flick]], BLUE);
  }
  for (const [x0, x1, y, value] of [
    [150, 220, 156, BLUE], [158, 206, 162, PALE], [4, 74, 141, BLUE], [16, 60, 147, PALE], [146, 176, 118, PALE], [196, 222, 128, BLUE],
  ]) waterLine(paper, x0, x1, y, value, phase);
  return paper;
}

/** Picture c: the pond from edge to edge. The great flower opens and closes a little. */
export function paintPond(phase) {
  const paper = new Paper(WIDE, HIGH);
  const move = sway(phase);
  const flick = phase % 2;
  for (const [x0, x1, y, value] of [
    [84, 138, 149, BLUE], [4, 40, 82, PALE], [184, 220, 78, PALE],
  ]) waterLine(paper, x0, x1, y, value);
  leaf(paper, 32, 128, 23, 10, 2.4);
  leaf(paper, 190, 128, 23, 10, 0.7);
  stem(paper, [[112, 120], [110, 132], [112, 146]]);
  stem(paper, [[180, 98], [182, 112], [180, 124]]);
  blossom(paper, 112 + move, 122, 1.8, flick);
  blossom(paper, 183 - move, 97, 0.9, 1 - flick);
  petal(paper, 24 + move, 104, -Math.PI / 2, 22, 7, 0);
  stem(paper, [[24, 102], [26, 112], [30, 124]]);
  stem(paper, [[60, 34], [66, 40], [64, 47]]);
  dragonfly(paper, 60, 24, flick);
  leaf(paper, 186, 30, 26, 11, 2);
  blossom(paper, 184 + move, 30, 0.8, flick);
  return paper;
}

function dragonfly(paper, x, y, beat) {
  for (const [dx, dy] of [[-22, -8 - beat * 2], [-20, 4 + beat], [20, -10 - beat * 2], [22, 2 + beat]]) {
    wash(paper, maskOf(paper, [[x, y], [x + dx * 0.6, y + dy - 3], [x + dx, y + dy], [x + dx * 0.6, y + dy + 3]]), PALE, BLUE);
  }
  stroke(paper, [[x - 3, y - 6], [x, y], [x + 4, y + 16]], swell(1.6, 3), DEEP);
  disc(paper, x - 3, y - 8, 2.6, DEEP);
}

const RING = [[112, 34, 1], [186, 82, -1], [112, 162, -1], [34, 108, 1]];

/** The Cat's picture. In pose 1 the ducks duck. */
export function paintDuckRing(pose) {
  const paper = new Paper(WIDE, HIGH);
  RING.forEach(([x, y, way], i) => {
    duck(paper, x, y, 0.84, way, pose ? 2 : 0);
    waterLine(paper, x - 30, x + 30, y + 15, i % 2 ? PALE : BLUE, pose * 2);
  });
  for (const [x, y, notch] of [[176, 152, 0.8], [64, 56, 2.4], [208, 24, -0.8], [16, 168, -2.3]]) leaf(paper, x, y, 14, 7, notch);
  return paper;
}

/** For the card of the dish: 160 by 128. */
export function paintSmallPond(paper) {
  leaf(paper, 116, 88, 24, 10, 2.4);
  blossom(paper, 112, 76, 1.1);
  duck(paper, 52, 74, 1, 1);
  waterLine(paper, 16, 80, 90, BLUE);
}

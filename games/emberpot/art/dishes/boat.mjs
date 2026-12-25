// Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
// Picture b of the cobalt plate: an empty fisher's boat under a willow, hills behind it. Columns 5 to 12, rows 3 to 8.

import { Paper, disc, hair, maskOf, stroke, taper, wash } from "./brush.mjs";
import { BLUE, DEEP, PALE, fin, waterLine } from "./fish.mjs";

const [LEFT, TOP] = [80, 48];
const p = (points) => points.map(([x, y]) => [x + LEFT, y + TOP]);

function hills(paper) {
  const hill = (points, wet) => {
    const shape = maskOf(paper, p(points));
    wash(paper, shape, (x, y) => ((x + y * 2) % 5 < wet ? PALE : 0));
  };
  hill([[2, 38], [14, 20], [24, 9], [34, 18], [48, 30], [56, 38], [30, 40]], 5);
  hair(paper, p([[2, 37], [13, 21], [19, 13], [24, 9], [29, 14], [34, 18], [42, 26], [55, 36]]), BLUE);
  hair(paper, p([[24, 10], [22, 17], [26, 22], [23, 30]]), BLUE);
  hair(paper, p([[14, 22], [16, 28], [13, 34]]), BLUE);
  hill([[40, 40], [52, 26], [62, 20], [72, 28], [86, 38], [64, 41]], 3);
  hair(paper, p([[44, 34], [53, 25], [62, 20], [70, 26], [80, 34], [88, 37]]), BLUE);
  hair(paper, p([[62, 21], [60, 27], [64, 32]]), BLUE);
}

function boat(paper) {
  const hull = p([[16, 56], [30, 62], [62, 64], [94, 61], [110, 52], [104, 66], [92, 73], [60, 75], [32, 73], [22, 67]]);
  const shape = maskOf(paper, hull);
  wash(paper, shape, (x, y) => {
    const line = y - TOP;
    return line < 65 ? PALE : line < 68 ? 0 : BLUE;
  }, DEEP);
  hair(paper, p([[20, 60], [32, 66], [62, 68], [94, 65], [107, 56]]), DEEP);
  for (const x of [40, 56, 72, 88]) hair(paper, p([[x, 68], [x + 1, 73]]), DEEP);
  const roof = maskOf(paper, p([[36, 63], [37, 50], [45, 41], [58, 39], [71, 42], [78, 51], [79, 63], [58, 65]]));
  wash(paper, roof, (x, y) => {
    const [u, v] = [(x + y) % 6, (x - y + 600) % 6];
    return u === 0 || v === 0 ? BLUE : PALE;
  }, DEEP);
  const door = maskOf(paper, p([[66, 63], [67, 53], [72, 49], [76, 54], [77, 63]]));
  wash(paper, door, 0, DEEP);
  hair(paper, p([[48, 42], [46, 52], [46, 62]]), DEEP);
}

function lantern(paper, move) {
  stroke(paper, p([[96, 60], [97, 44], [99, 30]]), taper(2.2, 1.2), DEEP);
  hair(paper, p([[99, 31], [105, 30], [108 + move, 33]]), DEEP);
  const [x, y] = [LEFT + 108 + move, TOP + 38];
  disc(paper, x, y, 4.6, 0, DEEP);
  hair(paper, [[x - 2, y - 3], [x - 2, y + 3]], BLUE);
  hair(paper, [[x + 2, y - 3], [x + 2, y + 3]], BLUE);
}

// The bird that fishes; it turns its head.
function cormorant(paper, turned) {
  wash(paper, maskOf(paper, p([[18, 58], [17, 50], [21, 44], [26, 45], [28, 52], [25, 60]])), BLUE, DEEP);
  stroke(paper, p([[22, 46], [21, 40], [23, 35]]), taper(3, 2.4), DEEP);
  disc(paper, LEFT + 23, TOP + 34, 2.4, DEEP);
  hair(paper, turned ? p([[22, 34], [17, 35], [15, 37]]) : p([[24, 33], [29, 33], [31, 35]]), DEEP);
  paper.set(LEFT + 23, TOP + 33, 0);
  hair(paper, p([[20, 50], [22, 56]]), PALE);
}

function willow(paper, move) {
  stroke(paper, p([[127, 0], [118, 4], [106, 4], [94, 8]]), taper(3.4, 1.4), DEEP);
  [[122, 4, 26], [115, 5, 34], [107, 5, 20], [100, 7, 26], [94, 8, 14]].forEach(([x, y, long], i) => {
    const swing = move * (1 + (i % 2));
    const at = (k) => [x - 1 + swing * k, y + long * k];
    hair(paper, p([[x, y], at(0.5), at(1)]), BLUE);
    for (let k = 1; k * 4 < long; k++) {
      const [ax, ay] = p([at((k * 4) / long)])[0];
      const side = k % 2 ? 1 : -1;
      hair(paper, [[ax, ay], [ax + side * 2, ay + 2]], k % 3 ? BLUE : PALE);
    }
  });
}

function reeds(paper, flick) {
  for (const [x, foot, dx, tall] of [[4, 90, -3, 30], [8, 92, 1, 38], [11, 92, 4, 28], [120, 92, 3, 26], [116, 93, -2, 32]]) {
    const tip = [x + dx + flick, foot - tall];
    stroke(paper, p([[x, foot], [x + dx / 3, foot - tall / 2], tip]), taper(1.8, 1), BLUE);
    stroke(paper, p([tip, [tip[0], tip[1] - 6]]), 2.6, DEEP);
    const side = x > 60 ? 1 : -1;
    stroke(paper, p([[x, foot], [x + side * 3, foot - tall * 0.4], [x + side * 8, foot - tall * 0.55 + flick]]), taper(2.4, 0.8), PALE);
    hair(paper, p([[x, foot], [x + side * 3, foot - tall * 0.4], [x + side * 8, foot - tall * 0.55 + flick]]), BLUE);
  }
}

/** Picture b. */
export function paintBoat(phase) {
  const paper = new Paper(224, 192);
  const move = [0, 1, 0, -1][phase % 4];
  const flick = phase % 2;
  disc(paper, LEFT + 82, TOP + 12, 8, 0, BLUE);
  hills(paper);
  for (const [x0, x1, y, value] of [
    [2, 32, 44, PALE], [84, 126, 44, PALE], [14, 44, 78, BLUE], [52, 100, 79, PALE], [24, 74, 83, PALE],
    [80, 122, 84, BLUE], [30, 60, 88, BLUE], [66, 110, 90, PALE],
  ]) waterLine(paper, LEFT + x0, LEFT + x1, TOP + y, value, phase * 2);
  for (const [x, y] of [[50, 6], [60, 11], [42, 12]]) {
    hair(paper, p([[x - 4, y - 1 - move], [x, y + 1], [x + 4, y - 1 - move]]), BLUE);
  }
  lantern(paper, move);
  boat(paper);
  cormorant(paper, phase === 2);
  willow(paper, move);
  reeds(paper, flick);
  duck(paper, 99, 177, flick);
  duck(paper, 141, 177, 1 - flick);
  return paper;
}

// Swims to the left; x and y are the middle of its body.
function duck(paper, x, y, bob) {
  const q = (points) => points.map(([a, b]) => [x + a, y + b + bob]);
  wash(paper, maskOf(paper, q([[-12, 2], [-9, -3], [0, -4], [9, -5], [16, -9], [15, 0], [8, 6], [-5, 7]])), 0, DEEP);
  fin(paper, q([[-4, 0], [-5, 2], [-3, 4]]), q([[4, -5], [11, -4], [12, 0], [6, 4]]), { count: 5 });
  stroke(paper, q([[-9, 1], [-10, -5], [-9, -9]]), taper(5, 4), BLUE);
  wash(paper, maskOf(paper, q([[-14, -9], [-11, -14], [-6, -14], [-3, -9], [-7, -6], [-12, -6]])), PALE, DEEP);
  stroke(paper, q([[-7, -13], [-3, -11], [0, -7]]), taper(2.4, 1), DEEP);
  stroke(paper, q([[-13, -9], [-16, -8], [-18, -7]]), taper(2.6, 1.4), DEEP);
  paper.set(x - 10, y - 10 + bob, DEEP);
  waterLine(paper, x - 15, x + 15, y + 9, BLUE, bob * 2);
}

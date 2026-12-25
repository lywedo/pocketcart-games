// Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
// The pictures of the three-colour road: a a horse, b a loaded camel, c a caravan, cat four small horses in a ring.

import { Paper, disc, hair, maskOf, stroke, taper, wash } from "./brush.mjs";
import { BLUE, DEEP, PALE, fin } from "./fish.mjs";

const WIDE = 224;
const HIGH = 192;
const sway = (phase) => [0, 1, 0, -1][phase % 4];

// Glaze that ran down and pooled: pale on top, darker in drops of uneven length.
const run = (x, y, from) => (y - from > 6 + 5 * Math.sin(x * 0.7) + 3 * Math.sin(x * 1.9) ? 0 : PALE);

function tools(paper, x, y, size, way) {
  const q = (points) => points.map(([a, b]) => [x + way * a * size, y + b * size]);
  const limb = (points, from, to, fill = 0) => {
    stroke(paper, q(points), taper(from * size + 1.6, to * size + 1.6), DEEP);
    stroke(paper, q(points), taper(from * size - 0.6, to * size - 0.6), fill);
  };
  const shape = (points, fill, edge = DEEP) => wash(paper, maskOf(paper, q(points)), fill, edge);
  return { q, limb, shape };
}

/** Looks to the right when way is 1; x and y are the middle of the body. Size 1 is about 104 wide and 90 high. */
function horse(paper, x, y, size, way, nod = 0, step = 0) {
  const { q, limb, shape } = tools(paper, x, y, size, way);
  const n = nod / size;
  limb([[-24, 4], [-31, 18], [-27, 34]], 11, 4);
  limb([[25, 2], [30, 16 - step * 4], [27 + step * 6, 32 - step * 6]], 9, 4);
  stroke(paper, q([[-33, -10], [-42, -6], [-45, 6], [-42 - n, 18]]), taper(7 * size, 1.4), DEEP);
  shape([[-35, -4], [-31, -16], [-12, -13], [8, -15], [24, -20], [33, -8], [27, 7], [9, 11], [-12, 9], [-27, 13], [-36, 6]],
    (px, py) => run(px, py, y - 16 * size));
  limb([[-17, 6], [-21, 20], [-16, 36]], 10, 4);
  limb([[17, 4], [16, 20], [17, 36]], 9, 4);
  for (const hoof of [[-27, 35], [-16, 37], [17, 37], [27 + step * 6, 33 - step * 6]]) stroke(paper, q([[hoof[0] - 2, hoof[1]], [hoof[0] + 4, hoof[1]]]), 4 * size, DEEP);
  fin(paper, q([[14, -16], [20, -30], [32 + n, -44]]), q([[4, -18], [10, -36], [26 + n, -53]]), { count: Math.round(9 * size), fill: BLUE, ray: DEEP, edge: DEEP });
  shape([[14, -14], [20, -31], [31 + n, -45], [41 + n, -49], [50 + n, -42], [60 + n, -28], [56 + n, -22], [45 + n, -29], [40, -24], [38, -12], [32, 0], [20, 0]], 0);
  shape([[33 + n, -46], [34 + n, -56], [40 + n, -48]], PALE);
  const [ex, ey] = q([[44 + n, -39]])[0];
  disc(paper, ex, ey, Math.max(1.1, 1.7 * size), DEEP);
  hair(paper, q([[36 + n, -47], [42 + n, -34], [54 + n, -31]]), BLUE);
  hair(paper, q([[42 + n, -34], [30, -18], [12, -15]]), BLUE);
  shape([[-12, -17], [0, -19], [11, -18], [15, 0], [8, 7], [-10, 6], [-15, -2]], (px, py) => ((px + py) % 5 === 0 || (px - py + 500) % 5 === 0 ? 0 : BLUE));
  shape([[-9, -20], [0, -17], [9, -22], [8, -13], [-8, -13]], 0);
}

function camel(paper, x, y, size, way, nod = 0, step = 0) {
  const { q, limb, shape } = tools(paper, x, y, size, way);
  const n = nod / size;
  limb([[-24, 6], [-29, 24], [-25, 42]], 10, 4);
  limb([[27, 4], [31, 22 - step * 3], [28 + step * 5, 40 - step * 5]], 8, 4);
  limb([[24, 0], [38, 4], [47, -10], [48 + n, -30]], 14, 8);
  stroke(paper, q([[-34, -4], [-40, 4], [-38 - n, 14]]), taper(3, 1.4), DEEP);
  shape([[-36, 2], [-34, -12], [-26, -20], [-19, -36], [-11, -35], [-5, -20], [4, -20], [9, -36], [17, -36], [24, -18], [33, -10], [34, 4], [24, 12], [-24, 13]],
    (px, py) => run(px, py, y - 26 * size));
  limb([[-16, 8], [-19, 26], [-15, 44]], 9, 4);
  limb([[18, 6], [16, 26], [18, 44]], 8, 4);
  for (const foot of [[-25, 43], [-15, 45], [18, 45], [28 + step * 5, 41 - step * 5]]) stroke(paper, q([[foot[0] - 3, foot[1]], [foot[0] + 4, foot[1]]]), 3.6 * size, DEEP);
  shape([[43 + n, -34], [47 + n, -43], [56 + n, -43], [68 + n, -35], [67 + n, -29], [57 + n, -28], [49 + n, -28]], 0);
  shape([[44 + n, -40], [43 + n, -48], [50 + n, -43]], PALE);
  const [ex, ey] = q([[55 + n, -37]])[0];
  disc(paper, ex, ey, Math.max(1.1, 1.6 * size), DEEP);
  hair(paper, q([[60 + n, -31], [66 + n, -32]]), DEEP);
  for (const t of [[40, 10], [46, 0], [42, 8]]) hair(paper, q([t, [t[0] + 1, t[1] + 6]]), BLUE);
  shape([[-14, -22], [2, -26], [16, -22], [19, -2], [10, 6], [-10, 6], [-19, -2]], (px, py) => (((px * 2 + py) % 7) + 7) % 7 < 2 ? 0 : BLUE);
  stroke(paper, q([[-18, -8], [0, -5], [18, -8]]), 2 * size, DEEP);
  shape([[-13, -24], [-10, -34], [0, -38], [11, -34], [13, -24], [0, -21]], PALE);
  hair(paper, q([[-10, -30], [0, -33], [11, -30]]), BLUE);
}

function dunes(paper, points) {
  hair(paper, points, BLUE);
  hair(paper, points.map(([x, y]) => [x, y + 2]), PALE);
}

function tree(paper, x, y, move) {
  stroke(paper, [[x, y], [x + 3, y - 16], [x - 2, y - 32]], taper(4, 2), DEEP);
  for (const [dx, dy, r] of [[-10, -38, 8], [6, -42, 10], [16, -32, 7], [-2, -50, 7]]) disc(paper, x + dx + move, y + dy, r, PALE, BLUE);
  for (const [dx, dy] of [[-10, -38], [4, -44], [14, -32], [-2, -50]]) hair(paper, [[x + dx - 3 + move, y + dy], [x + dx + move, y + dy + 2], [x + dx + 3 + move, y + dy]], BLUE);
}

function sun(paper) {
  disc(paper, 207.5, 31.5, 14, PALE, BLUE);
  hair(paper, [[196, 29], [202, 26], [208, 28], [214, 27]], BLUE);
  hair(paper, [[202, 37], [209, 35], [218, 37]], BLUE);
}

function goose(paper, x, y, beat) {
  stroke(paper, [[x - 9, y + 2], [x, y], [x + 7, y - 2], [x + 12, y - 1]], taper(4, 1.6), DEEP);
  const tip = beat ? 6 : -8;
  wash(paper, maskOf(paper, [[x - 4, y], [x - 7, y + tip], [x + 4, y - 1]]), PALE, DEEP);
}

/** Picture a. */
export function paintHorse(phase) {
  const paper = new Paper(WIDE, HIGH);
  const move = sway(phase);
  sun(paper);
  dunes(paper, [[2, 156], [16, 143], [30, 137], [46, 141], [64, 150], [84, 143], [112, 147], [140, 141], [162, 148], [184, 138], [204, 145], [222, 135]]);
  horse(paper, 124, 100, 1.1, 1, move, phase === 1 || phase === 2 ? 1 : 0);
  for (const [x, y] of [[104, 11], [135, 25], [72, 23]]) goose(paper, x, y, phase % 2);
  tree(paper, 204, 165, phase % 2);
  return paper;
}

/** Picture b. */
export function paintCamel(phase) {
  const paper = new Paper(WIDE, HIGH);
  const move = sway(phase);
  sun(paper);
  dunes(paper, [[30, 146], [62, 141], [96, 147], [130, 142], [166, 147], [200, 141]]);
  tree(paper, 26, 124, phase % 2);
  camel(paper, 104, 98, 1.02, 1, move, phase === 1 || phase === 2 ? 1 : 0);
  return paper;
}

/** Picture c. */
export function paintCaravan(phase) {
  const paper = new Paper(WIDE, HIGH);
  const move = sway(phase);
  const step = phase % 2;
  camel(paper, 52, 64, 0.62, 1, move, step);
  horse(paper, 166, 66, 0.62, -1, -move, 1 - step);
  horse(paper, 50, 148, 0.62, -1, move, 1 - step);
  camel(paper, 176, 146, 0.62, -1, -move, step);
  return paper;
}

const RING = [[106, 40, 1], [182, 110, -1], [84, 158, -1], [36, 106, 1]];

/** The Cat's picture. In pose 1 the horses start. */
export function paintHorseRing(pose) {
  const paper = new Paper(WIDE, HIGH);
  for (const [x, y, way] of RING) horse(paper, x, y, 0.54, way, pose, pose);
  tree(paper, 28, 64, 0);
  return paper;
}

/** For the card of the dish: 160 by 128. */
export function paintSmallRoad(paper) {
  horse(paper, 72, 74, 0.86, 1);
  dunes(paper, [[16, 108], [48, 106], [80, 108], [112, 106], [143, 108]]);
}

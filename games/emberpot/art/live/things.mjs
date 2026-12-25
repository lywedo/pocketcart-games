// Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
// The Cat: c cream, g ginger, k dark. The moon jar: w white, y yellow, b brown, p its cheeks.

import { solid } from "../../tools/stack-shapes.mjs";
import { breakOpen, carve, egg, limb, skin } from "./shape.mjs";

const between = (v, a, b) => v >= a && v < b;

const TOES = [-14.6, -5.2, 5.2, 14.6];

/** Its arm goes on far behind it, so that the flat arm above the box meets it however tall or turned it is. */
function paw(claws) {
  const s = solid(48, 88, 22);
  carve(s, "g", (x, y, z) => y < 4 && (x / 18.4) ** 2 + (z / 15) ** 2 < 1);
  egg(s, "g", [0, 2, 4], [21.6, 17, 14]);
  for (const [i, x] of TOES.entries()) {
    const y = i % 3 ? 17 : 12.5;
    const away = claws ? 1.06 : 1;
    egg(s, "c", [x * away, y, 5.4], [5.9, 6.4, 7]);
    if (claws) limb(s, "k", [x * away, y + 4, 4], [x * 1.12, y + 9.5, 1], 1.8, 0.8);
  }
  return skin(s, (x, y, z) => {
    if (y > 9) return z < 9.5 && [-9.9, 0, 9.9].some((gap) => Math.abs(x - gap) < 1.1) ? "k" : null;
    if (Math.abs(x) < 1.6 && y > -18 && y < -1) return "k";
    return (y + 90 + Math.abs(x) * 0.3) % 9 < 2.6 && Math.abs(x) > 8.5 ? "k" : null;
  });
}

const TAIL_AXIS = 13;

/** It turns round its own axis. The stripe winds once in 16 pixels: the field repeats the left two columns. */
function tail(bushy) {
  const s = solid(96, 26, 26);
  const thick = bushy ? 12.6 : 10.6;
  const hook = (x) => (x > 4 ? ((x - 4) / 18) ** 2 * 4 : 0);
  carve(s, "g", (x, y, z) => {
    const ragged = bushy && (x + 48) % 4 < 2 ? 1.6 : 0;
    const end = x > 8 ? Math.sqrt(Math.max(0, 1 - ((x - 8) / 15) ** 2)) : 1;
    return Math.hypot(y, z - TAIL_AXIS - hook(x)) < (thick - ragged) * end;
  });
  return skin(s, (x, y, z) => {
    if (x > 11) return "c";
    const wound = (x + 48) / 16 + Math.atan2(y, z - TAIL_AXIS) / (2 * Math.PI) + 1;
    return wound % 1 < 0.3 ? "k" : null;
  });
}

const CRACKS = [
  [[-4, 47], [2, 39], [-5, 33], [3, 26], [-1, 18]],
  [[3, 26], [11, 21], [10, 12]],
  [[2, 39], [12, 36], [17, 30]],
];

const near = ([x0, y0], [x1, y1], x, y) => {
  const t = Math.min(1, Math.max(0, ((x - x0) * (x1 - x0) + (y - y0) * (y1 - y0)) / ((x1 - x0) ** 2 + (y1 - y0) ** 2)));
  return Math.hypot(x - x0 - t * (x1 - x0), y - y0 - t * (y1 - y0));
};

/** The jar of the cards: awake with a smile, asleep with cracks all round, or broken. */
function moon(face) {
  const awake = face === "awake";
  const s = solid(54, 54, 60);
  const ball = (z) => 25.5 * Math.sqrt(Math.max(0, 1 - ((z - 24) / 25.5) ** 2));
  carve(s, "w", (x, y, z) => z < 48 && Math.hypot(x, y) < Math.max(ball(z), z < 4 ? 13 : 0));
  carve(s, "w", (x, y, z) => between(z, 45, 54) && Math.hypot(x, y) < 11);
  carve(s, "y", (x, y, z) => between(z, 53, 58) && Math.hypot(x, y) < 13.5);
  carve(s, "b", (x, y, z) => between(z, 57, 58) && Math.hypot(x, y) < 9.5);
  skin(s, (x, y, z) => {
    if (y < 6) return null;
    const dx = Math.abs(x) - 9.5;
    if (awake && Math.hypot(dx, (z - 28) * 0.72) < 3.6) return Math.hypot(x > 0 ? x - 10.6 : x + 8.4, z - 30) < 1.4 ? "w" : "b";
    if (!awake && Math.abs(dx) < 4.6 && Math.abs(z - 25 - dx * dx * 0.13) < 1.1) return "b";
    if (awake && Math.abs(x) < 5 && Math.abs(z - 18.5 - x * x * 0.16) < 1.2) return "b";
    if (!awake && Math.hypot(x, z - 19) < 2) return "b";
    return Math.hypot(Math.abs(x) - 17, (z - 21) * 1.3) < 2.8 ? "p" : null;
  });
  if (awake) return s;
  if (face === "broken") return breakOpen(s, "b", { low: 31, wall: ball, shards: [["w", -20, 15, 9], ["w", 19, 18, 7], ["y", 4, 23, 8]] });
  return skin(s, (x, y, z) => {
    if (z > 48) return null;
    const round = ((Math.atan2(x, y) / (2 * Math.PI) + 1.08) * 3) % 1;
    const along = (round - 0.5) * 50;
    return CRACKS.some((line) => line.slice(1).some((to, i) => near(line[i], to, along, z) < 0.9)) ? "b" : null;
  });
}

export const paws = [paw(false), paw(true)];
export const tails = [tail(false), tail(true)];
export const moons = ["awake", "cracked", "broken"].map(moon);

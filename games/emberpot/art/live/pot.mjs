// Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
// o the warm clay, g the glaze, k dark; in the big pot also d dark clay and w the light in the belly.

import { solid } from "../../tools/stack-shapes.mjs";
import { breakOpen, carve, skin } from "./shape.mjs";

const BOTH = [-1, 1];
const WIDE = 16;
const HIGH = 20;
const HUB = 2.4;
const REACH = 6.2;

function wheels(s, turn) {
  carve(s, "g", (x, y, z) => Math.abs(x) > 5 && Math.hypot(y, z - HUB) < 2.5);
  return skin(s, (x, y, z) => {
    if (Math.abs(x) < 5 || z > 5) return null;
    const from = Math.hypot(y, z - HUB);
    if (from < 0.8) return "k";
    return from < 1.7 && (Math.abs(y) < 0.6) === (turn === 0) ? "o" : null;
  });
}

function stove({ lift = 0, turn = 0, lid = 0 }) {
  const low = 1 + lift;
  const s = solid(WIDE, WIDE, HIGH)
    .box(low + 7, 6, 2, 2, "o", { y: -4 })
    .box(low + 13, 1, 2, 2, "k", { y: -4 })
    .lathe(low, [7, 9.4, 11, 11, 11, 11, 11, 11, 10], "o")
    .lathe(low + 9, [9.4], "k");
  s.box(low + 1, 6, 6, 4, "g", { y: 4 }).box(low + 2, 4, 4, 2, "k", { y: 5.2 }).box(low + 2, 1, 2, 2, "o", { y: 5.2 });
  s.lathe(low + 9 + lid, [8, 8, 5], "g").box(low + 12 + lid, 1, 2, 2, "k");
  return carve(wheels(s, turn), ".", (x, y) => Math.hypot(x, y) > REACH);
}

export const pot = [stove({}), stove({ lift: 1, turn: 1 }), stove({ turn: 1 }), stove({ lift: 1 }), stove({ lid: 2 })];

const BIG = 72;
const between = (v, a, b) => v >= a && v < b;

/** The pot of the title and the cards, without its lid. One cell is one pixel. */
function kettle(open, whole = true) {
  const s = solid(BIG, BIG, 58);
  const belly = (z) => 31 * Math.sqrt(Math.max(0, 1 - ((z - 30) / 31) ** 2));
  carve(s, "o", (x, y, z) => between(z, 8, 50) && Math.hypot(x, y) < belly(z));
  carve(s, "d", (x, y, z) => between(z, 48, 52) && Math.hypot(x, y) < 25);
  carve(s, "k", (x, y, z) => between(z, 50, 52) && Math.hypot(x, y) < 21);
  for (const side of BOTH) {
    const [lens, tall] = [5.4, open ? 8 : 1.6];
    skin(s, (x, y, z) => (y > 8 && ((x - side * 11) / lens) ** 2 + ((z - 35) / tall) ** 2 < 1 ? "k" : null));
    if (open) skin(s, (x, y, z) => (y > 8 && Math.hypot(x - side * 11 + 1.5, z - 38) < 2.2 ? "w" : null));
  }
  const flame = (x, z, grow) => [[-5, 3.4, 7], [0, 4, 11], [5, 3.4, 6]].some(([at, wide, high]) => Math.abs(x - at) < (wide + grow) * Math.sqrt(Math.max(0, 1 - (z - 10) / (high + grow))));
  carve(s, "d", (x, y, z) => between(y, 20, 33) && Math.abs(x) < 13 && between(z, 6, 26));
  carve(s, "k", (x, y, z) => between(y, 29, 32) && Math.abs(x) < 9.5 && between(z, 9, 23));
  if (whole) {
    carve(s, "o", (x, y, z) => between(y, 29, 32) && between(z, 9, 23) && flame(x, z, 0));
    carve(s, "w", (x, y, z) => between(y, 29, 32) && between(z, 9, 23) && flame(x, z + 2, -2));
  }
  carve(s, ".", (x, y, z) => between(y, 32, 34) && Math.abs(x) < 9.5 && between(z, 9, 23));
  for (const side of BOTH) {
    for (const y of [-13, 13]) {
      carve(s, "d", (x, b, z) => between(x * side, 21, 31) && Math.hypot(b - y, z - 9) < 9);
      carve(s, "k", (x, b, z) => between(x * side, 29, 31) && Math.hypot(b - y, z - 9) < 3);
    }
  }
  if (whole) return s;
  return breakOpen(s, "k", { low: 38, wall: belly, shards: [["o", -27, 26, 10], ["d", 25, 29, 8], ["o", 4, 34, 6]] });
}

/** Its lid, with the stove pipe. */
function lid() {
  const s = solid(48, 48, 26);
  carve(s, "g", (x, y, z) => between(z, 0, 4) && Math.hypot(x, y) < 22.5);
  carve(s, "g", (x, y, z) => between(z, 4, 13) && Math.hypot(x, y) < 20 * Math.sqrt(1 - ((z - 4) / 11) ** 2));
  carve(s, "k", (x, y, z) => between(z, 11, 14) && Math.hypot(x, y) < 3);
  carve(s, "g", (x, y, z) => between(z, 13, 20) && Math.hypot(x, y, z - 16) < 4.4);
  carve(s, "g", (x, y, z) => between(z, 4, 24) && Math.hypot(x, y + 15) < 4.6);
  return carve(s, "k", (x, y, z) => between(z, 22, 26) && Math.hypot(x, y + 15) < 5.6);
}

export const kettles = [kettle(true), kettle(false), kettle(false, false)];
export const lids = [lid()];

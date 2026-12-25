// Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
// The lantern that turns under STAGE CLEAR: one for each stage, a solid of revolution with its picture on both sides.
// Light comes from the front, so half of the views are the others mirrored.

import { grid } from "./lib.mjs";
import { hit, sameTile } from "./title-lantern.mjs";

const TURN = 2 * Math.PI;
export const KEEP_VIEWS = 12;
export const KEEP_BOX = { left: -16, top: -20, wide: 32, high: 48 };
const RIBS = 12;
const R = 16;
const BODY = 12;

// Body colours, in the first palette's order: outline and ribs, light paper, red. Then the metal's, in the last one's.
const [BLACK, LIGHT, RED] = [1, 2, 3];
const [SHADE, GOLD, SHINE] = [5, 6, 7];

// Pictures: # red, o light, x black, a dot the paper itself.
export const PICTURES = {
  chili: grid(`
    ......oooooo......
    ....oooooooooo....
    ...oooooooxxooo...
    ..ooooooooxooooo..
    .ooooooooxxxooooo.
    .oooooox#####xooo.
    ooooooox######xooo
    oooooox##o####xooo
    ooooox##o####xoooo
    ooox########xooooo
    oox########xoooooo
    .oox#####xxoooooo.
    .ooooxxxxoooooooo.
    ..oooooooooooooo..
    ...oooooooooooo...
    ....oooooooooo....
    ......oooooo......
  `),
  mochi: grid(`
    ..................
    ..................
    ..................
    ..................
    ...xx........xx...
    ..xxxx......xxxx..
    ..xxxx......xxxx..
    ..xxxx......xxxx..
    ...xx........xx...
    .##....x..x....##.
    ####...xxxx...####
    .##.....xx.....##.
    ..................
    ..................
  `),
  noodle: grid(`
    .......oooooo.......
    ....oooooooooxxo....
    ...oooooooooxxooo...
    ..ooooooooxxoooxxo..
    .oooooooxxoooxxoooo.
    .oooooxxoooxxoooooo.
    oooooxoxxxxooooooooo
    oooxxooxoxxoxxoooooo
    ooxooxooxooxooxooooo
    o##################o
    o##################o
    oo#oo#oo#oo#oo#oo#oo
    .oo##############oo.
    .ooo############ooo.
    ..oooo########oooo..
    ...ooo########ooo...
    ....oooooooooooo....
    .......oooooo.......
  `),
  fist: grid(`
    ......oooo.oooo.....
    .oooo.ooooxoooo.....
    oooooxooooxooooxooo.
    oooooxooooxooooxoooo
    oooooxooooxooooxoooo
    oooooxooooxooooxoooo
    oooooxooooxooooxoooo
    oooooxooooxooooxoooo
    oxxxxxxxxxxxxxxxoooo
    xooooooooooooooxoooo
    xooooooooooooooxoooo
    oxxxxxxxxxxxoooxoooo
    ooooooooooooxxxooooo
    .oooooooooooooooooo.
    ..oooooooooooooooo..
    ...xxxxxxxxxxxxxx...
    ...oooooooooooooo...
    ....oooooooooooo....
  `),
};

const barrel = (power, low = 1) => (z) => R * (1 - Math.abs(z / (BODY + 0.6)) ** power) ** 0.5 * (z < 0 ? low : 1);
const metal = (foot) => [
  { name: "cord", from: 17, to: 20, radius: () => 1 },
  { name: "cap", from: BODY - 0.5, to: 17, radius: (z) => (z > 15 ? 3.5 : z > 13.5 ? 6 : 7.5) },
  { name: "foot", from: -15, to: -BODY + 0.5, radius: () => foot },
  { name: "bead", from: -18, to: -15, radius: () => 2 },
  { name: "tassel", from: -27.5, to: -18, radius: (z) => 2.4 + (-18 - z) * 0.13 },
];
export const LANTERNS = [
  { name: "chili", paper: RED, girth: barrel(2.4, 0.94), foot: 5 },
  { name: "mochi", paper: LIGHT, girth: barrel(3), foot: 7 },
  { name: "noodle", paper: RED, girth: barrel(6), foot: 7 },
  { name: "fist", paper: RED, girth: barrel(2.3), foot: 6 },
];
export const KEEP_NAMES = LANTERNS.map(({ name }) => name);

const around = (angle) => ((angle % TURN) + TURN) % TURN;
const rib = (angle) => Math.floor((around(angle) * RIBS) / TURN);
const INKS = { "#": RED, o: LIGHT, x: BLACK };

const IN_METAL = [0, SHADE, SHINE, SHADE];
const isBodyRow = (y) => y >= 8 && y < 32;

function paint({ ring, x, z, angle }, turn, beside, { name, paper }) {
  if (ring.name === "body") {
    const picture = PICTURES[name];
    const half = (around(angle - turn + Math.PI / 2) % Math.PI) - Math.PI / 2;
    const ink = picture[Math.floor(picture.length / 2 - z)]?.[Math.floor(half * R + picture[0].length / 2)];
    const edge = Math.abs(x) > ring.radius(z) - 1;
    if (edge) return BLACK;
    if (INKS[ink]) return INKS[ink];
    const other = x < 0 ? beside[0] : beside[1];
    const line = other?.ring === ring && rib(other.angle - turn) !== rib(angle - turn);
    return line ? (paper === LIGHT ? RED : BLACK) : paper;
  }
  if (ring.name === "cord") return SHADE;
  if (ring.name === "tassel") return Math.abs(x) < 1 ? SHINE : Math.floor(Math.abs(x)) & 1 ? SHADE : GOLD;
  if (Math.abs(x) > ring.radius(z) - 1) return SHADE;
  return Math.abs(x) < 2 ? SHINE : GOLD;
}

export const KEEP_ROWS = [
  { x: -8, count: 2 }, { x: -16, count: 4 }, { x: -16, count: 4 }, { x: -16, count: 4 }, { x: -8, count: 2 },
  { x: -4, count: 1 },
];
const METAL_PALETTE = 3;

/** One stage's tiles, and for every view the tile and attribute of each sprite, row by row. */
export function keepSheet(index) {
  const names = [];
  const views = keepsake(index).map((view) => {
    const cells = [];
    const seen = new Set();
    KEEP_ROWS.forEach(({ x, count }, row) => {
      for (let i = 0; i < count; i++) {
        const tile = Uint8Array.from({ length: 64 }, (_, k) => {
          const [px, py] = [x + i * 8 + (k & 7) - KEEP_BOX.left, row * 8 + (k >> 3)];
          seen.add(py * KEEP_BOX.wide + px);
          return view[py][px] & 3;
        });
        const { name, flip } = sameTile(tile);
        if (!names.includes(name)) names.push(name);
        cells.push({ tile: names.indexOf(name), attr: flip | (isBodyRow(row * 8) ? 0 : METAL_PALETTE) });
      }
    });
    if (view.some((line, y) => line.some((ink, x) => ink && !seen.has(y * KEEP_BOX.wide + x)))) {
      throw new Error(`the ${KEEP_NAMES[index]} lantern reaches outside its sprites`);
    }
    return cells;
  });
  return { tiles: names.map((name) => Uint8Array.from(name)), views };
}

/** One stage's lantern in every view: 1 to 3 in the first sprite palette, 5 to 7 in the last one, 0 clear. */
export function keepsake(index) {
  const lantern = LANTERNS[index];
  const rings = [{ name: "body", from: -BODY, to: BODY, radius: lantern.girth }, ...metal(lantern.foot)];
  const { left, top, wide, high } = KEEP_BOX;
  const hits = Array.from({ length: high }, (_, j) =>
    Array.from({ length: wide }, (_, i) => hit(left + i + 0.5, -(top + j + 0.5), rings)));
  const drawn = Array.from({ length: KEEP_VIEWS / 2 + 1 }, (_, view) => {
    const turn = (view * Math.PI) / KEEP_VIEWS;
    return hits.map((row, y) => row.map((at, i) => {
      const ink = at ? paint(at, turn, [row[i - 1], row[i + 1]], lantern) : 0;
      if (isBodyRow(y)) return ink > RED ? BLACK : ink;
      return ink && ink <= RED ? IN_METAL[ink] : ink;
    }));
  });
  return Array.from({ length: KEEP_VIEWS }, (_, view) => (
    view < drawn.length ? drawn[view] : drawn[KEEP_VIEWS - view].map((row) => row.toReversed())));
}

// Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
// The market street's solids, each in the colours of the palette it stands in, and what Bao has at home.

import { grid } from "./lib.mjs";
import { CAROUSEL_HIGH } from "./live-places.mjs";
import { ball, paint, part, shape, solid } from "./solid-lib.mjs";

const RED = [0x06, 0x16, 0x27];
const WOOD = [0x0c, 0x17, 0x37];
const CREAM = [0x07, 0x27, 0x37];

// The shadow play of the carousel: a horse chases a fighter, all the way round.
const SHADOWS = [
  grid(`
    .........##..
    ........####.
    .......######
    ..########.##
    .#########...
    ##########...
    #.########...
    ..##....##...
    .##.....##...
    .##......##..
    ##........##.
    #..........#.
  `),
  grid(`
    ...###.......
    ...###.......
    ....#........
    ..#####...##.
    .######..###.
    ##.####.###..
    #..#######...
    ...#####.....
    ...###.......
    ..###........
    ..##.........
    ..###........
  `),
];

/** A lantern whose paper is a slow wheel of shadows, with a tiled roof over it. */
function carousel() {
  const s = solid(26, 26, CAROUSEL_HIGH);
  const [foot, top] = [8, 24];
  s.lathe(0, [3, 4, 4, 4, 3, 3, 5], "t");
  s.lathe(foot - 1, [18, 20], "g");
  s.lathe(foot + 1, new Array(top - foot - 1).fill(19), "p");
  s.lathe(top, [21, 21], "g");
  paint(s, (x, y, z, was) => {
    if (was !== "p") return null;
    const [n, along] = part(Math.atan2(x, y) + Math.PI / 4, 4);
    if (z > top - 1 || z < foot + 2 || Math.min(along, 1 - along) < 0.05) return "r";
    const [u, v] = [Math.floor((along - 0.5) * 15.5 + 6.5), Math.floor(top - z - 3)];
    return SHADOWS[n % 2][v]?.[u] === "#" ? "k" : null;
  });
  // The roof: six eaves that turn up at the corners, then a knob.
  shape(s, (x, y, z) => {
    const up = z - top - 2;
    if (up < 0 || up > 7) return null;
    const angle = Math.abs(part(Math.atan2(x, y) + Math.PI / 6, 6)[1] - 0.5) * 2;
    const reach = 12.6 - up * 1.4 + (up < 2 ? angle * 0.8 - 0.8 : 0);
    if (Math.hypot(x, y) > reach) return null;
    return angle > 0.84 ? "g" : up < 1 ? "g" : "r";
  });
  return s.lathe(33, [5, 6, 4], "g");
}

/** The bun over the market sign, small enough for four tiles, with its face on both sides. */
function signBun() {
  const s = solid(15, 15, 12);
  s.lathe(0, [11, 13, 14.6, 15, 15, 15, 14.4, 13.4, 12, 9.6, 6.6, 3], "w");
  return paint(s, (x, y, z) => {
    const side = Math.abs(x);
    if (Math.abs(y) > 3.6 && z > 3 && z < 7 && side > 2 && side < 4.4) return "k";
    if (Math.abs(y) > 5 && z > 2 && z < 4 && side < 1.6) return "k";
    if (z < 1) return "y";
    return z > 8 && part(Math.atan2(x, y) + z * 0.2, 6)[1] < 0.3 ? "y" : null;
  });
}

/** The lantern over the poster. */
export function little() {
  const s = solid(15, 15, 15);
  s.lathe(0, [3, 7, 8], "g");
  s.lathe(2, [9.4, 12, 14, 15, 15, 15, 14, 12, 9.4], "r");
  s.lathe(11, [8, 7, 3], "g");
  return paint(s, (x, y, z, was) => {
    if (was !== "r") return null;
    const [n, along] = part(Math.atan2(x, y) + Math.PI / 6, 6);
    if (n % 3 === 0 && Math.abs(along - 0.5) * 7.8 + Math.abs(z - 6.5) * 0.8 < 2.9) return "c";
    return Math.min(along, 1 - along) < 0.12 ? "k" : null;
  });
}

const FACE = grid(`
  .kk....kk.
  .kk....kk.
  ..........
  y..k..k..y
  ....kk....
`);
/** The bun on the counter of the last card but one: big, with a face on both sides. */
function bigBun() {
  const s = solid(28, 28, 24);
  s.lathe(0, [20, 24], "y");
  s.lathe(2, [25, 26, 27, 27, 27, 26, 26, 25, 24, 23, 21, 19, 16, 13, 10, 7], "w");
  s.lathe(17, [5, 4, 3], "y");
  return paint(s, (x, y, z, was) => {
    if (was !== "w") return null;
    const angle = Math.atan2(x, y);
    if (z > 10) return part(angle + (z - 10) * 0.11, 10)[1] < 0.24 ? "y" : null;
    const half = (((angle + 2.5 * Math.PI) % Math.PI) - Math.PI / 2) * 13;
    const ink = FACE[Math.floor(10 - z)]?.[Math.floor(half + 5)];
    return ink && ink !== "." ? ink : null;
  });
}

/** The lucky cat on Bao's shelf. Its raised paw is the pose. */
function cat(paw) {
  const s = solid(22, 16, 26);
  s.lathe(0, [13, 14, 15, 15, 14, 14, 13, 12, 11, 10], "w");
  ball(s, 9, 16, 13, 12, "w");
  for (const x of [-5, 5]) {
    s.taper(19, 5, [5, 4], [1, 2], "w", { x });
    s.box(20, 2, 2, 1, "r", { x, y: 2 });
  }
  shape(s, (x, y, z) => (Math.hypot(x, y) < 6.6 && z > 9 && z < 11 ? "k" : null));
  ball(s, 6.5, 4, 4, 4, "r", { y: 6 });
  // From the middle outwards: closed eyes that laugh, and a mouth whose ends turn up.
  const FACE = ["...k.", "..k.k", "....", "k.k..", ".k..."];
  paint(s, (x, y, z) => (y > 1 && FACE[Math.floor(17 - z)]?.[Math.floor(Math.abs(x))] === "k" ? "k" : null));
  const [high, out] = [[22, 1], [18, 4], [13, 6]][paw];
  s.box(6, high - 7, 4, 4, "w", { x: 8.5, y: 1 });
  s.box(high - 2, 4, 5, 5, "w", { x: 8.5, y: out });
  s.box(high - 1, 1, 3, 1, "k", { x: 8.5, y: out + 2 });
  return s;
}

const HANGS = { tilt: 0.25, light: "left", shadows: false };
const STANDS = { tilt: 0.3, light: "left" };

export const STREET_SOLIDS = [
  {
    name: "carousel", solid: carousel(), ...HANGS, light: "front", colours: RED, outline: 0, seams: false,
    inks: { p: [2, 3, 3], k: 1, r: [1, 2, 2], g: [2, 3, 3], t: [2, 2, 3] }, round: "p", pivot: CAROUSEL_HIGH, most: { box: [32, 38] },
  },
  { name: "sign-bun", solid: signBun(), tilt: 0.2, light: "left", colours: WOOD, inks: { w: [2, 3, 3], y: 2, k: 1 }, round: "w", shadows: false, seams: false, most: { box: [16, 16] } },
  { name: "little", solid: little(), ...HANGS, tilt: 0.2, colours: RED, hang: true, inks: { r: [1, 2, 2], g: [2, 3, 3], c: 3, k: 1 }, round: "r", seams: false, most: { box: [16, 16] } },
  { name: "big-bun", solid: bigBun(), ...STANDS, colours: CREAM, inks: { w: [2, 3, 3], y: [1, 2, 2], k: 1 }, round: "w", most: { box: [32, 32] } },
  { name: "lucky-cat", poses: [0, 1, 2].map(cat), ...STANDS, colours: CREAM, inks: { w: [2, 3, 3], r: [1, 2, 2], k: 1 }, round: "w", outline: 1, most: { box: [32, 32] } },
];

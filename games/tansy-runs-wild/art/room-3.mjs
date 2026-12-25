// Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.

import { Bank, BlockSet, Pic, disc, either, grid, poly, ranges, rect } from "./bg-lib.mjs";
import { baize, crack, frieze, hem, lawnSeams, picture, torn } from "./scene-lawn.mjs";
import { addPlants, eachFrame } from "./scene-terraces.mjs";
import { edged } from "./scene-washday.mjs";

const SKY = 0;
const LEAF = 1;
const ACCENT = 3;
const TAU = Math.PI * 2;

/* ---- The Baron's mowing carriage: 96 by 80 ---- */

/** The canopy is a deck she can stand on. Its fringe swings, 16 wide. */
function canopy(frame) {
  const pic = new Pic(16, 16).fill(rect(0, 0, 16, 8), (x, y) => (y === 0 ? 3 : y === 1 || x % 8 === 7 || y === 7 ? 1 : x < 8 ? 2 : 3));
  pic.fill(rect(0, 8, 16, 5), (x, y) => {
    const drop = 9 + [0, 1, 2, 3, 3, 2, 1, 0][x % 8];
    return y > drop ? 0 : y === drop ? 1 : x < 8 ? 3 : 2;
  });
  const swing = [-1, 0, 1, 0][frame];
  for (const x of [0, 8]) {
    pic.fill(rect(x + 7, 8, 1, 4), 1);
    pic.stamp(x + 6 + (x ? swing : -swing), 11, ["121", "232", "2.2", "1.1"]);
  }
  return pic;
}

const CREST = grid(`
  ............11..............
  ...........1221.............
  .22........1331........22...
  .222......122221......222...
  .2222....12222221....2222...
  .22222..1222222221..22222...
  .222222122222222221222222...
  .1222222222222222222222221..
  .1222222222222222222222221..
  .1223322233222332223322221..
  .1223322233222332223322221..
  .1222222222222222222222221..
  .1111111111111111111111111..
  .1333333333333333333333331..
  .1111111111111111111111111..
`);

/** Window, crest, window: 64 by 32. */
function cabin() {
  const pic = new Pic(64, 32).fill(rect(0, 0, 64, 32), 1);
  pic.fill(rect(0, 1, 64, 2), 2).fill(rect(0, 28, 64, 2), 2).fill(rect(0, 28, 64, 1), 3);
  for (const x of [0, 48]) {
    const pane = either(disc(x + 8, 11, 6, 6), rect(x + 2, 11, 12, 15));
    pic.fill(pane, (px, y) => {
      if (!pane.has(px - 1, y) || !pane.has(px + 1, y) || !pane.has(px, y - 1) || !pane.has(px, y + 1)) return 2;
      const at = Math.abs(px - x - 7.5);
      const open = y < 13 ? 0 : y < 20 ? (y - 12) / 2.4 : 3.2 - (y - 20) / 5;
      if (at < open) return 1;
      return y === 19 || y === 20 ? 2 : (px - x) % 2 ? 3 : at > 4 ? 2 : 3;
    });
  }
  const shield = disc(32, 16, 15.6, 12);
  edged(pic, shield, (x, y) => (Math.hypot((x - 31.5) / 15.6, (y - 15.5) / 12) > 0.88 ? 2 : 3));
  return pic.stamp(19, 7, CREST.map((row) => row.slice(0, 26)));
}

/** The front: polished plates. The same on its left and right side. */
function plates() {
  return new Pic(16, 16).fill(rect(0, 0, 16, 16), (x, y) => {
    const near = Math.min(x, 15 - x);
    if (near === 0 || y % 8 === 7) return 1;
    if (near === 2 && y % 8 === 3) return 1;
    if (y % 8 === 0) return 3;
    return near > 3 && (x + y) % 8 < 2 ? 3 : 2;
  });
}

const CLOD = grid(`
  3.....3
  33...33
  .33.33.
  ..333..
  ..23...
  ...3...
  ..3....
`);

/** The back: years of wet cuttings, so it is soft. 16 by 32, the lower half stands over the grass. */
function dirt() {
  const rough = [0, 1, 1, 0, 0, 1, 2, 1];
  const pic = new Pic(16, 32).fill(rect(0, 0, 16, 32), 1);
  for (const y of [0, 16]) pic.stamp(1, y, CLOD).stamp(8, y + 8, CLOD).stamp(10, y + 2, ["22.", ".22"]).stamp(2, y + 11, ["22.", "222", ".2."]);
  return pic.fill(rect(0, 0, 16, 32), (x, y) => {
    const near = Math.min(x, 15 - x);
    const edge = rough[y % 8];
    if (y > 29 || (y === 29 && x % 4 === 1)) return 0;
    if (near < edge) return 0;
    return near === edge ? 2 : null;
  });
}

const SPOKES = 8;
function wheel(frame) {
  const pic = new Pic(32, 32).fill(rect(0, 0, 32, 14), 1).fill(rect(0, 0, 32, 1), 2);
  const turn = frame / 4;
  return pic.fill(disc(16, 15.6, 15.8, 15.4), (x, y) => {
    const [dx, dy] = [x - 15.5, y - 15];
    const far = Math.hypot(dx, dy);
    const at = (((Math.atan2(dy, dx) * SPOKES) / TAU + SPOKES + turn) % 1) * 4;
    if (far > 14.7) return 1;
    if (far > 11.6) return at < 1 ? 3 : 2;
    if (far > 10.6) return 1;
    if (far < 2) return 1;
    if (far < 4.2) return 3;
    if (far < 5.2) return 1;
    return at < 1.3 ? 2 : at < 1.9 && far > 7 ? 3 : 1;
  });
}

/** The lowest plate. The screen is split under its last line, so that line is cloth. */
function lastPlate() {
  return plates().fill(rect(0, 14, 16, 2), (_, y) => (y === 14 ? 1 : 0));
}

/** What is left of it: the canopy over a wheel, 32 by 16. */
function wreck() {
  const pic = new Pic(32, 16);
  const cloth = poly([[0, 16], [3, 9], [9, 3], [15, 6], [20, 5], [24, 16]]);
  pic.fill(disc(23, 8.5, 8, 7.6), (x, y) => {
    const far = Math.hypot(x - 22.5, y - 8);
    return far > 6.6 || (far < 4.8 && far > 3.8) ? 1 : far > 4 ? 3 : (x + y) % 3 === 0 ? 1 : 0;
  });
  edged(pic, cloth, (x, y) => ((x * 2 + y) % 14 < 7 ? 2 : 3));
  pic.line(9, 4, 6, 15, 1).line(15, 7, 16, 15, 1).line(26, 0, 21, 5, 1).line(27, 0, 22, 5, 3);
  return pic.fill(rect(0, 14, 32, 1), (x) => (x % 9 === 8 ? 0 : 1)).fill(rect(0, 15, 32, 1), 0);
}

/** A drain in the lawn, 32 wide: the floor she ducks on. */
function drain() {
  return new Pic(32, 16).fill(rect(0, 0, 32, 15), (x, y) => {
    if (y === 0) return 3;
    if (y === 1 || y === 14) return 1;
    if (y === 2 || y === 13) return 2;
    return [1, 1, 2, 3, 3, 2, 1, 1][x % 8];
  });
}

/* ---- Tiles ---- */

const still = new Bank("bg-s3-room", 0, 1, ranges(0x00, {
  cloth: 1, seams: 2, "box hedge": 1, baize: 8, torn: 8, livery: 8, drain: 4, carriage: 44, wreck: 8, spare: 44,
}));
const moving = new Bank("bg-s3-xboss", 0x80, 4, ranges(0x80, { plants: 44, "carriage, moving": 28, hem: 6, spare: 50 }));
lawnSeams(still);
export const blocks = new BlockSet(still, moving);

const deck = eachFrame(canopy);
addPlants(blocks)
  .addAll(LEAF, "baize", baize(), ["GH+&"])
  .addAll(LEAF, "torn", crack(), ["%"])
  .addAll(LEAF, "torn", torn(), ["g"])
  .addAll(SKY, "livery", frieze(), ["dD"])
  .addAll(SKY, "drain", drain(), ["v"])
  .add("1", ACCENT, ["carriage", "carriage", "carriage, moving", "carriage, moving"], deck)
  .addAll(SKY, "carriage", cabin(), ["234", "567"])
  .addAll(SKY, "carriage", plates(), ["F"])
  .addAll(SKY, "carriage, moving", eachFrame(lastPlate), ["f"])
  .addAll(LEAF, "carriage", dirt(), ["B", "b"])
  .addAll(SKY, "carriage, moving", eachFrame(wheel), ["ac", "ej"])
  .addAll(ACCENT, "wreck", wreck(), ["rR"])
  .addAll(LEAF, "hem", eachFrame(hem), ["\"'"]);

/** Blocks whose top someone can stand on; 1 is the canopy. */
export const STANDING = "GH+&%gv1";

const EMPTY = ".".repeat(32);
const FLOOR = ["G+..&G+..&G+..&G", "dDvvdDdvvDdDvvdD"];
const MACHINE_X = 80;
const HEM = "\"'";
const band = (left, chars, right) => [...new Array(4).fill("."), left, ...chars, right, ...new Array(20).fill(".")];

export const pictures = [
  picture({
    name: "still-baron-arena",
    set: blocks,
    banks: [still, moving],
    map: [
      EMPTY,
      band(".", "111111", "."),
      band("leaf-r-opening", "B2342F", "."),
      band(")", "B5675F", "."),
      band(".", "BacacF", "."),
      band(")", "bejejf", "."),
      ...FLOOR,
    ],
    hemRow: HEM,
    status: { hearts: 3, seeds: 30, beds: 44, ofBeds: 48, tries: 2, boss: 9 },
    scroll: { clouds: 60, hills: 110, play: (MACHINE_X - 100) & 511, hem: 0, frame: 1 },
    split: [[192, 0]],
    actors: [{ name: "tansy", pose: "run_1", x: 72, feet: 144 }],
  }),
  picture({
    name: "still-baron-arena-torn",
    set: blocks,
    banks: [still, moving],
    map: [
      EMPTY,
      EMPTY,
      EMPTY,
      EMPTY,
      EMPTY,
      [..."rR...", "bud", ..."....", "bud-opening", ..."...rR",...".".repeat(16)],
      "G+..&%+..&g%..&G",
      FLOOR[1],
    ],
    hemRow: HEM,
    status: { hearts: 2, seeds: 21, beds: 44, ofBeds: 48, tries: 2, boss: 5 },
    scroll: { clouds: 60, hills: 110, play: 0, hem: 0, frame: 2 },
    actors: [{ name: "tansy", pose: "jump", x: 84, feet: 140 }],
  }),
];

export const banks = [still, moving];
export const sheets = { "bg-s3-room": still.sheet(), "bg-s3-xboss": moving.sheet() };

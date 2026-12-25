// Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
// Scene 0, the market street: the first two places of street-4.mjs, fitted to the 512 px picture and one walk.
// The wall is one tall picture in two tile banks, so its bands meet at joints and not at separator rows.

import {
  BASKET, CAT, POSTER, ROOF_CAT, STRIPS, alley, area, baoStall, beam, canopy, chimney, eaves, flat, floorStrip,
  foreground, inside, lanternPole, lanternString, marketSign, noodleStall, person, plateShop, plateSign, puddle,
  skyline, stairs, swing, tallSign, tank, teaHouse, washing,
} from "./street-4.mjs";
import { HANZI } from "./street-shapes.mjs";
import { put } from "./stack-scenery.mjs";

const FRAMES = 4;
const [RED, WOOD, COOL] = [1, 2, 3];
const WALL_MOVE = 88;

const BOX = [
  "0000000000000000", "0333333333333330", "0222222222222220", "0000000000000000", "0221222222122220", "0222222122222210",
  "0000000000000000", "0222122222212220", "0122222221222220", "0000000000000000", "0111111111111110", "0000000000000000",
];

const NAPPING = [
  ".0..0..........", "030030.00000...", "033333033333300", "030303333333330", "033333323333330", ".0333323333330.", "..0000000000000",
];
const LOW_BOX = [
  "00000000000000", "03333333333330", "02222222222220", "00000000000000", "01221222222120", "02222221222220", "00000000000000",
];

// Built from the steamers' tiles: their bank has none left.
const CARVED_BEAM = [
  "0".repeat(32), `0${"3".repeat(30)}0`, `0${"223".repeat(9)}2210`, `0${"212".repeat(9)}2110`,
  `0${"223".repeat(9)}2210`, `0${"2".repeat(29)}10`, `0${"1".repeat(30)}0`, "0".repeat(32),
];

// Closed for the night. The big lantern in front ends above line 95, so it needs tiles of the upper bank only.
// On PocketCart a taller one hangs there from a carved beam, and lights the shutter red to its foot.
function shutter(pic, x, f, live) {
  canopy(pic, x, 32, "silk", f);
  area(pic, x, 80, 32, 16, RED);
  area(pic, x, 96, 32, 16, live ? RED : WOOD);
  pic.each(x, 72, 32, 47, (px, y) => {
    const i = px - x;
    if (y === 95 || i === 0 || i === 31 || i === 2 || i === 29) return 0;
    if (i === 1 || i === 30) return 1;
    return (y & 3) === 3 ? 0 : 1;
  });
  if (live) {
    pic.stamp(x, 72, CARVED_BEAM);
    pic.stamp(x + 1, 112, NAPPING);
    if (f > 1) pic.stamp(x + 11, 112, ["00000"]);
    pic.stamp(x + 17, 112, LOW_BOX);
    return;
  }
  pic.stamp(x + 1, 107, CAT);
  if (f > 1) pic.stamp(x + 14, 110, ["00.", ".00"]);
  pic.stamp(x + 16, 107, BOX);
  put(pic, "lantern", x + 16, 72, f, { from: 72, to: 94 });
}

function platePile(pic, x, f) {
  pic.rect(x - 12, 80, 24, 31, 0);
  put(pic, "plates", x, 111, f, { from: 80, to: 111 });
  pic.rect(x - 12, 95, 24, 1, 0);
}

function wall(pic, f, live = false) {
  area(pic, 0, 112, 512, 16, WOOD);
  inside(pic, 0, 32);
  inside(pic, 272, 32);
  canopy(pic, 0, 32, "silk", f);
  person(pic, 0, "bob", "folded");
  person(pic, 16, "elder", "jacket", { pal: COOL, up: f >> 1 });
  baoStall(pic, 32, f);
  lanternPole(pic, 112, { kind: "tiles", low: POSTER, f, bare: live });
  alley(pic, 128, f);
  noodleStall(pic, 160, f);
  shutter(pic, 240, f, live);
  canopy(pic, 272, 32, "silk", f);
  person(pic, 272, "cap", "jacket", { pal: COOL, up: f === 1 ? 1 : 0 });
  person(pic, 288, "back", "back", { pal: RED, up: f === 3 ? 1 : 0 });
  plateShop(pic, 304, f);
  platePile(pic, 320, f);
  stairs(pic, 384);
  beam(pic, 0, 512);
}

function catOnRoof(pic, x, y, f) {
  pic.stamp(x, y, ROOF_CAT);
  pic.line(x + 8, y + 5, x + 10, y + 3 - swing(f), 3);
}

function roofs(pic, f, live = false) {
  skyline(pic, [[0, 48, 56], [96, 16, 52], [160, 8, 56], [208, 24, 56], [248, 8, 52]]);
  lanternString(pic, f);
  teaHouse(pic, 112, ["who", "round", "who"]);
  flat(pic, 168, 40, 52, "lcd");
  washing(pic, 168, 42, 38, f);
  tank(pic, 212, 44);
  flat(pic, 208, 24, 59, "");
  tallSign(pic, 232, HANZI.tea, f);
  flat(pic, 256, 32, 48, "ld");
  catOnRoof(pic, 264, 41, f);
  flat(pic, 288, 40, 54, "dlcdl");
  plateSign(pic, 306, 52);
  chimney(pic, 276, f);
  marketSign(pic, 48, f, live);
}

// Eight steps, two a frame would skip: a spark, then a ring that opens and falls apart.
function firework(pic, cx, cy, step) {
  const s = step & 3;
  if (s === 0) {
    pic.rect(cx, cy + 2, 1, 4, 3);
    return;
  }
  const r = [0, 4, 8, 10][s];
  for (let k = 0; k < 14; k++) {
    const a = (k / 14) * Math.PI * 2 + 0.2;
    for (let q = s === 3 ? r : r - 3; q <= r; q++) {
      const [x, y] = [Math.round(cx + Math.cos(a) * q * 1.3), Math.round(cy + Math.sin(a) * q)];
      if (y > 39 && y < 63) pic.set(x, y, s === 3 || q < r ? 2 : 3);
    }
  }
}

const RISING = ["..222..", ".23332.", "2333332", "2333332", ".23332.", "..212.."];

function festivalRoofs(pic, f, live = false) {
  skyline(pic, []);
  pic.rect(0, 40, 512, 24, 0);
  for (let x = 0; x < 328; x += 24) {
    const top = [57, 59, 56, 60][(x / 24) & 3];
    pic.rect(x, top, 23, 64 - top, 1);
    for (const i of [4, 12]) pic.rect(x + i, top + 2, 3, 2, (x / 24 + i) & 1 ? 2 : 3);
  }
  [[114, 50, 0], [150, 53, 2], [196, 50, 1], [266, 51, 3], [316, 51, 0]].forEach(([x, y, step]) => (
    firework(pic, x, y, f + step)));
  for (const [x, start] of [[4, 0], [28, 10], [100, 6], [130, 14], [172, 2], [218, 12], [250, 4], [286, 9]]) {
    const at = (((start - f * 4) % 16) + 16) % 16;
    RISING.forEach((row, j) => pic.stamp(x, 40 + ((at + j) % 16), [row]));
  }
  tallSign(pic, 232, HANZI.tea, f);
  marketSign(pic, 48, f, live);
}

const close = (pic) => {
  for (const y of [71, 119]) pic.rect(0, y, 512, 1, 0);
};

/** `live`: without what PocketCart hangs there itself. */
function street(pic, f, top, live = false) {
  top(pic, f % FRAMES, live);
  wall(pic, f % FRAMES, live);
  eaves(pic);
  close(pic);
}

// The colour areas under the crates of both places (leg_col and leg_row in src/stage.c), by strip and row.
const CRATE_CELLS = { 1: [[5, 6]], 3: [[6, 7], [4]] };

function floor(piece, strip, f) {
  const s = STRIPS[strip];
  const skip = strip ? 0 : 8;
  const whole = floorStrip({ ...s, lead: strip ? 1 : 0 }, f);
  if (strip === 3) puddle(whole, 104, 22, f);
  if (strip === 4) foreground(whole, f);
  for (let y = 0; y < piece.h; y++) for (let x = 0; x < piece.w; x++) piece.set(x, y, whole.get(x, y + skip));
  piece.pal.forEach((row, r) => row.forEach((_, c) => {
    const x = c * 16;
    const lit = s.lit.length && x >= s.lit[0] && x < s.lit[1];
    const near = strip === 4 && (x < 48 || (x >= 96 && x < 128));
    row[c] = lit || near || CRATE_CELLS[strip]?.[r]?.includes(c) ? WOOD : COOL;
  }));
}

export const scene = {
  name: "street",
  title: "MARKET STREET",
  sheets: "street-",
  kb: 44,
  bands: [
    { line: 40, move: 32, bank: "roofs", frames: FRAMES, rate: 11, joint: true, name: "roofs and signs" },
    { line: 72, move: WALL_MOVE, bank: "stalls", frames: FRAMES, rate: 9, joint: true, name: "the wall, upper half" },
    { line: 96, move: WALL_MOVE, bank: "counters", frames: FRAMES, rate: 9, joint: true, name: "the wall, lower half" },
  ],
  separators: { 15: "32220110" },
  // Common tiles this scene does not use; without them the scenes after it would all be numbered anew.
  held: ["00030000", "02111011"],
  pals: [[0x0f, 0x0c, 0x28, 0x30], [0x0f, 0x06, 0x16, 0x27], [0x0f, 0x0c, 0x17, 0x37], [0x0f, 0x0c, 0x1c, 0x31]],
  cycles: [
    { pal: RED, rate: 8, colours: [
      [0x06, 0x16, 0x27], [0x06, 0x16, 0x27], [0x06, 0x16, 0x28], [0x06, 0x16, 0x38], [0x06, 0x16, 0x28],
    ] },
  ],
  steam: { hold: 4, pals: new Array(4).fill([0x0f, 0x0c, 0x32, 0x30]) },
  paint: (pic, f) => street(pic, f, roofs),
  live: {
    paint: (pic, f) => street(pic, f, roofs, true),
    festival: (pic, f) => street(pic, f, festivalRoofs, true),
  },
  floor: { frames: 4, rate: 14, share: 1, near: 0, paint: floor },
  festival: {
    frames: FRAMES,
    hold: 4,
    pals: [[0x0f, 0x04, 0x28, 0x30], [0x0f, 0x06, 0x27, 0x38], [0x0f, 0x04, 0x27, 0x38], [0x0f, 0x04, 0x13, 0x34]],
    paint: (pic, f) => street(pic, f, festivalRoofs),
  },
};

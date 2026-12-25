// Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
// The rooftops' places, painted alike by the scene and by its festival: towers, moon, weather vane, boards.

import { NEON, PAGODA, neonMask } from "./bg-shapes.mjs";
import { LETTERS } from "./roofs-shapes.mjs";
import { put } from "./stack-scenery.mjs";

export const SKY_WIDE = 320;
export const MID_WIDE = 352;
export const NEAR_WIDE = 384;

export const MID_UNITS = [
  [0, "tank"], [2, "tea"], [6, "cooler"], [7, "lantern"], [8, "skewer"], [9, "hut"], [10, "dish"], [11, "dumpling"],
  [15, "aerials"], [16, "tank"], [18, "cooler"], [19, "inn"],
];
// A number is one of NEIGHBOURS. Twelve units, twice over; the second time in other colours, which costs no tiles.
export const NEAR_UNITS = ["shirt", "trousers", "sheet", "smalls", 0, 5, 2, "big", "big", 1, "cat", 6];

// It stands across both "big" units, its foot behind the parapet.
export function bigLanterns(pic, f) {
  for (let x = 128; x < NEAR_WIDE; x += 192) put(pic, "broad", x, 98, f, { from: 97, to: 111 });
}

export function moon(pic, cx, cy) {
  pic.each(cx - 12, 48, 24, 16, (x, y) => {
    const from = (dx, dy) => Math.hypot(x + 0.5 - cx - dx, y + 0.5 - cy - dy);
    const d = from(0, 0);
    if (d < 7.7) {
      const crater = from(-2, -2) < 1.8 || from(1, 4) < 1.4 || from(3, -3) < 1;
      return crater || from(-3, -2.5) > 8.4 ? 2 : 3;
    }
    if (d < 9) return 0;
    return d < 11 && (x + y) & 1 ? 1 : null;
  });
}

const FAR = [
  [0, 60, 16], [18, 57, 14], [36, 61, 18], [58, 58, 12], [76, 60, 16], [98, 57, 14], [116, 60, 18], [178, 58, 14],
  [196, 61, 12], [212, 57, 14], [230, 60, 16], [250, 58, 12], [266, 61, 18], [288, 57, 14], [304, 60, 16],
];
// x, top, width, roof: 0 flat, 1 mast, 2 tank, 3 steps, 4 slope.
const TOWERS = [
  [0, 58, 13, 1], [13, 63, 11, 2], [25, 60, 9, 0], [34, 65, 14, 0], [48, 62, 12, 3], [60, 65, 13, 2], [96, 60, 12, 3],
  [108, 64, 12, 2], [120, 57, 11, 1], [131, 63, 12, 0], [172, 63, 9, 2], [181, 65, 12, 0], [193, 64, 15, 0],
  [208, 55, 12, 1], [220, 62, 12, 2], [232, 58, 12, 3], [244, 64, 12, 0], [256, 60, 12, 2], [268, 65, 18, 0],
  [286, 59, 12, 1], [298, 63, 11, 2], [309, 58, 11, 3],
];

function roofline(pic, x, top, w, roof) {
  if (roof === 1) {
    pic.rect(x + 4, top - 6, 1, 6, 0);
    pic.rect(x + 3, top - 3, 3, 1, 0);
  } else if (roof === 2) {
    pic.rect(x + 3, top - 4, 5, 3, 0);
    pic.rect(x + 4, top - 5, 3, 1, 0);
    pic.rect(x + 3, top - 1, 1, 1, 0);
    pic.rect(x + 7, top - 1, 1, 1, 0);
  } else if (roof === 3) {
    pic.rect(x + 2, top - 2, w - 4, 2, 0);
    pic.rect(x + 4, top - 4, w - 8, 2, 0);
  } else if (roof === 4) for (let i = 0; i < w; i++) pic.rect(x + i, top - (i >> 1), 1, i >> 1, 0);
}

function windows(pic, x, top, w, n, f) {
  const style = n % 3;
  const slot = style === 1;
  for (let y = top + 2; y < 71; y += slot ? 2 : 3) {
    for (let i = x + 1 + (style === 2 ? 1 : 0); i < x + w - 1; i += slot ? 3 : 2) {
      const roll = (i * 31 + y * 17 + n * 11 + ((i * y) >> 2)) % 11;
      if (roll > 5 || (roll === 0 && (f + i) & 2)) continue;
      const bright = y >= 64 ? roll < 4 : roll === 5;
      pic.rect(i, y, slot ? 2 : 1, slot || y === 63 ? 1 : 2, bright ? 3 : 2);
    }
  }
}

// lowest: the festival takes every roof down to this line, for more sky.
export function skyline(pic, f, lowest = 0) {
  for (const [x, top, w] of FAR) {
    const from = Math.max(top - 3, lowest);
    pic.each(x, from, w, 72 - from, (px, py) => ((px + py) & 1 ? 0 : 1));
  }
  TOWERS.forEach(([x, high, w, roof], n) => {
    const top = lowest ? Math.max(high, lowest + (n % 3)) : high;
    pic.rect(x, top, w, 72 - top, 0);
    if (!lowest) {
      roofline(pic, x, top, w, roof);
      if (roof === 1) pic.set(x + 4, top - 7, (f + n) & 2 ? 3 : 2);
    }
    windows(pic, x, top, w, n, f);
  });
}

export function pagoda(pic, x) {
  PAGODA.forEach((row, j) => pic.stamp(x, 48 + j, [row], j >= 16 ? { 2: 3 } : {}));
}

// A rooster in the wind on the ridge of a small roof; x is the middle. `bare` leaves only the roof.
export function weatherVane(pic, x, f, bare = false) {
  for (let y = 64; y < 72; y++) {
    const half = y < 68 ? 3 + (y - 64) * 2 : 8;
    pic.rect(x - half, y, half * 2, 1, 0);
  }
  for (const at of [x - 5, x + 2]) pic.rect(at, 69, 3, 2, 3);
  if (!bare) put(pic, "vane", x, 65, f, { from: 48, to: 64 });
}

const GLYPHS = { ...NEON, ...LETTERS };
export function neonWord(pic, x, y, text, colour, glow) {
  [...text].forEach((ch, i) => neonMask(pic, x + i * 8, y, GLYPHS[ch], colour, glow));
}

// A framed board on struts, with bulbs running round it.
export function board(pic, x, w, f, back = 0) {
  pic.rect(x, 80, w, 15, back);
  for (let i = 0; i < w; i++) {
    const lit = ((i >> 1) + f) % 4 < 2;
    pic.set(x + i, 80, lit ? 3 : 2);
    pic.set(x + i, 93, lit ? 2 : 3);
  }
  for (let i = 3; i < w; i += 8) pic.rect(x + i, 94, 2, 1, 0);
}

export function parapet(pic) {
  pic.rect(0, 112, NEAR_WIDE, 1, 3);
  pic.rect(0, 113, NEAR_WIDE, 1, 2);
  pic.each(0, 114, NEAR_WIDE, 6, (x, y) => {
    const course = (y - 114) >> 1;
    if ((x + (course & 1) * 8) % 16 > 13) return 0;
    return y & 1 ? 1 : (x * 7 + course * 5) % 16 > 11 ? 0 : 2;
  });
}

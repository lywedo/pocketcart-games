// Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
// Dish 2, the celadon pond: jade by day and at dusk, streams, and its four pictures.

import { TAIL_BOX, tailBlocks } from "./cat.mjs";
import { streams } from "./moving.mjs";
import { paintDuckRing, paintDucks, paintHeron, paintPond, paintSmallPond } from "./pond.mjs";

const CLAY = [0x37, 0x17, 0x07];
const RIM = [0x2b, 0x1b, 0x0b];

const ICE = { floor: 0x3c, back: [RIM, [0x30, 0x2c, 0x1c], CLAY, [0x30, 0x1c, 0x0c]], shine: [0x30] };
const DUSK = { floor: 0x3c, back: [RIM, [0x2b, 0x2c, 0x1c], CLAY, [0x30, 0x1c, 0x0c]], shine: [0x3b, 0x3b, 0x2b] };
const LATE = { floor: 0x2c, back: [RIM, [0x3c, 0x1c, 0x0c], CLAY, [0x3c, 0x0c, 0x0f]], shine: [0x30, 0x30, 0x3c] };
const DARK = {
  floor: 0x2b, back: [[0x1b, 0x0b, 0x0f], [0x3b, 0x1b, 0x0c], [0x27, 0x07, 0x0f], [0x3b, 0x0c, 0x0f]], shine: [0x3b],
};

const moving = streams;
const frames = [4, 4];
const hold = 8;

export const celadon = {
  number: 2,
  band: "leaves",
  sprites: "celadon",
  card: paintSmallPond,
  tones: [
    {
      floor: 0x3b, back: [RIM, [0x2b, 0x2c, 0x1c], CLAY, [0x30, 0x1c, 0x0c]], shine: [0x3a, 0x3a, 0x2b],
      looks: { ice: ICE, last: DUSK, dark: DARK },
    },
    { ...DUSK, looks: { ice: ICE, last: LATE, dark: DARK } },
  ],
  pictures: {
    a: { motifs: ["water", "lotus", "lilyPad"], paint: paintDucks, moving, frames, hold, least: 14, seed: 4 },
    b: { motifs: ["water", "reeds", "cloud"], paint: paintHeron, moving, frames, hold, least: 12, seed: 9 },
    c: { motifs: ["mist", "lilyPad", "reeds"], paint: paintPond, moving, frames, hold, least: 14, seed: 13 },
    cat: {
      motifs: ["water", "shell", "reeds"], paint: paintDuckRing, frames: [2, 2], least: 16, seed: 6,
      cat: [0, 1].map((pose) => tailBlocks(pose)), box: TAIL_BOX,
    },
  },
};

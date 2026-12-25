// Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
// Dish 1, the cobalt plate: colours by day and by evening, and its four pictures.

import { paintBoat } from "./boat.mjs";
import { paintLeap, paintRing, paintSmallCarp, paintWide } from "./carp.mjs";
import { catBlocks, PAW_BOX } from "./cat.mjs";

const CLAY = [0x37, 0x17, 0x07];
const RIM = [0x21, 0x12, 0x02];

const ICE = { floor: 0x3c, back: [RIM, [0x30, 0x31, 0x21], CLAY, [0x30, 0x12, 0x0f]], shine: [0x30] };
const DARK = {
  floor: 0x21, back: [[0x11, 0x02, 0x0f], [0x31, 0x11, 0x02], [0x27, 0x07, 0x0f], [0x31, 0x02, 0x0f]], shine: [0x31],
};
const EVENING = { floor: 0x31, back: [RIM, [0x30, 0x21, 0x12], CLAY, [0x30, 0x12, 0x0f]], shine: [0x3c, 0x3c, 0x30] };

// Under the gates and under two of the walls: a tail that ends there would look cut off.
const inTheOpen = (row, col) => !(row === 5 && col % 13 === 0) && !(row === 3 && col > 9) && !(row === 8 && col < 5);

export const cobalt = {
  number: 1,
  band: "waves",
  sprites: "cobalt",
  card: paintSmallCarp,
  tones: [
    {
      floor: 0x30, back: [RIM, [0x31, 0x21, 0x11], CLAY, [0x31, 0x12, 0x0f]], shine: [0x3c, 0x32, 0x3c, 0x31],
      looks: { ice: ICE, last: EVENING, dark: DARK },
    },
    {
      ...EVENING,
      looks: { ice: ICE, last: { ...EVENING, floor: 0x32 }, dark: DARK },
    },
  ],
  pictures: {
    a: { motifs: ["water", "lilyPad", "lotus"], paint: paintLeap, frames: [4, 2], least: 18, seed: 11 },
    b: { motifs: ["mist", "cloud", "reeds"], paint: paintBoat, frames: [4, 2], least: 14, seed: 5 },
    c: { motifs: ["water", "lilyPad", "lotus"], paint: paintWide, frames: [4, 2], least: 20, seed: 7 },
    cat: {
      motifs: ["water", "shell", "lotus"], paint: paintRing, frames: [2, 2], least: 20, seed: 3,
      cat: [0, 1].map((pose) => catBlocks(pose)), box: PAW_BOX, keep: inTheOpen,
    },
  },
};

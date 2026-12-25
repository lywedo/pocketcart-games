// Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
// Dish 3, the three-colour road: cream by day and sand in the evening, kiln vents, and its four pictures.

import { catBlocks, catEyes, PAW_BOX } from "./cat.mjs";
import { vents } from "./moving.mjs";
import { paintCamel, paintCaravan, paintHorse, paintHorseRing, paintSmallRoad } from "./road.mjs";

const CLAY = [0x27, 0x17, 0x07];
const RIM = [0x2a, 0x1a, 0x0a];
const WALL = [0x30, 0x1a, 0x0a];

const ICE = { floor: 0x3c, back: [RIM, [0x30, 0x29, 0x19], CLAY, WALL], shine: [0x30] };
const DARK = {
  floor: 0x29, back: [[0x1a, 0x0a, 0x0f], [0x39, 0x19, 0x0a], [0x27, 0x07, 0x0f], [0x39, 0x0a, 0x0f]], shine: [0x39],
};
const EVENING = { floor: 0x39, back: [RIM, [0x30, 0x29, 0x19], CLAY, WALL], shine: [0x37, 0x37, 0x30] };

const moving = vents;
// A vent that lies across the seam must show the same drawing in both halves, so both have four.
const frames = [4, 4];
const hold = 12;

export const threecolour = {
  number: 3,
  band: "drips",
  sprites: "threecolour",
  card: paintSmallRoad,
  tones: [
    {
      floor: 0x37, back: [RIM, [0x39, 0x29, 0x19], CLAY, WALL], shine: [0x30, 0x39, 0x30],
      looks: { ice: ICE, last: EVENING, dark: DARK },
    },
    { ...EVENING, looks: { ice: ICE, last: { ...EVENING, floor: 0x38 }, dark: DARK } },
  ],
  pictures: {
    a: { motifs: ["grass", "cloud", "bamboo"], paint: paintHorse, moving, frames, hold, least: 12, seed: 8 },
    b: { motifs: ["mist", "cloud", "reeds"], paint: paintCamel, moving, frames, hold, least: 9, seed: 12 },
    c: { motifs: ["grass", "cloud", "bamboo"], paint: paintCaravan, moving, frames, hold, least: 14, seed: 5 },
    cat: {
      motifs: ["grass", "cloud", "bamboo"], paint: paintHorseRing, frames: [2, 2], least: 15, seed: 2,
      cat: [0, 1].map((pose) => catBlocks(pose, catEyes(pose))), box: PAW_BOX,
    },
  },
};

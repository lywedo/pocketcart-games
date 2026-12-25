// Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
// Scene 1, the rooftops: moonlit towers, tanks and billboards, washing lines and neighbours over a wet roof.

import { SIGN_HANZI, lantern, neonMask } from "./bg-shapes.mjs";
import {
  AERIALS, CAT, CUP, DISH, HUT, INN_MOON, NEIGHBOURS, SHEET, SHIRT, SMALLS, TANK, TROUSERS, cooler,
} from "./roofs-shapes.mjs";
import {
  MID_UNITS, MID_WIDE, NEAR_UNITS, NEAR_WIDE, SKY_WIDE, bigLanterns, board, moon, neonWord, pagoda, parapet, skyline,
  weatherVane,
} from "./roofs-places.mjs";
import { paintRoof } from "./roofs-floor.mjs";
import { FEST_FRAMES, FEST_PALS, paintFestival } from "./roofs-festival.mjs";

// Every palette's first colour, so that the night joins up across palette areas and bands.
const NIGHT = 0x0c;
const SWING = [0, 1, 0, -1];

// Dark at the top, night blue lower down, then the glow of the streets behind the towers.
function air(pic) {
  pic.each(0, 48, SKY_WIDE, 24, (x, y) => {
    const fine = (x + 2 * y) % 4 === 0;
    if (y < 50) return fine ? 1 : 0;
    if (y < 53) return (x + y) & 1;
    if (y < 56) return fine ? 0 : 1;
    if (y < 64) return 1;
    if (y < 66) return fine ? 2 : 1;
    return y < 69 && (x + y) & 1 ? 1 : 2;
  });
}

const STARS = [
  [8, 50, 0], [29, 53, 2], [101, 51, 1], [120, 49, 3], [139, 54, 0], [193, 52, 2], [204, 49, 1], [222, 53, 3],
  [237, 50, 0], [249, 55, 1], [303, 51, 2], [131, 50, 2], [212, 56, 0], [18, 56, 1],
];

// One firework in four steps: a flash, a ring, a wider ring, falling sparks.
function burst(pic, cx, cy, step) {
  const s = step & 3;
  if (s === 0) {
    pic.disc(cx + 0.5, cy + 0.5, 2.5, 2.5, 3);
    pic.rect(cx, cy + 3, 1, 5, 2);
    return;
  }
  const [from, to] = [0, [1, 4], [4, 7], [7, 8]][s];
  for (let k = 0; k < 14; k++) {
    const a = ((k + 0.5) / 14) * Math.PI * 2;
    if (s === 3 && k & 1) continue;
    for (let r = from; r <= to; r++) {
      const y = Math.round(cy + Math.sin(a) * r + (s === 3 ? 1 : 0));
      if (y >= 48 && y < 64) pic.set(Math.round(cx + Math.cos(a) * r * 1.6), y, r === to ? 3 : 2);
    }
  }
}

function sky(pic, f, bare) {
  air(pic);
  for (const [x, y, phase] of STARS) pic.set(x, y, (f + phase) % 4 === 0 ? 2 : 3);
  for (const [x, y] of [[112, 52], [241, 53]]) {
    pic.rect(x - 1, y, 3, 1, 3);
    pic.rect(x, y - 1, 1, 3, 3);
  }
  moon(pic, 192, 56);
  burst(pic, 48, 56, f);
  burst(pic, 278, 56, f + 2);
  skyline(pic, f);
  weatherVane(pic, 80, f, bare);
  pagoda(pic, 137);
  pic.palette(4, 6, 7, 7, 2);
  pic.palette(32, 6, 37, 7, 2);
  pic.palette(8, 6, 11, 7, 1);
  pic.palette(0, 8, 63, 9, 3);
}

// Units of 16 px and the palette.
const MID_PALS = {
  tank: [2, 1], tea: [4, 2], cooler: [1, 1], lantern: [1, 1], skewer: [1, 2], hut: [1, 1], dish: [1, 2],
  dumpling: [4, 2], aerials: [1, 1], inn: [3, 2],
};

function mid(pic, f) {
  pic.each(0, 80, MID_WIDE, 15, (x, y) => {
    const roof = 91 - (((x >> 4) * 5) % 3) * 2;
    if (y >= roof) return y === roof && x & 1 ? 1 : 0;
    return y > 86 && (x + y) & 1 ? 0 : 1;
  });
  for (const [u, kind] of MID_UNITS) {
    const x = u * 16;
    const [units, pal] = MID_PALS[kind];
    pic.palette(u * 2, 10, (u + units) * 2 - 1, 11, pal);
    if (units > 2) board(pic, x, units * 16, f);
    if (kind === "tank") pic.stamp(x + 1, 80, TANK);
    else if (kind === "cooler") cooler(pic, x, 80, f);
    else if (kind === "lantern") lantern(pic, x + 1, 80, SWING[f]);
    else if (kind === "hut") pic.stamp(x, 80, HUT);
    else if (kind === "dish") pic.stamp(x, 80, DISH);
    else if (kind === "dumpling") neonWord(pic, x + 1, 82, "DUMPLING", f < 2 ? 2 : 3, 1);
    else if (kind === "tea") {
      neonWord(pic, x + 4, 82, "TEA", 3, 1);
      pic.stamp(x + 34, 84, CUP);
      for (let i = 0; i < 3; i++) pic.rect(x + 37 + i * 3 + ((f + i) & 1), 82, 1, 2, 3);
      neonMask(pic, x + 50, 82, SIGN_HANZI.bun.slice(0, 11), 2, 1);
    } else if (kind === "skewer") {
      pic.rect(x, 80, 16, 15, 0);
      neonMask(pic, x + 1, 82, SIGN_HANZI.skewer, f === 3 ? 2 : 3, 1);
    } else if (kind === "aerials") {
      pic.stamp(x, 80, AERIALS);
      pic.set(x + 3, 80, f & 2 ? 3 : 2);
    } else if (kind === "inn") {
      neonWord(pic, x + 5, 82, "INN", 3, 1);
      pic.stamp(x + 34, 82, INN_MOON);
    }
  }
  pic.rect(0, 95, MID_WIDE, 1, 0);
}

const NEAR_PALS = [2, 1, 2, 1, 1, 2, 2, 1, 1, 1, 1, 2, 1, 2, 1, 2, 2, 1, 1, 1, 1, 2, 1, 1];

function near(pic, f) {
  pic.each(0, 97, NEAR_WIDE, 15, (x, y) => (y < 102 ? (y > 98 ? (x + y) & 1 : 0) : 1));
  for (let i = 0; i < NEAR_WIDE >> 4; i++) {
    const x = i * 16;
    const u = i % 12;
    const kind = NEAR_UNITS[u];
    pic.palette(i * 2, 12, i * 2 + 1, 13, NEAR_PALS[i]);
    if (typeof kind === "number") {
      const y = 98 + ((u + (f >> 1)) & 1);
      NEIGHBOURS[kind].forEach((row, j) => (y + j < 112 ? pic.stamp(x, y + j, [row]) : null));
    } else if (kind === "cat") pic.stamp(x, 101, CAT[f === 2 ? 1 : 0]);
    else if (kind !== "big") washing(pic, x, u, f);
  }
  bigLanterns(pic, f);
  pic.palette(0, 14, 63, 15, 3);
  parapet(pic);
}

const sag = (i) => 98 + Math.round(2.4 * Math.sin((i / 64) * Math.PI));
function washing(pic, x, part, f) {
  for (let i = 0; i < 16; i++) pic.set(x + i, sag(part * 16 + i), 3);
  if (part === 0) pic.rect(x, 97, 2, 15, 0);
  if (part === 3) pic.rect(x + 14, 97, 2, 15, 0);
  const at = x + [3, 3, 1, 1][part];
  const top = sag(part * 16 + 8) + 1;
  const sway = SWING[(f + part) & 3];
  [SHIRT, TROUSERS, SHEET, SMALLS][part].forEach((row, j) => (
    pic.stamp(at + Math.round((sway * j) / 9), top + j, [row])));
}

function rooftops(pic, f, bare = false) {
  sky(pic, f, bare);
  mid(pic, f);
  near(pic, f);
}

export const scene = {
  name: "roofs",
  title: "THE ROOFTOPS",
  sheets: "",
  bands: [
    { line: 40, move: 14, bank: "sky", frames: 4, rate: 12, name: "moon and towers" },
    { line: 72, move: 52, bank: "market", frames: 4, rate: 9, name: "tanks and billboards" },
    { line: 96, move: 84, name: "washing, neighbours and parapet" },
  ],
  separators: { 5: "00010101", 9: "00200111", 15: "02111021" },
  pals: [
    [0x0f, NIGHT, 0x28, 0x30],
    [0x0f, NIGHT, 0x16, 0x27],
    [0x0f, NIGHT, 0x25, 0x2c],
    [0x0f, NIGHT, 0x03, 0x27],
  ],
  cycles: [
    { pal: 1, rate: 8, colours: [
      [NIGHT, 0x16, 0x27], [NIGHT, 0x16, 0x27], [NIGHT, 0x16, 0x28],
      [NIGHT, 0x16, 0x28], [NIGHT, 0x16, 0x38], [NIGHT, 0x16, 0x28],
    ] },
    { pal: 2, rate: 5, colours: [
      [NIGHT, 0x25, 0x2c], [NIGHT, 0x25, 0x2c], [NIGHT, 0x25, 0x2c],
      [NIGHT, 0x25, 0x3c], [NIGHT, 0x25, 0x2c], [NIGHT, 0x25, 0x2c],
      [NIGHT, 0x15, 0x2c], [NIGHT, 0x25, 0x2c], [NIGHT, 0x15, 0x2c], [NIGHT, 0x25, 0x2c], [NIGHT, 0x25, 0x1c],
    ] },
  ],
  paint: (pic, f) => rooftops(pic, f & 3),
  live: {
    paint: (pic, f) => rooftops(pic, f & 3, true),
    festival: (pic, f) => paintFestival(pic, f, true),
  },
  floor: { frames: 4, rate: 14, near: 3, share: 1, paint: paintRoof },
  steam: { pals: [...[0, 1, 2].map(() => [0x0f, NIGHT, 0x32, 0x30]), [0x0f, NIGHT, 0x03, 0x32]], hold: 4 },
  festival: { frames: FEST_FRAMES, hold: 6, pals: FEST_PALS, paint: paintFestival },
};

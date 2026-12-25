// Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
// The lantern festival over the rooftops: the same places as in scene-roofs.mjs, lit up.

import { art } from "./bg-lib.mjs";
import { SIGN_HANZI, neonMask } from "./bg-shapes.mjs";
import { AERIALS, CAT, CUP, DISH, HUT, INN_MOON, NEIGHBOURS, TANK, cooler } from "./roofs-shapes.mjs";
import {
  MID_UNITS, MID_WIDE, NEAR_UNITS, NEAR_WIDE, SKY_WIDE, bigLanterns, board, moon, neonWord, pagoda, parapet, skyline,
  weatherVane,
} from "./roofs-places.mjs";

export const FEST_FRAMES = 4;
export const FEST_PALS = [
  [0x0f, 0x04, 0x28, 0x30],
  [0x0f, 0x04, 0x16, 0x38],
  [0x0f, 0x04, 0x25, 0x3c],
  [0x0f, 0x04, 0x06, 0x28],
];

const SKY_TOP = 48;
const SKY_END = 72;
const SWING = [0, 1, 0, -1];

const SMALL = art(`
  .22.
  2332
  2332
  .22.`);
const MIDDLE = art(`
  .222222.
  22333322
  23333332
  23333332
  22333322
  .222222.
  ..1221..
  ...22...`);
const LARGE = art(`
  ....333333....
  ..2222222222..
  .223223322322.
  22322333322322
  22323333332322
  22323333332322
  22323333332322
  22322333322322
  .223223322322.
  ..2222222222..
  ....333333....
  .....2.22.2...
  .....2.22.2...`);

// A lantern climbs by its spacing over the loop, so the last frame runs into the first.
function rise(pic, x, picture, spacing, start, f) {
  const y0 = SKY_TOP - spacing + ((((start - (f * spacing) / FEST_FRAMES) % spacing) + spacing) % spacing);
  for (let y = y0; y < SKY_END; y += spacing) {
    picture.forEach((row, j) => {
      const at = y + j;
      if (at >= SKY_TOP && at < SKY_END) pic.stamp(x, at, [row], at >= 64 ? { 2: 3 } : {});
    });
  }
}

const RAYS = 16;
function firework(pic, cx, cy, step) {
  const s = step & 3;
  if (s === 0) {
    pic.disc(cx + 0.5, cy + 0.5, 5, 4, 2);
    pic.disc(cx + 0.5, cy + 0.5, 3, 2.4, 3);
    return;
  }
  const [from, to] = [0, [2, 10], [6, 15], [11, 15]][s];
  for (let k = 0; k < RAYS; k++) {
    const a = ((k + 0.5) / RAYS) * Math.PI * 2;
    const long = k & 1 ? to : to - 3;
    if (s === 3 && k & 1) continue;
    for (let r = from; r <= long; r += s) {
      const y = Math.round(cy + Math.sin(a) * r * 0.7 + (s === 3 ? 2 : 0));
      if (y >= SKY_TOP && y < 64) pic.set(Math.round(cx + Math.cos(a) * r), y, r > long - 3 && s < 3 ? 3 : 2);
    }
  }
}

function sky(pic, f, bare) {
  pic.each(0, SKY_TOP, SKY_WIDE, 24, (x, y) => {
    if (y < 52) return (x + y) & 1;
    if (y < 64) return 1;
    return y < 67 && (x + y) & 1 ? 1 : 2;
  });
  moon(pic, 192, 56);
  for (const [x, start] of [[4, 3], [100, 5], [131, 1], [213, 4], [246, 6]]) rise(pic, x, SMALL, 8, start, f);
  for (const [x, start] of [[18, 4], [112, 12], [224, 9], [306, 2]]) rise(pic, x, MIDDLE, 16, start, f);
  firework(pic, 48, 57, f);
  firework(pic, 278, 57, f + 2);
  skyline(pic, f, 62);
  weatherVane(pic, 80, f, bare);
  pagoda(pic, 137);
  for (const [x, start] of [[210, 22], [34, 8]]) rise(pic, x, LARGE, 24, start, f);
}

function bigLantern(pic, x, y, lean) {
  pic.rect(x + 5, y, 6, 1, 3);
  ["..22222222..", ".2233333322.", "223333333322", "233333333332", "233333333332", "223333333322", ".2233333322.",
    "..22222222.."].forEach((row, j) => pic.stamp(x + 2 + Math.round((lean * j) / 8), y + 1 + j, [row]));
  pic.rect(x + 5 + lean, y + 9, 6, 1, 3);
  for (const i of [5, 7, 8, 10]) pic.rect(x + i + lean, y + 10, 1, i === 5 || i === 10 ? 2 : 4, 2);
}

// Little lights strung along something, one step on in every frame.
function bulbs(pic, x, y, count, gap, f) {
  for (let i = 0; i < count; i++) pic.rect(x + i * gap, y + ((i + f) & 1), 2, 2, 3);
}

function mid(pic, f) {
  const halo = f & 1 ? 2 : 0;
  pic.each(0, 80, MID_WIDE, 15, (x, y) => (y > 90 || (y > 86 && (x + y) & 1) ? 0 : 1));
  for (const [u, kind] of MID_UNITS) {
    const x = u * 16;
    if (kind === "tank") {
      pic.stamp(x + 1, 80, TANK);
      bulbs(pic, x + 3, 86, 6, 5, f);
    } else if (kind === "cooler") cooler(pic, x, 80, f);
    else if (kind === "lantern") {
      pic.each(x, 80, 16, 14, (px, py, i, j) => (Math.hypot(i - 7.5, j - 6) < 9 && (i + j) & 1 ? 2 : null));
      bigLantern(pic, x, 80, SWING[f]);
    } else if (kind === "skewer") {
      pic.rect(x, 80, 16, 15, 0);
      neonMask(pic, x + 1, 82, SIGN_HANZI.skewer, 3, halo || 1);
    } else if (kind === "hut") {
      pic.stamp(x, 80, HUT);
      bulbs(pic, x + 1, 81, 4, 4, f);
    } else if (kind === "dish") pic.stamp(x, 80, DISH);
    else if (kind === "aerials") pic.stamp(x, 80, AERIALS);
    else board(pic, x, kind === "inn" ? 48 : 64, f, 1);
    if (kind === "tea") {
      neonWord(pic, x + 4, 82, "TEA", 3, halo);
      pic.stamp(x + 34, 84, CUP);
      for (let i = 0; i < 3; i++) pic.rect(x + 37 + i * 3 + ((f + i) & 1), 82, 1, 2, 3);
      neonMask(pic, x + 50, 82, SIGN_HANZI.bun.slice(0, 11), 3, halo);
    } else if (kind === "dumpling") neonWord(pic, x + 1, 82, "DUMPLING", 3, halo);
    else if (kind === "inn") {
      neonWord(pic, x + 5, 82, "INN", 3, halo);
      pic.stamp(x + 34, 82, INN_MOON);
    }
  }
  pic.rect(0, 95, MID_WIDE, 1, 0);
}

function near(pic, f) {
  pic.rect(0, 97, NEAR_WIDE, 15, 1);
  for (let i = 0; i < NEAR_WIDE >> 4; i++) {
    const x = i * 16;
    const u = i % 12;
    const kind = NEAR_UNITS[u];
    if (typeof kind === "number") {
      const up = (u + f) & 1;
      const top = up ? 98 : 100;
      for (const at of [x, x + 14]) {
        pic.rect(at, up ? 97 : 103, 2, up ? 15 : 9, 0);
        pic.rect(at, up ? 97 : 103, 2, up ? 4 : 3, 2);
      }
      NEIGHBOURS[kind].forEach((row, j) => (top + j < 112 ? pic.stamp(x, top + j, [row]) : null));
    } else if (kind === "cat") {
      pic.stamp(x, 101, CAT[0]);
      bulbs(pic, x + 1, 97, 4, 4, f);
    } else if (kind !== "big") bigLantern(pic, x, 97 + (((u + f) >> 1) & 1), SWING[(f + u) & 3]);
  }
  bigLanterns(pic, f);
  parapet(pic);
  for (let x = 0; x < NEAR_WIDE; x += 8) pic.rect(x + 2, 114, 3, 3, ((x >> 3) + f) & 1 ? 3 : 2);
}

export function paintFestival(pic, f, bare = false) {
  sky(pic, f, bare);
  mid(pic, f);
  near(pic, f);
}

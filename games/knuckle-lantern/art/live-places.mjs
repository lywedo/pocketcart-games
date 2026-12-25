// Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
// Where the live solids' tiles go. The background generator leaves these boxes free, and art/stacks.mjs names them.

import { readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

export const CAROUSEL_HIGH = 36;

export const NIGHT_RED = [0x06, 0x16, 0x27];
export const GOLD = [0x17, 0x27, 0x38];
export const DIM = [0x07, 0x17, 0x28];
export const HAND = [0x16, 0x27, 0x37];
export const PAPER = [0x06, 0x16, 0x26];

/** The title's still picture: rows 8 to 16 in two pages of 128 tiles, with the great lantern across both. */
export const TITLE_BOX = {
  sheet: "title-live",
  rows: [8, 17],
  joint: 12,
  // The lantern turns about a point of row 7 and stands 110 lines below it.
  stand: { x: 136, y: 170 },
  parts: [
    { name: "great-top", page: 0, first: 80, col: 11, row: 8, box: [12, 4] },
    { name: "great-seam", page: 1, first: 116, col: 11, row: 11, box: [12, 1] },
    { name: "great-low", page: 1, first: 68, col: 11, row: 12, box: [12, 4] },
  ],
};

const boxChannel = (sheet, stand, { page, first, col, row, box }) => ({
  sheet: `bg-${sheet}`, page: page * 2, first, box, stand: [stand.x - col * 8, stand.y - row * 8], part: true,
});

const HOOK = { x: 256, y: 80 + CAROUSEL_HIGH };
// A joint changes the bank within the line above it, so what crosses one also needs its last row in the lower bank.
export const STAGE_BOXES = {
  street: [
    { name: "market-bun", bank: "roofs", first: 124, col: 6, row: 6, box: [2, 2], stand: { x: 56, y: 63 } },
    { name: "poster-lamp", bank: "stalls", first: 116, col: 14, row: 10, box: [2, 2], stand: { x: 120, y: 80 } },
    { name: "carousel-top", bank: "stalls", first: 120, col: 30, row: 10, box: [4, 2], stand: HOOK, part: true },
    { name: "carousel-seam", bank: "counters", first: 124, col: 30, row: 11, box: [4, 1], stand: HOOK, seam: true, part: true },
    { name: "carousel-low", bank: "counters", first: 104, col: 30, row: 12, box: [4, 3], stand: HOOK, part: true },
  ],
  roofs: [
    { name: "rooster", bank: "sky", first: 116, col: 8, row: 6, box: [4, 3], stand: { x: 80, y: 72 } },
  ],
  bridge: [
    // Its beard hangs behind the rail; higher up it would stand in the joint.
    { name: "dragon", bank: "fair", first: 108, col: 27, row: 8, box: [5, 4], stand: { x: 236, y: 96 }, take: true, part: true },
    { name: "umbrella", bank: "canal", first: 120, col: 29, row: 13, box: [4, 2], stand: { x: 248, y: 115 }, take: true },
  ],
  gate: [
    { name: "wok", bank: "sky", first: 116, col: 34, row: 8, box: [4, 3], stand: { x: 288, y: 87 }, take: true },
    { name: "lion", bank: "front", first: 104, col: 26, row: 12, box: [4, 3], also: [[44, 12]], stand: { x: 224, y: 117 }, take: true },
    { name: "stolen", bank: "front", first: 116, col: 35, row: 12, box: [4, 3], stand: { x: 296, y: 97 }, take: true },
  ],
};

const CHR = join(dirname(fileURLToPath(import.meta.url)), "..", "assets", "chr");
const PREFIX = { roofs: "" };
const PNG_HEIGHT = 20;
const BANK_LINES = 32;

/** The pages of a band's sheet and of its festival's, in banks from the first of the two. */
function pagesOf(scene, bank) {
  const prefix = PREFIX[scene] ?? `${scene}-`;
  const wanted = [`bg-${prefix}${bank}.png`, `bg-${prefix}fest-${bank}.png`];
  const files = readdirSync(CHR).filter((file) => file.endsWith(".png")).sort();
  const from = files.findIndex((file) => wanted.includes(file));
  if (from < 0) throw new Error(`${scene} has no sheet for ${bank}: run art/make-bg.mjs first`);
  const pages = [];
  let at = 0;
  for (const file of files.slice(from)) {
    const banks = readFileSync(join(CHR, file)).readUInt32BE(PNG_HEIGHT) / BANK_LINES;
    if (wanted.includes(file)) for (let page = 0; page < banks; page += 2) pages.push(at + page);
    at += banks;
  }
  return { sheet: files[from].slice(0, -4), pages };
}

export const stageChannels = () => Object.fromEntries(Object.entries(STAGE_BOXES).flatMap(([scene, boxes]) => boxes.map((b) => [b.name, {
  ...pagesOf(scene, b.bank), first: b.first, box: b.box,
  stand: [b.stand.x - b.col * 8, b.stand.y - b.row * 8], ...(b.part ? { part: true } : {}),
}])));

export const ARM_TILES = 13;
export const THROWN_TILES = 8;
// Behind the rival's 12 tiles and the 4 of the GO arrow, over the flat heads of the first stage's post.
const POST_PLACE = { first: 16, tiles: 16 };
export const armChannels = () => ({
  "arm-a": { sheet: "spr-fight", page: 0, slot: 2, first: 0, tiles: 7, replaces: true },
  "arm-b": { sheet: "spr-fight", page: 0, slot: 2, first: 7, tiles: 6, replaces: true },
  "thrown": { sheet: "spr-fight", page: 0, slot: 2, first: ARM_TILES, tiles: THROWN_TILES, replaces: true },
  "post": { sheet: "spr-walk", page: 0, slot: 5, ...POST_PLACE, replaces: true },
});

export const titleChannels = () => ({
  ...Object.fromEntries(TITLE_BOX.parts.map((p) => [p.name, boxChannel(TITLE_BOX.sheet, TITLE_BOX.stand, p)])),
  "emblem-near": { sheet: "spr-title", page: 0, slot: 2, first: 0, tiles: 40, replaces: true },
  "emblem-far": { sheet: "spr-title", page: 0, slot: 2, first: 40, tiles: 20, replaces: true },
  "ring": { sheet: "spr-title", page: 0, slot: 2, first: 60, tiles: 4, replaces: true },
  "tassel": { sheet: "spr-title", page: 1, slot: 3, first: 0, tiles: 16, replaces: true },
  "strike": { sheet: "spr-title", page: 1, slot: 3, first: 16, tiles: 20, replaces: true },
  "rising-a": { sheet: "spr-title", page: 1, slot: 3, first: 36, tiles: 9, replaces: true },
  "rising-b": { sheet: "spr-title", page: 1, slot: 3, first: 45, tiles: 9, replaces: true },
  "rising-c": { sheet: "spr-title", page: 1, slot: 3, first: 54, tiles: 9, replaces: true },
  "cap": { sheet: "spr-title", page: 2, slot: 4, first: 0, tiles: 13, replaces: true },
});

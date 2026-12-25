// Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
// Turns a scene module into screens and tile banks. art/README.md describes what a scene module exports.

import { cut } from "./lib.mjs";
import { BANK_BASE, COLS, FrameBank, Pic, art, layout, uniform } from "./bg-lib.mjs";
import { BLANK } from "./bg-common.mjs";
import { addBoxes } from "./bg-live.mjs";
import { STEAM_FRAMES, STEAM_PALS, steamBank } from "./bg-steam.mjs";

export const TRAVEL = 256;
export const CAMERA = 24;
export const WORLD_X = 32;
export const BANNER_ROW = 6;
export const BANNER_COL = 12;
export const FLOOR_LINE = 120;
export const FLOOR_BOX = { col0: 0, col1: 31, row0: 16, row1: 27 };
export const HUD_ROWS = 5;
const SHAKE = 4;

// The floor is the same machine in every scene. After TRAVEL pixels a strip has moved by its own weight in pixels,
// so a pattern whose period divides the weight is back where it began.
export const STRIPS = [
  { line: 120, top: 128, end: 144, weight: 96 },
  { line: 144, top: 144, end: 160, weight: 112 },
  { line: 160, top: 160, end: 176, weight: 128 },
  { line: 176, top: 176, end: 208, weight: 160 },
  { line: 208, top: 208, end: 240, weight: 192 },
];

export const shiftOf = (move, x) => Math.floor((x * move) / 256);

// Columns of picture a band can bring on screen: rest, one travel, the camera's reach and a shake.
export const columnsOf = (move) => (
  Math.min(COLS, ((WORLD_X + shiftOf(move, TRAVEL + CAMERA) + SHAKE + 255) >> 3) + 1));

export const CRATE = art(`
  0000000000000000
  0003333333333330
  0033333333333320
  0330222222033220
  0333022220333220
  0323302203323220
  0320333333023220
  0000000000000000
  0000000000000000
  0320333333023220
  0323302203323220
  0333022220333220
  0330222222033220
  0333333333333200
  0111111111111000
  0000000000000000`);

export function bandsOf(scene) {
  const { floor } = scene;
  return [
    { line: 0, move: 0, bank: null, frames: 1, rate: 1, name: "HUD" },
    ...scene.bands.map((b) => ({ bank: null, frames: 1, rate: 1, ...b })),
    ...STRIPS.map((s, i) => ({
      line: s.line, move: s.weight, name: `floor strip ${i + 1}`, strip: true,
      ...(i ? { bank: null, frames: 1, rate: 1 }
        : { bank: "floor", frames: floor.frames ?? 1, rate: floor.rate ?? 16, near: floor.near ?? 0 }),
    })),
  ];
}

function paintFloor(pic, scene, f) {
  const share = scene.floor.share ?? 1;
  STRIPS.forEach((s, i) => {
    const wide = s.weight / share;
    const piece = new Pic(wide, s.end - s.top);
    piece.pal = Array.from({ length: Math.ceil(piece.h / 16) }, () => new Uint8Array(Math.ceil(wide / 16)).fill(3));
    scene.floor.paint(piece, i, f);
    if (i) piece.rect(0, 0, wide, 1, 0);
    if (i < STRIPS.length - 1) piece.rect(0, piece.h - 1, wide, 1, 0);
    for (let y = 0; y < piece.h; y++) for (let x = 0; x < pic.w; x++) pic.set(x, s.top + y, piece.get(x % wide, y));
    for (let r = 0; r < piece.pal.length; r++) {
      for (let c = 0; c < pic.w >> 4; c++) pic.pal[(s.top >> 4) + r][c] = piece.pal[r][c % (wide / 16)] ?? 3;
    }
  });
}

function paint(scene, f) {
  const pic = new Pic();
  scene.paint(pic, f);
  for (const [row, lines] of Object.entries(scene.separators)) uniform(pic, Number(row), lines);
  paintFloor(pic, scene, f);
  return pic;
}

const CRATE_PARTS = [["TL", 0, 0], ["TR", 8, 0], ["BL", 0, 8], ["BR", 8, 8]];

export function buildScene(scene, common) {
  const bands = bandsOf(scene);
  const banks = {};
  for (const b of bands) if (b.bank) banks[b.bank] = new FrameBank(b.bank, b.frames, b.near);
  const crateIds = {};
  const crate = {};
  const crateRows = (scene.crate ?? CRATE).map((r) => [...r].map(Number));
  for (const [k, x, y] of CRATE_PARTS) {
    const seq = new Array(banks.floor.frames).fill(cut(crateRows, x, y));
    crate[`crate ${k}`] = seq;
    crateIds[`GFX_T_CRATE_${k}`] = banks.floor.add(seq);
  }

  for (const lines of scene.held ?? []) {
    common.bank.add(Uint8Array.from({ length: 64 }, (_, i) => Number(lines[i >> 3])), `${scene.name}, held`);
  }
  const { festival } = scene;
  const pics = Array.from({ length: Math.max(...bands.map((b) => b.frames)) }, (_, f) => paint(scene, f));
  const litPics = Array.from({ length: festival.frames }, (_, f) => {
    const pic = new Pic();
    festival.paint(pic, f);
    return pic;
  });
  const screen = layout({
    name: scene.name, pics, litPics, banks, commonBank: common.bank,
    bands: bands.map((b, i) => ({ ...b, bank: b.bank ?? bands.slice(0, i).findLast((o) => o.bank)?.bank })),
    common: (row) => row < HUD_ROWS || row in scene.separators,
    colsAt: (b) => (b.strip || !b.move ? COLS : columnsOf(b.move)),
  });
  screen.bands = bands;

  const lit = {};
  for (const [name, bank] of Object.entries(banks)) {
    if (name === "floor") continue;
    lit[name] = new FrameBank(name, festival.frames);
    lit[name].tiles = bank.tiles.map((have, i) => bank.lit[i] ?? litPics.map((_, f) => have[f % bank.frames]));
    lit[name].wanted = bank.used;
  }
  const live = addBoxes({ scene, screen, pics, litPics, banks, lit });
  const steam = steamBank(screen, live?.cells);
  return {
    scene, screen, pics, banks, lit, steam, crate, crateIds, live,
    steamPals: scene.steam?.pals ?? STEAM_PALS, steamFrames: STEAM_FRAMES, blank: BLANK,
  };
}

// The bank that shows in each band above the floor, with the bands that have none of their own following on.
export function bankNames(scene) {
  let last = null;
  return scene.bands.map((b) => (last = b.bank ?? last));
}

// A 4 x 4 patch of the floor's commonest tiles, for a hole whose exact tile is not known.
export function floorPattern({ screen, banks }) {
  const usual = (row) => {
    const count = new Map();
    for (let c = 0; c < COLS; c++) {
      const id = screen.nt[row * COLS + c];
      count.set(id, (count.get(id) ?? 0) + 1);
    }
    return [...count].sort((a, b) => b[1] - a[1] || a[0] - b[0])[0][0];
  };
  const ids = [18, 19, 20, 21].flatMap((row) => new Array(4).fill(usual(row)));
  if (ids.some((id) => id < BANK_BASE || !banks.floor.tiles[id - BANK_BASE])) throw new Error("floor pattern off bank");
  return ids;
}

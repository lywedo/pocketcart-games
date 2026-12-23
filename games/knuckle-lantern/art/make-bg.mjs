#!/usr/bin/env node
// Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
// Draws every background of the game and writes assets/chr/bg-*.png, src/gfx_bg.s and src/gfx_bg.h.
// Options: --preview <folder>, --draft (writes no outputs), --floor 07,17,27/0c,04,27 (floor palettes to compare),
// --rules '{"seamBelow":2}' checks against stricter split rules (see RULES in bg-check.mjs).

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { writeIndexed } from "../tools/pngio.mjs";
import { cut, packScreen } from "./lib.mjs";
import { BANK_BASE, BANK_TILES, COLS, FrameBank, layout } from "./bg-lib.mjs";
import { BLANK, addBig, commonBank } from "./bg-common.mjs";
import {
  BANNER_ROW, CRATE, DECK_LINE, FLOOR_BOX, STAGE_BANDS, STAGE_COLS, STAGE_CYCLES, STAGE_FRAMES, STAGE_PALS,
  FLOOR_PATCH, paintStage, stageCommon,
} from "./bg-stage.mjs";
import {
  PROMPT, TITLE_BANDS, TITLE_CYCLES, TITLE_FRAMES, TITLE_PALS, paintTitle, titleCommon, titleText,
} from "./bg-title.mjs";
import { RUSH_FRAMES, rushBank } from "./bg-rush.mjs";
import { STEAM_FRAMES, STEAM_PALS, steamBank } from "./bg-steam.mjs";
import { FEST_FRAMES, FEST_PALS, festivalBank } from "./bg-festival.mjs";
import { SKILL_BIG } from "./bg-letters.mjs";
import { RULES, checkBackdrop, checkBanks, checkFestival, checkScreen, checkStage, flatRows } from "./bg-check.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const previewAt = args.includes("--preview") ? resolve(args[args.indexOf("--preview") + 1]) : null;
const draft = args.includes("--draft");
const rules = { ...RULES, ...(args.includes("--rules") ? JSON.parse(args[args.indexOf("--rules") + 1]) : {}) };
const floorTries = args.includes("--floor")
  ? args[args.indexOf("--floor") + 1].split("/").map((set) => set.split(",").map((v) => parseInt(v, 16)))
  : [];
const SPR_DEFAULT = [0x0f, 0x0f, 0x37, 0x16, 0x0f, 0x0f, 0x36, 0x1a, 0x0f, 0x0f, 0x37, 0x14, 0x0f, 0x16, 0x28, 0x30];

const common = commonBank();
const banks = { rush: rushBank() };
for (const b of [...STAGE_BANDS, ...TITLE_BANDS]) if (b.bank) banks[b.bank] = new FrameBank(b.bank, b.frames, b.near);

const crateIds = {};
const crateTiles = {};
const crateRows = CRATE.map((r) => [...r].map(Number));
[["TL", 0, 0], ["TR", 8, 0], ["BL", 0, 8], ["BR", 8, 8]].forEach(([k, x, y]) => {
  const seq = new Array(banks.deck.frames).fill(cut(crateRows, x, y));
  crateTiles[`crate ${k}`] = seq;
  crateIds[`GFX_T_CRATE_${k}`] = banks.deck.add(seq);
});
const spread = (bands) => bands.map((b, i) => (
  { ...b, bank: b.bank ?? bands.slice(0, i).findLast((o) => o.bank)?.bank }));
const stage = layout({
  name: "stage", pics: Array.from({ length: STAGE_FRAMES }, (_, f) => paintStage(f)), bands: spread(STAGE_BANDS),
  common: stageCommon, banks, commonBank: common.bank, cols: STAGE_COLS,
});
stage.bands = STAGE_BANDS;
// Cleared here and not in the painting: without these stars there, every later common tile would change its number.
for (let i = COLS; i < RULES.hudRows * COLS; i++) {
  stage.nt[i] = BLANK;
  stage.bytes[(i >> 5) & 1][(i >> 6) * 32 + (i & 31)] = BLANK;
}
const title = layout({
  name: "title", pics: Array.from({ length: TITLE_FRAMES }, (_, f) => paintTitle(f)), bands: spread(TITLE_BANDS),
  common: titleCommon, banks, commonBank: common.bank, texts: titleText(), blank: BLANK,
});
title.bands = TITLE_BANDS;

banks.steam = steamBank(stage);
const festSky = festivalBank("fest-sky", stage, banks.sky, [6, 7, 8]);
const festMarket = festivalBank("fest-market", stage, banks.market, [10, 11, 12, 13, 14]);
const covered = [...festSky.torn, ...festMarket.torn].filter((t) => t.hidden);
addBig(common, SKILL_BIG);

const deckTile = (id) => banks.deck.tiles[id - BANK_BASE];
function plank(row, tone) {
  const ids = stage.nt.slice(row * COLS, row * COLS + 32);
  return ids.find((id) => flatRows(deckTile(id)[0]) && Math.max(...deckTile(id)[0]) === tone);
}
const floorPat = Array.from({ length: 16 }, (_, i) => {
  const [row, col] = [i >> 2, i & 3];
  return plank(FLOOR_PATCH[row >> 1][row & 1], ((row >> 1) ^ (col >> 1)) + 1);
});
const patTiles = floorPat.map(deckTile);

const problems = [
  ...checkBanks(banks),
  ...checkScreen(stage, { common: common.bank, banks, rules }),
  ...checkStage(stage, {
    common: common.bank, cycles: STAGE_CYCLES, bannerRow: BANNER_ROW, crate: crateTiles, floorPat: patTiles, rules,
  }),
  ...checkScreen(title, { common: common.bank, banks, rules, wrap: true }),
  ...checkBackdrop(banks.rush, RUSH_FRAMES),
  ...checkBackdrop(banks.steam, STEAM_FRAMES),
  ...checkFestival(stage, {
    common: common.bank, banks, sky: festSky, market: festMarket, frames: FEST_FRAMES, rules,
  }),
];
Object.assign(banks, { "fest-sky": festSky, "fest-market": festMarket });
const cells = covered.map((t) => `${t.col},${t.row}`).join(" ");
if (cells) console.log(`festival cells that show another cell's picture, all behind the banner: ${cells}`);

console.log(`common bank: ${common.bank.used} of ${BANK_TILES} tiles`);
for (const { name, used, frames } of Object.values(banks)) {
  console.log(`${name} bank: ${used} of ${BANK_TILES} tiles, ${frames} frames`);
}
const packed = Object.fromEntries([stage, title].flatMap((s) => (
  s.bytes.map((raw, i) => [`${s.name}_${"ab"[i]}`, packScreen(raw)]))));
const packedSize = Object.values(packed).reduce((n, p) => n + p.length, 0);
console.log(`packed screens: ${packedSize} bytes`);
if (packedSize > 8192) problems.push(`packed screens take ${packedSize} bytes, more than a far bank`);

if (problems.length) {
  for (const p of problems.slice(0, 40)) console.error(`BROKEN: ${p}`);
  if (!draft) process.exit(1);
}

if (previewAt) {
  const { writeAll } = await import("./bg-previews.mjs");
  writeAll(previewAt, {
    stage, title, common, banks, crateIds, bannerRow: BANNER_ROW, prompt: PROMPT, floorTries,
    steamPals: STEAM_PALS, festPals: FEST_PALS,
    stageLook: { pals: STAGE_PALS, cycles: STAGE_CYCLES }, titleLook: { pals: TITLE_PALS, cycles: TITLE_CYCLES },
  });
}
if (draft) process.exit(0);

const GREYS = [[0, 0, 0], [85, 85, 85], [170, 170, 170], [255, 255, 255]];
mkdirSync(join(ROOT, "assets", "chr"), { recursive: true });
function writeSheet(name, frames) {
  const rows = Array.from({ length: frames.length * 64 }, () => new Uint8Array(128));
  frames.forEach((tiles, f) => tiles.slice(0, BANK_TILES).forEach((t, i) => {
    if (!t) return;
    const [x0, y0] = [(i % 16) * 8, f * 64 + (i >> 4) * 8];
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) rows[y0 + y][x0 + x] = t[y * 8 + x];
  }));
  writeIndexed(join(ROOT, "assets", "chr", `bg-${name}.png`), rows, GREYS);
}
writeSheet("common", [common.bank.slots.slice(0, BANK_TILES)]);
for (const { name, tiles, frames } of Object.values(banks)) {
  writeSheet(name, Array.from({ length: frames }, (_, f) => tiles.map((t) => t[f])));
}

const hex = (v) => `$${(v & 0xff).toString(16).padStart(2, "0")}`;
const bytes = (list) => {
  const out = [];
  for (let i = 0; i < list.length; i += 16) out.push(`    .byte ${list.slice(i, i + 16).map(hex).join(",")}`);
  return out;
};
const bandRows = (bands) => bands.map((b) => (
  `    .byte ${b.line}, ${b.move}, ${b.bank ? `CHR_BG_${b.bank.toUpperCase()}` : "$ff"}, ${b.frames}, ${b.rate}`));
const cycleRows = (name, cycles) => [
  ...cycles.flatMap((c, i) => [
    `${name}_cycle${i}:`, `    .byte ${c.pal}, ${c.colours.length}, ${c.rate}`, ...bytes(c.colours.flat()),
  ]),
  `_gfx_${name}_cycles:`, ...cycles.map((_, i) => `    .addr ${name}_cycle${i}`),
];
const restore = Array.from({ length: 64 }, (_, i) => stage.nt[(BANNER_ROW + (i >> 5)) * COLS + (i & 31)]);
const box = [];
for (let r = FLOOR_BOX.row0; r <= FLOOR_BOX.row1; r++) box.push(...stage.nt.slice(r * COLS, r * COLS + 32));

const asm = [
  "; Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.",
  "; Generated by art/make-bg.mjs.",
  "",
  '.include "chr.inc"',
  "",
  ".export _gfx_stage_bands, _gfx_title_bands, _gfx_stage_cycles, _gfx_title_cycles",
  ".export _gfx_nt_stage_a, _gfx_nt_stage_b, _gfx_nt_title_a, _gfx_nt_title_b",
  ".export _gfx_pal_title, _gfx_pal_stage, _gfx_big_top, _gfx_big_bot",
  ".export _gfx_banner_restore, _gfx_floor_pat, _gfx_floor_box, _gfx_pal_steam, _gfx_pal_fest",
  "",
  '.segment "RODATA"',
  "",
  "_gfx_stage_bands:", ...bandRows(STAGE_BANDS),
  "_gfx_title_bands:", ...bandRows(TITLE_BANDS),
  ...cycleRows("stage", STAGE_CYCLES), ...cycleRows("title", TITLE_CYCLES),
  "_gfx_pal_title:", ...bytes([...TITLE_PALS.flat(), ...SPR_DEFAULT]),
  "_gfx_pal_stage:", ...bytes([...STAGE_PALS.flat(), ...SPR_DEFAULT]),
  "_gfx_big_top:", ...bytes(common.bigTop), "_gfx_big_bot:", ...bytes(common.bigBot),
  "_gfx_banner_restore:", ...bytes(restore),
  "_gfx_floor_pat:", ...bytes(floorPat),
  "_gfx_floor_box:", ...bytes(box),
  "_gfx_pal_steam:", ...bytes(STEAM_PALS.flat()),
  "_gfx_pal_fest:", ...bytes(FEST_PALS.flat()),
  "",
  '.segment "FAR0"',
  "",
  ...Object.entries(packed).flatMap(([k, p]) => [`_gfx_nt_${k}:`, ...bytes(p)]),
];
writeFileSync(join(ROOT, "src", "gfx_bg.s"), `${asm.join("\n")}\n`);

const c8 = (v) => `0x${v.toString(16).padStart(2, "0")}`;
const defines = {
  GFX_BAND_BYTES: 5,
  GFX_STAGE_BANDS: STAGE_BANDS.length,
  GFX_TITLE_BANDS: TITLE_BANDS.length,
  GFX_STAGE_ABOVE_DECK: STAGE_BANDS.findIndex((b) => b.line === DECK_LINE),
  GFX_BANK_COMMON: "CHR_BG_COMMON",
  GFX_BANK_RUSH: "CHR_BG_RUSH",
  GFX_RUSH_FRAMES: RUSH_FRAMES,
  GFX_BANK_STEAM: "CHR_BG_STEAM",
  GFX_STEAM_FRAMES: STEAM_FRAMES,
  GFX_BANK_FEST_SKY: "CHR_BG_FEST_SKY",
  GFX_BANK_FEST_MARKET: "CHR_BG_FEST_MARKET",
  GFX_FEST_FRAMES: FEST_FRAMES,
  GFX_NT_FAR_BANK: 0,
  GFX_STAGE_CYCLES: STAGE_CYCLES.length,
  GFX_TITLE_CYCLES: TITLE_CYCLES.length,
  GFX_WORLD_X0: 32,
  GFX_DECK_LINE0: DECK_LINE,
  GFX_DECK_W0: 96,
  ...Object.fromEntries(Object.entries({ ...common.ids, ...crateIds }).map(([k, v]) => [k, c8(v)])),
  GFX_BANNER_ROW: BANNER_ROW,
  GFX_BANNER_COL: 12,
  GFX_TITLE_PROMPT_COL: PROMPT.col,
  GFX_TITLE_PROMPT_ROW: PROMPT.row,
  GFX_TITLE_LINK_COL: PROMPT.linkCol,
  GFX_TITLE_LINK_ROW: PROMPT.linkRow,
  GFX_FLOOR_COL0: FLOOR_BOX.col0,
  GFX_FLOOR_COL1: FLOOR_BOX.col1,
  GFX_FLOOR_ROW0: FLOOR_BOX.row0,
  GFX_FLOOR_ROW1: FLOOR_BOX.row1,
};
const h = [
  "/* Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE. */",
  "/* Generated by art/make-bg.mjs. */",
  "",
  "#ifndef GFX_BG_H",
  "#define GFX_BG_H",
  "",
  '#include "chr.h"',
  "",
  ...Object.entries(defines).map(([k, v]) => `#define ${k.padEnd(22)} ${v}`),
  "",
  "/* line, move, bank, frames, rate. move: a camera weight on the stage, 1/16 px a frame on the title. */",
  "extern const unsigned char gfx_stage_bands[], gfx_title_bands[];",
  "/* Packed screens in far bank GFX_NT_FAR_BANK: 960 tiles and 64 attribute bytes each. */",
  "extern const unsigned char gfx_nt_stage_a[], gfx_nt_stage_b[], gfx_nt_title_a[], gfx_nt_title_b[];",
  "extern const unsigned char gfx_pal_title[32], gfx_pal_stage[32];",
  "/* Each cycle: palette, steps, frames per step, then three colours a step. */",
  "extern const unsigned char * const gfx_stage_cycles[], * const gfx_title_cycles[];",
  "extern const unsigned char gfx_big_top[64], gfx_big_bot[64];",
  "extern const unsigned char gfx_banner_restore[64];",
  "extern const unsigned char gfx_floor_pat[16];",
  "/* The floor's own tiles, 32 a row from GFX_FLOOR_ROW0: the exact tiles to put back under a crate. */",
  "extern const unsigned char gfx_floor_box[];",
  "/* The four background palettes while the steam or the festival shows. */",
  "extern const unsigned char gfx_pal_steam[16], gfx_pal_fest[16];",
  "",
  "#endif",
];
writeFileSync(join(ROOT, "src", "gfx_bg.h"), `${h.join("\n")}\n`);
if (floorPat.some((id) => id < BANK_BASE)) throw new Error("the floor pattern must come from the deck bank");

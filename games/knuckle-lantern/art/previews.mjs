// Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.

import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { Canvas, UI } from "./lib.mjs";
import { FIGHTER_COLS, HEAD_NAMES } from "./fighters.mjs";
import { FX_PAL } from "./effects.mjs";

const SCALE = 3;
const FX_COLS = [0x0f, ...FX_PAL];

const ROSTER = [
  ["bao", "BAO", "BAO"],
  ["skewer", "SKEWER", "SKEWER"],
  ["skewer2", "SKEWER", "SKEWER2"],
  ["tofu", "TOFU", "TOFU"],
  ["tofu2", "TOFU", "TOFU2"],
  ["wok", "WOK", "WOK"],
];

function palettes(cols) {
  const own = [0x0f, ...cols];
  return [own, own, own, FX_COLS];
}

export function drawFighter(c, tiles, heads, f, headName, x, y, left, pals, flash = false) {
  c.sprite(f.parts, tiles, x, y, left, pals, flash);
  if (f.mood === 0xff) return;
  const hx = left ? x - f.head[0] : x + f.head[0];
  c.sprite(heads[headName][f.mood], tiles, hx, y + f.head[1], left, pals, flash);
}

function labels(big, items) {
  for (const [x, y, text] of items) big.text(x * SCALE, y * SCALE, text, UI.label, 2);
}

function fighterSheets(out, { sprites, heads, body }, floor) {
  const cellW = 60;
  const cellH = 76;
  const perRow = 12;
  for (const [file, headName, colName] of ROSTER) {
    const pals = palettes(FIGHTER_COLS[colName]);
    const cells = body.flatMap((f) => [[f, false], [f, true]]);
    const rows = Math.ceil(cells.length / perRow);
    const c = new Canvas(perRow * cellW, rows * cellH);
    const text = [];
    cells.forEach(([f, left], i) => {
      const cx = (i % perRow) * cellW;
      const cy = Math.floor(i / perRow) * cellH;
      floor(c, cx + 1, cy + 12, cellW - 2, cellH - 13);
      drawFighter(c, sprites.tiles, heads, f, headName, cx + cellW / 2, cy + cellH - 10, left, pals);
      text.push([cx + 2, cy + 1, `${f.name.replace("_", "")}${left ? "<" : ">"}`.slice(0, 11)]);
    });
    const big = c.scaled(SCALE);
    labels(big, text);
    big.write(join(out, `fighter-${file}.png`));
  }
}

function fxSheet(out, { sprites, fx }) {
  const cellW = 52;
  const cellH = 52;
  const perRow = 10;
  const rows = Math.ceil(fx.length / perRow) * 2;
  const c = new Canvas(perRow * cellW, rows * cellH);
  const text = [];
  const pals = palettes(FIGHTER_COLS.BAO);
  fx.forEach((e, i) => {
    for (const [band, bgc] of [[0, 0x0f], [1, 0x17]]) {
      const cx = (i % perRow) * cellW;
      const cy = (Math.floor(i / perRow) * 2 + band) * cellH;
      c.rect(cx + 1, cy + 12, cellW - 2, cellH - 13, bgc);
      c.sprite(e.parts, sprites.tiles, cx + cellW / 2, cy + 32, false, pals);
      if (band === 0) text.push([cx + 2, cy + 1, e.name.slice(0, 8)]);
    }
  });
  const big = c.scaled(SCALE);
  labels(big, text);
  big.write(join(out, "effects.png"));
}

function tileSheet(out, name, tiles, cols) {
  const c = new Canvas(16 * 9 + 1, 16 * 9 + 1, UI.line);
  tiles.forEach((t, i) => {
    if (t) c.tile(t, 1 + (i % 16) * 9, 1 + Math.floor(i / 16) * 9, 0, cols, false);
  });
  c.scaled(SCALE).write(join(out, name));
}

export async function writePreviews(out, data) {
  mkdirSync(out, { recursive: true });
  const floor = data.bg.drawFloor ?? ((c, x, y, w, h) => c.rect(x, y, w, h, 0x17));
  fighterSheets(out, data, floor);
  fxSheet(out, data);
  tileSheet(out, "tiles-sprites.png", data.sprites.tiles, [0x2d, 0x0f, 0x37, 0x16]);
  tileSheet(out, "tiles-bg.png", data.bg.bank.slots, [0x0f, 0x00, 0x10, 0x30]);
  if (data.bg.previews) await data.bg.previews(out, data, { drawFighter, palettes, SCALE, labels });
}

export { HEAD_NAMES };

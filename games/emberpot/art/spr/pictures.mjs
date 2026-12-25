// Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
// The outline sheet, and larger pictures for judging a drawing.

import { DISHES, DISH_NAMES } from "./colours.mjs";
import { Canvas, INK } from "./lib.mjs";
import { FOE_NAMES, allSprites, sprite, spriteColours } from "./index.mjs";

const BLACK = [INK, INK, INK];
const LARGE = 4;
const CELL = 112;
const MARGIN = 8;
const SMALL_ROW = 28;
const LARGE_ROW = 84;
const HEAD = 20;
const PER_ROW = 8;
const WIDE = 132;
const TALL = 84;
const JAR_ON_LID = -9;
const LUMP_ON_LID = -8;
const CAST = [...FOE_NAMES.map((name) => [name, "SIDE"]), ["pot", "SIDE"]];

/** All eight in black, then in colour on the five floors: each time at real size and four times as large. */
export function outlineSheet(path) {
  const strip = SMALL_ROW + LARGE_ROW;
  const c = new Canvas(CAST.length * CELL, HEAD + (strip + HEAD) * (DISH_NAMES.length + 1));
  const row = (top, label, colours) => {
    c.text(MARGIN, top - 13, label);
    CAST.forEach(([name, frame], i) => {
      const s = sprite(name, frame);
      const own = colours ? colours[s.palette] : BLACK;
      const middle = i * CELL + CELL / 2;
      c.draw(s.px, middle - s.w / 2, top + SMALL_ROW / 2 - s.h / 2, own);
      c.draw(s.px, middle - (s.w * LARGE) / 2, top + SMALL_ROW + (LARGE_ROW - s.h * LARGE) / 2, own, LARGE);
    });
  };
  row(HEAD, "black: real size and 4 times", null);
  CAST.forEach(([name], i) => c.text(i * CELL + CELL / 2 - name.length * 4, HEAD + strip - 8, name));
  DISH_NAMES.forEach((dish, i) => {
    const top = HEAD + (strip + HEAD) * (i + 1);
    c.rect(0, top, c.w, strip, DISHES[dish].floor);
    row(top, `floor ${dish}`, spriteColours(dish));
  });
  c.write(path);
}

/** Every drawing: real size beside four times as large, a row for each kind, on the first dish's floor. */
export function frameSheet(path) {
  const all = allSprites();
  const rows = [...new Set(all.map((s) => s.name))].flatMap((name) => {
    const own = all.filter((s) => s.name === name);
    return Array.from({ length: Math.ceil(own.length / PER_ROW) }, (_, i) => own.slice(i * PER_ROW, (i + 1) * PER_ROW));
  });
  const [dish] = DISH_NAMES;
  const c = new Canvas(PER_ROW * WIDE, (rows.length + 1) * TALL + LARGE * 16, DISHES[dish].floor);
  const load = (names, dy) => names.map((frame, i) => ({ ...sprite("one", frame), dy: dy + i * 8 }));
  const carrying = [
    ["SIDE", load(["JAR_TOP", "JAR_FOOT"], JAR_ON_LID - 8)], ["DOWN", load(["JAR_TOP", "JAR_FOOT"], JAR_ON_LID - 8)],
    ["SIDE", load(["LUMP"], LUMP_ON_LID - 4)], ["UP", load(["LUMP"], LUMP_ON_LID - 4)],
  ];
  carrying.forEach(([frame, held], i) => {
    const y = rows.length * TALL + 28;
    const pot = sprite("pot", frame);
    c.text(i * WIDE + 4, y - 26, held.length > 1 ? "with jar" : "with lump");
    for (const [x, top, scale] of [[i * WIDE + 4, y + 8, 1], [i * WIDE + 32, y + 32, LARGE]]) {
      c.draw(pot.px, x, top, spriteColours(dish)[pot.palette], scale);
      for (const s of held) c.draw(s.px, x + 4 * scale, top + (8 + s.dy) * scale, spriteColours(dish)[s.palette], scale);
    }
  });
  rows.forEach((row, j) => row.forEach((s, i) => {
    const [x, y] = [i * WIDE, j * TALL];
    const own = spriteColours(dish)[s.palette];
    c.text(x + 4, y + 2, s.name.length + s.frame.length < 14 ? `${s.name} ${s.frame}` : s.frame);
    c.draw(s.px, x + 4, y + 14, own);
    c.draw(s.px, x + 32, y + 14, own, LARGE);
  }));
  c.write(path);
}

/** Every drawing of one dish, large, over that dish's floor. */
export function closeUps(path, dish, scale, only = null) {
  const list = allSprites().filter((s) => !only || only.includes(s.name));
  const perRow = Math.min(list.length, 6);
  const cell = 26 * scale;
  const tall = 20 * scale + 10;
  const c = new Canvas(perRow * cell, Math.ceil(list.length / perRow) * tall, DISHES[dish].floor);
  list.forEach((s, i) => {
    const x = (i % perRow) * cell;
    const y = Math.floor(i / perRow) * tall;
    c.draw(s.px, x + Math.floor((cell - s.w * scale) / 2), y + 10 + Math.floor((tall - 10 - s.h * scale) / 2), spriteColours(dish)[s.palette], scale);
    c.text(x + 4, y + 2, `${s.name} ${s.frame}`);
  });
  c.write(path);
}

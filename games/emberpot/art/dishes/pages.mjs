// Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
// The still cards: the frame round plain words, the picture of a new dish, and the three pictures of the ending.
// A picture stays in rows 1 to 18; the words stand below it.

import { CELL, Paper, disc, hair, maskOf, maskWhere, stroke, swell, taper, wash } from "./brush.mjs";
import { cloth, paintTray } from "./rim.mjs";
import { moonJar } from "./title.mjs";

const WIDE = 256;
const HIGH = 240;
const [CLOTH, PAINT, WARM, WHITE] = [0, 1, 2, 3];

function onCloth() {
  const paper = new Paper(WIDE, HIGH);
  paper.each((x, y) => paper.set(x, y, cloth(x, y)));
  return paper;
}

/** The palette of each square of 16 by 16; later rectangles [column, row, columns, rows, palette] win. */
function squares(rectangles) {
  const palettes = new Array(256).fill(CLOTH);
  for (const [left, top, wide, high, palette] of rectangles) {
    for (let row = top; row < top + high; row++) palettes.fill(palette, row * 16 + left, row * 16 + left + wide);
  }
  return palettes;
}

export function paintFrame() {
  const paper = onCloth();
  paintTray(paper, { left: 8, top: 16, wide: 240, high: 208 });
  for (let y = 26; y < 214; y++) for (let x = 18; x < 238; x++) paper.set(x, y, cloth(x, y));
  return { paper, palettes: squares([]) };
}

/** The tiles where a solid stands on the card with one large piece, and that card's place in bg-title. */
export const PIECE_BOX = { left: 4, top: 10, columns: 8, rows: 10, first: 48 };
export const PIECE_PAGE = 10;
const TILE_RIM = 4;
const PALETTE_OF_PIECE = 3;

/** The frame with a white tile at the left; its middle stays empty. */
export function paintPieceFrame() {
  const { paper } = paintFrame();
  const { left, top, columns, rows } = PIECE_BOX;
  const [x0, y0, wide, high] = [left * 8 - TILE_RIM, top * 8 - TILE_RIM, columns * 8 + 2 * TILE_RIM, rows * 8 + 2 * TILE_RIM];
  for (let y = 0; y < high; y++) {
    for (let x = 0; x < wide; x++) {
      const [side, up] = [Math.min(x, wide - 1 - x), Math.min(y, high - 1 - y)];
      if (side + up < 2) continue;
      const depth = side < 4 && up < 4 ? 5 - Math.round(Math.hypot(4 - side, 4 - up)) : Math.min(side, up);
      const along = side < up ? y : x;
      paper.set(x0 + x, y0 + y, depth === 1 ? 2 : depth === 2 && along % 4 < 2 ? 1 : 0);
    }
  }
  return { paper, palettes: squares([[left / 2, top / 2, columns / 2, rows / 2, PALETTE_OF_PIECE]]) };
}

const DISH = { left: 36, top: 4, wide: 184, high: 152 };
const INNER = { left: 3, top: 1, wide: 10, high: 8 };

/** decorate paints on a paper of 160 by 128, the middle of the dish. */
export function paintDishCard(band, decorate) {
  const paper = onCloth();
  paintTray(paper, { ...DISH, band });
  const inner = new Paper(INNER.wide * CELL, INNER.high * CELL);
  decorate(inner);
  inner.each((x, y) => {
    if (inner.get(x, y)) paper.set(INNER.left * CELL + x, INNER.top * CELL + y, inner.get(x, y));
  });
  return { paper, palettes: squares([[INNER.left, INNER.top, INNER.wide, INNER.high, PAINT]]) };
}

const box = (paper, x0, y0, x1, y1, value) => {
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) paper.set(x, y, typeof value === "function" ? value(x, y) : value);
};

/** Dawn at the window: the bench and the three jars stand in front of it. */
export function paintDawn() {
  const paper = onCloth();
  const [left, top, right, sill] = [48, 24, 208, 104];
  box(paper, left, top, right, sill, (x, y) => {
    const line = y - top;
    if (line < 24) return 2;
    if (line < 32) return (x + y) & 1 ? 2 : 1;
    if (line < 56) return 1;
    if (line < 64) return (x + y) & 1 ? 1 : 0;
    return 0;
  });
  disc(paper, 148, 90, 18, 0, 2);
  disc(paper, 148, 90, 12, 1);
  const hills = maskOf(paper, [[40, 120], [40, 86], [68, 76], [96, 90], [120, 97], [146, 95], [182, 78], [216, 88], [216, 120]]);
  wash(paper, hills, (x, y) => (y < sill && x >= left && x < right ? 3 : null));
  const beam = (x, y, y0) => (y === y0 || y === y0 + 7 ? 3 : (x * 3 + y * 5) % 16 === 0 ? 3 : 2);
  for (const y0 of [top - 8, 56, sill]) box(paper, left - 8, y0, right + 8, y0 + 8, (x, y) => beam(x, y, y0));
  for (const x0 of [left - 8, 124, right]) box(paper, x0, top, x0 + 8, sill, (x, y) => (x === x0 || x === x0 + 7 ? 3 : (x * 5 + y * 3) % 16 === 0 ? 3 : 2));
  box(paper, 32, 128, 224, 136, (x, y) => (y === 128 ? 1 : y === 135 ? 3 : (x + y * 3) % 16 < 2 ? 3 : 2));
  box(paper, 32, 136, 224, 144, 3);
  box(paper, 80, 112, 176, 128, 3);
  for (const x of [88, 120, 152]) moonJar(paper, x, 112);
  return { paper, palettes: squares([[2, 1, 12, 8, WARM], [5, 7, 6, 1, WHITE]]) };
}

/** The kiln is open: its bricks, the glow in the arch, the jars on the shelf inside. */
export function paintKiln() {
  const paper = onCloth();
  const dome = maskOf(paper, [[48, 152], [50, 104], [66, 56], [96, 26], [128, 18], [160, 26], [190, 56], [206, 104], [208, 152], [128, 156]]);
  const brick = (x, y) => {
    const row = Math.floor(y / 8);
    if (y % 8 === 7) return 3;
    return (x + (row & 1) * 8) % 16 === 15 ? 3 : y % 8 === 0 ? 1 : 2;
  };
  wash(paper, dome, (x, y) => (y < 144 ? brick(x, y) : null), 3);
  const arch = (grow) => maskWhere(paper, (x, y) => {
    const [ax, ay] = [Math.abs(x - 128), y];
    if (ay >= 144) return false;
    return ay > 96 ? ax < 44 + grow : Math.hypot(ax, ay - 96) < 44 + grow;
  });
  wash(paper, arch(6), 1, 3);
  wash(paper, arch(0), (x, y) => (y < 72 ? 1 : 0), 3);
  box(paper, 86, 128, 170, 132, 2);
  box(paper, 86, 131, 170, 132, 3);
  for (const x of [96, 120, 144]) moonJar(paper, x, 112);
  box(paper, 40, 144, 216, 152, (x, y) => (y === 144 ? 1 : y === 151 ? 3 : 2));
  for (const x of [112, 128, 144]) stroke(paper, [[x, 18], [x + 3, 12], [x - 2, 8]], taper(2, 1), 1);
  return { paper, palettes: squares([[2, 0, 12, 10, WARM], [6, 7, 4, 1, WHITE]]) };
}

/** The Cat asleep round the three jars. */
export function paintSleep() {
  const paper = onCloth();
  const body = maskOf(paper, [[48, 116], [52, 86], [76, 60], [116, 49], [156, 54], [186, 76], [198, 108], [186, 134], [156, 143], [96, 143], [60, 138]]);
  wash(paper, body, 2, 3);
  // Eight pixels apart in step with the tiles, so all of them are the same two tiles.
  for (const x of [96, 112, 128, 144, 160]) stroke(paper, [[x + 3, 64], [x + 5, 71], [x + 3, 79]], swell(1, 4.4), 3);
  box(paper, 96, 92, 160, 116, 3);
  const tail = [[190, 104], [196, 126], [178, 136], [148, 136], [116, 136]];
  stroke(paper, tail, taper(18, 13), 3);
  stroke(paper, tail, taper(15, 11), 2);
  disc(paper, 118, 136, 5.5, 1);
  const head = maskOf(paper, [[36, 116], [38, 94], [56, 86], [78, 88], [92, 102], [92, 122], [76, 136], [50, 134]]);
  for (const ear of [[[40, 98], [38, 74], [58, 88]], [[72, 88], [90, 76], [90, 104]]]) wash(paper, maskOf(paper, ear, false), 2, 3);
  wash(paper, head, 2, 3);
  wash(paper, maskOf(paper, [[52, 122], [64, 114], [78, 122], [74, 132], [56, 132]]), 1);
  for (const x of [46, 70]) hair(paper, [[x, 110], [x + 5, 113], [x + 11, 110]], 3);
  stroke(paper, [[62, 117], [66, 117]], 3, 3);
  hair(paper, [[64, 119], [61, 123], [57, 122]], 3);
  hair(paper, [[64, 119], [67, 123], [71, 122]], 3);
  for (const x of [56, 64, 72]) stroke(paper, [[x, 92], [x, 100]], taper(3, 1), 3);
  for (const x of [104, 120, 136]) moonJar(paper, x, 96);
  return { paper, palettes: squares([[2, 2, 11, 8, WARM], [6, 6, 4, 1, WHITE]]) };
}

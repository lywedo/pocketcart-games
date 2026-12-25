// Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
// The title: a long dish with the game's name brushed on it, in letters and in four characters drawn by hand.

import { Paper, disc, stroke, taper } from "./brush.mjs";
import { BLUE, DEEP, PALE, carp, waterLine } from "./fish.mjs";
import { cloth, paintTray } from "./rim.mjs";

const WIDE = 256;
const HIGH = 240;
const LETTER = 16;

// Strokes on a field of 16 by 24: points, then the width at the start and at the end.
const LETTERS = {
  E: [[[[4, 3], [4, 11], [3, 20]], 4.4, 4], [[[3, 4], [8, 3.4], [14, 3]], 3.4, 2.2], [[[4, 11.6], [8, 11.2], [12, 11]], 3, 2], [[[3, 20.4], [8, 20.6], [14, 19]], 3.6, 1.8]],
  M: [[[[3.4, 21], [3.6, 12], [4, 3]], 3.6, 3.4], [[[4, 3], [6, 9], [8, 14]], 3.4, 2.4], [[[8, 14], [10, 9], [12, 3]], 2.4, 3.2], [[[12, 3], [12.4, 12], [13, 21]], 3.4, 4]],
  B: [[[[4, 3], [4, 12], [3.6, 20]], 4.2, 4], [[[4, 3.6], [11, 3.4], [12, 7], [10, 10.6], [5, 11.4]], 2.6, 2.4], [[[5, 11.6], [12, 12], [13.2, 16], [11, 20], [4, 20.6]], 2.6, 3]],
  R: [[[[4, 3], [4, 12], [3.4, 21]], 4.2, 3.6], [[[4, 3.6], [11, 3.4], [12.4, 7.4], [10, 11], [5, 12]], 2.6, 2.6], [[[7, 12], [10, 16], [14, 21]], 3, 3.4]],
  P: [[[[4, 3], [4, 12], [3.4, 21]], 4.2, 3.6], [[[4, 3.6], [11.4, 3.2], [13, 7.8], [10.4, 12], [5, 12.8]], 2.6, 2.6]],
  O: [[[[8.6, 3], [4, 6.6], [3, 13], [5.4, 19.4], [8.6, 21]], 3, 3.8], [[[8.6, 3], [12, 6], [13.4, 12], [12, 18], [8.6, 21]], 2.4, 3.4]],
  T: [[[[2, 4.4], [8, 3.6], [14.4, 3.2]], 3.2, 2.8], [[[8.6, 4], [8.4, 12], [7.6, 21]], 3.4, 4.2]],
};

const SMALL = `
................
.......##.......
.......##.......
.......##.......
...##..##..##...
...##..##...##..
..##...##....##.
..##...##....##.
.##....##.....##
.##....##.....##
.......##.......
.......##.......
.......##.......
....##.##.......
.....###........
................`;
const FURNACE = `
................
...##......#....
...##......##...
...##...#######.
.#.##.#.##...##.
.#.##.#.##...##.
.#.####.##...##.
.#.##...#######.
...##...##......
...##...##......
..###...##......
..#.##..##......
..#..##.##......
.##...#.#.......
.#.....##.......
......##........`;
const KEEP = `
.......##.......
........##......
.##############.
.##..........##.
.#...........#..
..........##....
.##############.
.##############.
..........##....
....##....##....
.....##...##....
......#...##....
..........##....
.......##.##....
........###.....
................`;
const MOON = `
................
....#########...
....##.....##...
....##.....##...
....##.....##...
....#########...
....##.....##...
....##.....##...
....#########...
....##.....##...
...##......##...
...##......##...
...##......##...
..##....##.##...
.##......###....
................`;
const CHARACTERS = [SMALL, FURNACE, KEEP, MOON];

export function letters(paper, word, left, top, size = 1) {
  [...word].forEach((c, i) => {
    for (const [points, from, to] of LETTERS[c]) {
      stroke(paper, points.map(([x, y]) => [left + (i * LETTER + x) * size, top + y * size]), taper(from * size, to * size), DEEP);
    }
  });
}

function character(paper, text, left, top) {
  text.trim().split("\n").forEach((row, y) => [...row].forEach((c, x) => {
    if (c === "#") paper.set(left + x, top + y, DEEP);
  }));
}

/** A moon jar, 16 by 16, its foot on the last line. */
export function moonJar(paper, left, top) {
  disc(paper, left + 8, top + 9, 6.6, 0, DEEP);
  stroke(paper, [[left + 12, top + 6], [left + 13.4, top + 9], [left + 11, top + 13]], taper(1.4, 1.4), PALE);
  for (let x = 5; x < 11; x++) {
    paper.set(left + x, top + 1, BLUE);
    paper.set(left + x, top + 2, 0);
  }
  stroke(paper, [[left + 6, top + 15], [left + 10, top + 15]], 1.4, DEEP);
}

/** The palette of each square of 16 by 16: 0 outside the rectangles [column, row, columns, rows, palette]. */
export function pictureSquares(rectangles) {
  const palettes = new Array(256).fill(0);
  for (const [left, top, wide, high, palette = 1] of rectangles) {
    for (let row = top; row < top + high; row++) palettes.fill(palette, row * 16 + left, row * 16 + left + wide);
  }
  return palettes;
}

/** Rows 1 to 16 hold the dish; the game writes under it. */
export function paintTitle(phase) {
  const paper = new Paper(WIDE, HIGH);
  paper.each((x, y) => paper.set(x, y, cloth(x, y)));
  paintTray(paper, { left: 16, top: 6, wide: 224, high: 132, phase });
  letters(paper, "EMBERPOT", 64, 32);
  CHARACTERS.forEach((text, i) => character(paper, text, 96 + i * LETTER, 96));
  disc(paper, 208, 40, 8, PALE);
  carp(paper, [[52, 108], [57, 99], [66, 95], [75, 98], [81, 105]], { size: 0.46, wag: phase, flap: phase });
  for (const x of [176, 192, 208]) moonJar(paper, x, 96);
  waterLine(paper, 176, 223, 115, BLUE);
  return { paper, palettes: pictureSquares([[2, 4, 4, 4], [11, 5, 3, 3], [12, 1, 2, 3]]) };
}

/** The tiles where the solid pot of the title stands. */
export const KETTLE_BOX = { left: 4, top: 4, columns: 10, rows: 12 };

/** The same dish with room for a big pot at the left; its box stays white. */
export function paintLiveTitle(phase) {
  const paper = new Paper(WIDE, HIGH);
  paper.each((x, y) => paper.set(x, y, cloth(x, y)));
  paintTray(paper, { left: 8, top: 6, wide: 240, high: 132, phase });
  letters(paper, "EMBERPOT", 116, 30, 0.92);
  CHARACTERS.forEach((text, i) => character(paper, text, 144 + i * LETTER, 64));
  disc(paper, 224, 72, 8, PALE);
  for (const x of [152, 168, 184]) moonJar(paper, x, 97);
  waterLine(paper, 146, 206, 117, BLUE);
  return { paper, palettes: pictureSquares([[2, 2, 5, 6, 3], [9, 6, 4, 2], [13, 4, 2, 1]]) };
}

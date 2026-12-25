#!/usr/bin/env node
// Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
// Draws assets/cover.png: 240 by 128 points, four pixels each. Usage: make-cover.mjs [file.png]

import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { Paper, disc, maskWhere, stroke, taper, wash } from "./dishes/brush.mjs";
import { pawPicture } from "./dishes/cat.mjs";
import { BLUE, PALE, carp, waterLine } from "./dishes/fish.mjs";
import { enlarge, picture, writePng } from "./dishes/look.mjs";
import { cloth, paintTray } from "./dishes/rim.mjs";
import { letters } from "./dishes/title.mjs";
import { DISHES, PAL_POT, spriteColours } from "./spr/colours.mjs";

const [WIDE, HIGH, SCALE] = [240, 128, 4];
const { floor, rim } = DISHES.cobalt;
const PAINT = [0x31, 0x21, 0x12];
const FUR = [0x37, 0x27, 0x07];
const FIRE = [0x16, 0x27, 0x38];
const NIGHT = [0x02, 0x02, 0x02];
const page = new Array(WIDE * HIGH).fill(floor);

const dot = (x, y, colour) => {
  if (x >= 0 && y >= 0 && x < WIDE && y < HIGH) page[y * WIDE + x] = colour;
};

/** Lays a paper on the page; its colour 0 leaves the page alone. */
function lay(paper, colours, left = 0, top = 0) {
  paper.each((x, y) => paper.get(x, y) && dot(left + x, top + y, colours[paper.get(x, y) - 1]));
}

function dish() {
  const paper = new Paper(WIDE, HIGH);
  paper.each((x, y) => paper.set(x, y, cloth(x, y)));
  paintTray(paper, { left: 6, top: 5, wide: 228, high: 118, radius: 20 });
  paper.each((x, y) => dot(x, y, paper.get(x, y) ? rim[paper.get(x, y) - 1] : floor));
}

function fish() {
  const paper = new Paper(WIDE, HIGH);
  disc(paper, 101, 74, 11, PALE);
  for (const [x0, x1, y, value] of [[20, 62, 112, BLUE], [70, 118, 109, PALE], [194, 220, 110, BLUE]]) waterLine(paper, x0, x1, y, value);
  carp(paper, [[42, 101], [50, 88], [66, 80], [84, 82], [97, 94]], { size: 0.8 });
  lay(paper, PAINT);
}

const [CLAY, GLAZE, INK, RED, GOLD, SHADE, SHINE, STEAM] = [1, 2, 3, 4, 5, 6, 7, 8];
const LINE = 2;

/** A filled shape with an ink edge; inside(x, y, less) tests the shape made smaller by less. */
function solid(paper, inside, value) {
  wash(paper, maskWhere(paper, (x, y) => inside(x, y, 0)), INK);
  wash(paper, maskWhere(paper, (x, y) => inside(x, y, LINE)), value);
}

const box = (left, top, right, bottom, round) => (x, y, less) => {
  const r = Math.max(round - less, 0);
  const [dx, dy] = [Math.max(left + less + r - x, x - (right - less - r), 0), Math.max(top + less + r - y, y - (bottom - less - r), 0)];
  return dx || dy ? Math.hypot(dx, dy) <= r : true;
};

function wheel(paper, cx, cy) {
  const [TYRE, SPOKES] = [11.5, 5];
  disc(paper, cx, cy, TYRE, INK);
  disc(paper, cx, cy, TYRE - 2, GLAZE);
  disc(paper, cx, cy, TYRE - 4.5, INK);
  for (let i = 0; i < SPOKES * 2; i++) {
    const turn = (i / SPOKES + 0.1) * Math.PI;
    stroke(paper, [[cx, cy], [cx + Math.cos(turn) * 7, cy + Math.sin(turn) * 7]], 1.4, SHADE);
  }
  disc(paper, cx, cy, 3.6, INK);
  disc(paper, cx, cy, 2.6, GOLD);
}

function fireDoor(paper) {
  solid(paper, box(126, 77, 150, 99, 9), INK);
  wash(paper, maskWhere(paper, (x, y) => box(126, 77, 150, 99, 9)(x, y, LINE) && y > 84), RED);
  for (const [x, y, r] of [[134.5, 87.5, 3], [141.5, 87.5, 3], [131.5, 93, 3.4], [138, 93, 3.4], [144.5, 93, 3.4]]) {
    disc(paper, x, y, r, GOLD);
    disc(paper, x - 0.5, y - 0.5, r - 1.8, SHINE);
  }
}

function hero() {
  const paper = new Paper(WIDE, HIGH);
  stroke(paper, [[126, 107], [172, 107]], 4, INK);
  solid(paper, box(168, 81, 187, 94, 0), CLAY);
  solid(paper, box(184, 77, 191, 98, 2), GLAZE);
  const belly = (x, y, less) => (Math.abs(x - 148) / (32 - less)) ** 3 + (Math.abs(y - 85) / (21 - less)) ** 3 <= 1;
  solid(paper, belly, (x, y) => (belly(x - 3, y + 4, LINE) ? CLAY : SHADE));
  fireDoor(paper);
  for (const x of [158, 167]) stroke(paper, [[x, 80], [x, 88]], 3.2, INK);
  solid(paper, (x, y, less) => ((x - 148) / (30 - less)) ** 2 + ((y - 71) / (13 - less)) ** 2 <= 1 && y < 72 - less, GLAZE);
  solid(paper, box(115, 69, 181, 75, 3), GLAZE);
  for (const x of [134, 144, 154]) solid(paper, box(x - 2, 62, x + 6, 69, 2), GOLD);
  solid(paper, box(141, 51, 155, 60, 4), GLAZE);
  wheel(paper, 130, 107);
  wheel(paper, 166, 107);
  for (const [x, y] of [[125, 62], [170, 60]]) stroke(paper, [[x, y], [x - 3, y - 4], [x + 2, y - 8], [x - 1, y - 12]], taper(3, 1), STEAM);
  const [clay, glaze, ink] = spriteColours("cobalt")[PAL_POT];
  lay(paper, [clay, glaze, ink, 0x16, 0x28, 0x17, 0x38, 0x21]);
}

function ember(x, y) {
  const paper = new Paper(WIDE, HIGH);
  stroke(paper, [[x - 16, y + 1], [x - 8, y], [x, y]], taper(1, 11), 1);
  disc(paper, x, y, 7.5, 1);
  stroke(paper, [[x - 10, y], [x, y]], taper(1, 7), 2);
  disc(paper, x + 0.5, y, 5, 2);
  disc(paper, x + 1.5, y - 0.5, 2.6, 3);
  lay(paper, FIRE);
}

function name() {
  const paper = new Paper(WIDE, HIGH);
  letters(paper, "EMBERPOT", 15, 15, 1.34);
  lay(paper, NIGHT);
}

const [ARM_ENDS, ARM_LEFT, ARM_RIGHT] = [32, 6, 42];

function cat(left, top) {
  const paper = pawPicture(0);
  for (let x = ARM_LEFT; x < ARM_RIGHT; x++) paper.set(x, ARM_ENDS, paper.get(x, ARM_ENDS + 1));
  lay(paper, FUR, left, top);
}

dish();
fish();
name();
cat(188, -16);
ember(211, 87);
hero();

const file = resolve(process.argv[2] ?? join(dirname(fileURLToPath(import.meta.url)), "..", "assets", "cover.png"));
writePng(file, enlarge(picture(page, WIDE), SCALE));
console.log(`Wrote ${file}`);

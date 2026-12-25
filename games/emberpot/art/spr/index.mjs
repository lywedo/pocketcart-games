// Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
// Every drawing as pixels. Other art scripts import from here: sprite("beetle", "SIDE", true) faces left.
// A drawing is text, { whole | half | quarter: text }, or a copy: { same | turn | mirror | spin: earlier name }.

import { PAL_FX, PAL_POT, spriteColours } from "./colours.mjs";
import { mirrored, pixels } from "./lib.mjs";
import { EFFECTS, ONES } from "./effects.mjs";
import { ant } from "./foes/ant.mjs";
import { beetle } from "./foes/beetle.mjs";
import { cricket } from "./foes/cricket.mjs";
import { frog } from "./foes/frog.mjs";
import { moth } from "./foes/moth.mjs";
import { mouse } from "./foes/mouse.mjs";
import { pincer } from "./foes/pincer.mjs";
import { snail } from "./foes/snail.mjs";
import { pot } from "./pot.mjs";

/** The eight enemies in the order of the K_ numbers. */
export const FOES = { ant, beetle, cricket, moth, mouse, snail, frog, pincer };
export const FOE_NAMES = Object.keys(FOES);
export { spriteColours };

const turned = (px) => [...px].reverse();
const quarterTurn = (px) => px[0].map((_, y) => px.map((_, x) => px[px.length - 1 - x][y]));
const widened = (px) => px.map((row) => [...row, ...[...row].reverse()]);

function drawn(art, what, earlier) {
  if (typeof art === "string") return pixels(art, what);
  if (art.whole) return pixels(art.whole, what);
  if (art.half) return widened(pixels(art.half, what));
  if (art.quarter) {
    const top = widened(pixels(art.quarter, what));
    return [...top, ...turned(top)];
  }
  const from = earlier(art.same ?? art.turn ?? art.mirror ?? art.spin);
  if (art.turn) return turned(from);
  if (art.spin) return quarterTurn(from);
  return art.mirror ? mirrored(from) : from;
}

const drawings = new Map();
const everything = { ...FOES, pot, one: { palette: PAL_FX, frames: ONES }, effect: { palette: PAL_FX, frames: EFFECTS } };
for (const [name, { palette = PAL_POT, frames }] of Object.entries(everything)) {
  for (const [frame, art] of Object.entries(frames)) {
    const what = `${name} ${frame}`;
    const px = drawn(art, what, (other) => sprite(name, other).px);
    drawings.set(what, { name, frame, palette: art.palette ?? palette, px, w: px[0].length, h: px.length });
  }
}

/** All drawings: { name, frame, palette, px, w, h }; px[y][x] is 0 for clear, else a colour of the palette. */
export const allSprites = () => [...drawings.values()];

export function sprite(name, frame, left = false) {
  const found = drawings.get(`${name} ${frame}`);
  if (!found) throw new Error(`no drawing of ${name} ${frame}`);
  return left ? { ...found, px: mirrored(found.px) } : found;
}

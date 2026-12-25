// Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
// r red and l light red, or y brass and d its dark; k dark. Nothing is finer than two cells, but for the drawn lines.

import { solid } from "../../tools/stack-shapes.mjs";
import { sprite } from "../spr/index.mjs";
import { carve, egg, limb, skin } from "./shape.mjs";

const BOTH = [-1, 1];
const SIDE = 16;
/** With the dark rim this is 16 pixels across from every side. */
const REACH = 6.2;

const trimmed = (s) => carve(s, ".", (x, y) => Math.hypot(x, y) > REACH);
const put = (s, x, y, z, ink) => ink !== "." && s.set(x, y, z, ink.charCodeAt(0));

function eyes(s, x, y, z, high = 3) {
  for (const side of BOTH) s.box(z, high, 2, 3, "k", { x: side * x, y });
  return s;
}

function beetle(step, pose = "walk") {
  const s = solid(16, 16, 14);
  const up = pose === "chew" ? 1 : 0;
  for (const side of BOTH) {
    for (const [i, y] of [-3, 1].entries()) {
      const swing = (i + (side > 0 ? 1 : 0) + step) % 2 ? 1 : -1;
      s.box(0, 2, 2, 2, "k", { x: side * 3, y: y + swing });
    }
  }
  egg(s, "r", [0, -1, 2], [5.6, 5.4, 9]);
  carve(s, ".", (x, y, z) => z < 2 && !(Math.abs(x) > 2 && Math.abs(x) < 4));
  skin(s, (x, y, z) => (Math.abs(x) < 1.1 && y < 2.6 && z > 3 ? "l" : null));
  egg(s, "l", [0, 3, 4.8 + up], [4, 2.8, 3.6]);
  return trimmed(eyes(s, 2, 4.5, 4 + up));
}

/** As high as the flat one flies. */
export const MOTH_AT = 10;

/** Only its fall is a solid: the flat drawing as a thin plate. */
function moth() {
  const s = solid(SIDE, SIDE, MOTH_AT + 1);
  sprite("moth", "UP").px.forEach((row, i) => row.forEach((v, x) => put(s, x, SIDE - 1 - i, MOTH_AT, ".ydk"[v])));
  return s;
}

/** From the side, tail first, with its own dark lines: from the front it would be a narrow post. */
const SNAIL = [
  "...kkkk........",
  "..kddddk.......",
  ".kdyyyydk......",
  "kdyyddyydk.....",
  "kdyddddydk.....",
  "kdydyydydkkkk..",
  "kdydyddddkykyk.",
  "kddyyyydkyyyyyk",
  ".kkkkkkkyyyyyyk",
  "kyyyyyyyyyyyyk.",
  "kkkkkkkkkkkkk..",
];
const SHELL_ROWS = 9;
const SHELL_LONG = 9;
const FEELERS = [{ x: -2, y: 10, lean: 0 }, { x: 1, y: 12, lean: 1 }];

function snail(step, shut = false) {
  const s = solid(SIDE, SIDE, 14);
  const rows = shut ? SNAIL.slice(0, SHELL_ROWS).map((row) => row.slice(0, SHELL_LONG)) : SNAIL;
  rows.forEach((row, i) => [...row].forEach((ink, y) => {
    const foot = !shut && (i >= SHELL_ROWS - 1 || y >= SHELL_LONG);
    const half = foot ? 2 : 3;
    const top = rows.length - 1 - i;
    for (let x = -half; x < half; x++) {
      const inside = x > -half && x < half - 1 && top > 0;
      put(s, SIDE / 2 + x, y, top, ink === "k" && inside ? (foot ? "y" : "d") : ink);
    }
  }));
  if (shut) return s;
  const top = step ? 10 : 11;
  for (const { x, y, lean } of FEELERS) {
    for (let z = 6; z < top; z++) put(s, SIDE / 2 + x, y + (z > 7 ? lean : 0), z, "k");
    s.box(top - 1, 2, 1, 2, "k", { x: x + 0.5, y: y + lean + 1 - SIDE / 2 });
  }
  return s;
}

const FACE = ["yyy......yyy", "ykky....ykky", "ykkyyyyyykky", "..yyyyyyyy..", "..kkkkkkkk..", "..dddddddd..", "...yyyyyy..."];
const FOLDED = ["yyy........yyy", "yd..........dy", "yd..........dy", "dd..........dd"];
const STRETCHED = ["yy..........yy", "yd..........dy", ".dd........dd.", "..d........d.."];

/** It always faces the viewer, as the flat one does: turned further, its eyes and legs run into one another. */
function frog(leaps) {
  const s = solid(SIDE, SIDE, 14);
  const fill = (rows, top, from, to) => rows.forEach((row, i) => [...row].forEach((ink, x) => {
    for (let y = from; y < to; y++) put(s, x + (SIDE - row.length) / 2, SIDE / 2 + y, top - i, ink === "k" && y < to - 1 ? "y" : ink);
  }));
  fill(FACE, leaps ? 11 : 10, -1, 3);
  if (leaps) fill(STRETCHED, 4, -1, 1);
  else fill(FOLDED, 3, -1, 1);
  return s;
}

/** It always faces the viewer, so its claws stand up beside it, where they show. */
function pincer(step, open) {
  const s = solid(24, 14, 14);
  for (const side of BOTH) {
    for (const [i, x] of [3, 6].entries()) {
      const lift = (i + (side > 0 ? 1 : 0) + step) % 2;
      s.box(lift, 3, 2, 2, "f", { x: side * x, y: 1 });
    }
  }
  egg(s, "l", [0, 0, 3.8], [6.4, 3.6, 2.8]);
  for (const side of BOTH) {
    const claw = side * 8.2;
    limb(s, "f", [side * 5.6, 0, 4], [claw, 0, 6], 1.1);
    egg(s, "f", [claw, 0, 8.4], [3, 1.6, 4]);
    carve(s, ".", (x, y, z) => z > 7 && Math.abs(x - claw) < (open ? Math.min(2, (z - 6) * 0.8) : 1.1));
    carve(s, "l", (x, y, z) => z > 6 && z < 12 && Math.abs(x * side - 2.5) < 1.5 && Math.abs(y) < 1);
    carve(s, "k", (x, y, z) => z > 8 && z < 11 && Math.abs(x * side - 3) < 1 && Math.abs(y - 1) < 1);
  }
  return s.box(3, 1, 4, 3, "f", { y: 3 });
}

export const foes = {
  beetle: [beetle(0), beetle(1), beetle(0, "chew")],
  moth: [moth()],
  snail: [snail(0), snail(1), snail(0, true)],
  frog: [frog(false), frog(true)],
  pincer: [pincer(0, false), pincer(1, false), pincer(0, true), pincer(1, true)],
};

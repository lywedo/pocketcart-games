// Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
// Tansy as a live solid, grown from her drawings in tansy.mjs: seen from the side she is that drawing, pixel for pixel.
// x is her left, y the way she faces, z up. Column 8 of a drawing is y 0, its last row is z 0.

import { solid } from "../tools/stack-shapes.mjs";
import { lines } from "./rows.mjs";
import { bare } from "./solid-parts.mjs";
import { pictures } from "./tansy.mjs";

const INK = "#";
const MIDDLE = 8;
const ROOM = [18, 26, 26];
const drawing = (name) => pictures.find((picture) => picture.name === name);

const oval = (v, half) => Math.sqrt(Math.max(0, 1 - (v / half) ** 2));
const boxy = (v, half) => Math.max(0, 1 - (v / half) ** 4) ** 0.25;

/** How many rows of the drawing are the crown, the brim, the head, and the body above the legs. */
const UPRIGHT = { crown: 5, brim: 2, head: 4, body: 7 };
const ARM_TO = 4;
/** Her braid is so thin that it is all rim: its middle must be put back. It hangs in the columns before this one. */
const BRAID_TO = 6;
const FACE = [-2, 1];

/**
 * Grows the drawing to both sides. `eyes`: "side" as drawn, "front" on her face instead, "shut" there and as drawn.
 * `near`: the side of the leg that the drawing shows in front, 1 or -1. */
function grown(art, { rows: { crown, brim, head, body } = UPRIGHT, eyes = "front", near = -1, armTo = ARM_TO } = {}) {
  const rows = bare(art);
  const first = lines(art).findIndex((row) => /[^.]/.test(row));
  const made = solid(...ROOM);
  const [headAt, bodyAt, legsAt] = [first + crown + brim, first + crown + brim + head, first + crown + brim + head + body];
  const paint = (x, y, z, ink) => made.set(x + ROOM[0] / 2, y + ROOM[1] / 2, z, ink.charCodeAt(0));

  rows.forEach((row, line) => {
    const z = rows.length - 1 - line;
    const used = row.flatMap((ch, x) => (ch === "." ? [] : [x]));
    const span = (from, to) => {
      const cells = used.filter((x) => x >= from && x <= to);
      return { middle: (Math.min(...cells) + Math.max(...cells)) / 2, half: (Math.max(...cells) - Math.min(...cells) + 1.4) / 2 };
    };
    const groups = [];
    for (const x of used) {
      if (groups.at(-1)?.at(-1) === x - 1) groups.at(-1).push(x);
      else groups.push([x]);
    }

    row.forEach((ch, x) => {
      if (ch === ".") return;
      const y = x - MIDDLE;
      const fill = (from, to, ink = ch) => {
        for (let side = Math.round(from); side < Math.round(to); side++) paint(side, y, z, ink);
      };
      const both = (half, ink) => fill(-half, half, ink);
      if (line < first + crown) {
        const { middle, half } = span(5, 15);
        if (x < 5) both(1);
        else both(Math.max(1, 3.4 * oval(x - middle, half)));
      } else if (line < headAt) {
        const { middle, half } = span(0, 15);
        both(Math.max(1, (ch === INK ? 4.2 : 7.2) * oval(x - middle, half)));
      } else if (line < bodyAt) {
        const [from] = groups.at(-1);
        if (x < from) return both(1);
        const { middle, half } = span(from, 15);
        const wide = Math.max(2, 4.4 * boxy(x - middle, half + 0.6));
        const eye = ch === INK && row[x - 1] === "s" && row[x + 1] === "s";
        both(wide, eye && eyes === "front" ? "s" : ch);
      } else if (line < legsAt) {
        const { middle, half } = span(armTo + 1, 15);
        if (x <= armTo) {
          fill(-5, -3);
          fill(3, 5);
          if (x > 2) both(3, "y");
        } else if (x > 11) both(2);
        else {
          const wide = Math.max(2, 4.2 * boxy(x - middle, half + 0.6));
          both(wide, ch === INK ? "y" : ch);
          if (ch === INK) {
            fill(-wide, -wide + 1);
            fill(wide - 1, wide);
          }
        }
      } else if (groups.length > 1) {
        const side = groups.findIndex((group) => group.includes(x)) >= groups.length / 2 ? near : -near;
        fill(side > 0 ? 1 : -4, side > 0 ? 4 : -1);
      } else both(4);
    });
  });

  const raw = lines(art);
  const inked = (x, y) => raw[y]?.[x] === INK;
  raw.slice(0, bodyAt).forEach((row, line) => {
    for (let x = 1; x < BRAID_TO; x++) {
      const near4 = [inked(x - 1, line), inked(x + 1, line), inked(x, line - 1), inked(x, line + 1)].filter(Boolean).length;
      if (line < headAt || !inked(x, line) || rows[line][x] !== "." || near4 < 3) continue;
      for (const side of [-1, 0]) paint(side, x - MIDDLE, rows.length - 1 - line, INK);
    }
  });

  if (eyes !== "side") {
    const [from, to] = eyes === "shut" ? [3, 4] : head === 3 ? [0, 2] : [1, 3];
    for (let line = headAt + from; line < headAt + to; line++) {
      const z = rows.length - 1 - line;
      for (const x of eyes === "shut" ? [-3, -2, 1, 2] : FACE) {
        for (let y = ROOM[1] - 1; y >= 0; y--) {
          if (!made.get(x + ROOM[0] / 2, y, z)) continue;
          made.set(x + ROOM[0] / 2, y, z, "k".charCodeAt(0));
          break;
        }
      }
    }
  }
  return made;
}

/** Grows a drawing that looks at you, whose columns are x: `hands` tells that her arms are up. */
function facing(art, { hands = false, eyes = "open" } = {}) {
  const rows = bare(art);
  const made = solid(...ROOM);
  const lift = 24 - rows.length;
  const [headAt, bodyAt, hemAt] = [7, 11, 18];
  rows.forEach((row, line) => {
    const z = rows.length - 1 - line + lift;
    row.forEach((ch, column) => {
      if (ch === ".") return;
      const x = column - MIDDLE;
      const middle = x + 0.5;
      const fill = (from, to, ink = ch) => {
        for (let y = Math.round(from); y < Math.round(to); y++) made.set(x + ROOM[0] / 2, y + ROOM[1] / 2, z, ink.charCodeAt(0));
      };
      const arm = hands && line >= headAt && Math.abs(middle) > 5;
      if (arm) fill(-1, 1);
      else if (line < headAt - 2) fill(-3.4 * oval(middle, 4), 3.4 * oval(middle, 4));
      else if (line < headAt) fill(-6.8 * oval(middle, 7.4), 6.8 * oval(middle, 7.4));
      else if (line < bodyAt) {
        const deep = Math.max(2, 4.8 * boxy(middle, 4.8));
        const shut = eyes === "shut" && ch === INK && line === headAt + 1;
        fill(-deep, 0, "k");
        fill(0, deep, "s");
        if (ch === INK && !shut) fill(deep - 1, deep);
      } else if (line < hemAt + 1) {
        const deep = Math.max(1, 3.4 * boxy(middle, 5));
        fill(-deep, deep, ch === "s" && line < hemAt - 3 && line > bodyAt ? "y" : ch);
        if (ch === "s") fill(deep - 1, deep);
      } else fill(-1.4, line > 20 ? 3 : 1.4);
    });
  });
  return made;
}

/** The ball of the somersault: the drawing's round about its middle. */
function balled(art) {
  const rows = bare(art);
  const made = solid(18, 26, 16);
  rows.forEach((row, line) => row.forEach((ch, column) => {
    if (ch === ".") return;
    const [y, up] = [column - MIDDLE, 7.5 - line];
    const half = Math.max(1.4, 6.4 * oval(Math.hypot(y + 0.5, up), 8.4));
    for (let x = Math.round(-half); x < Math.round(half); x++) made.set(x + 9, y + 13, rows.length - 1 - line, ch.charCodeAt(0));
  }));
  return made;
}

/** The popper of an ARM_ drawing: `bell` tells which of its cells are the bell, and it starts at column `from`. */
function popper(name, { bell, from = 0, sleeve = false }) {
  const made = solid(8, 44, 34);
  const { layers } = drawing(name);
  layers.slice(0, sleeve ? 2 : 1).forEach(({ art, x: left, y: top }, layer) => {
    bare(art).forEach((row, line) => row.forEach((ch, column) => {
      if (ch === "." || column < from) return;
      const half = layer === 0 && bell(column, line) ? 2 : 1;
      const paint = (layer ? "o" : ch).charCodeAt(0);
      for (let x = -half; x < half; x++) made.set(x + 4, left + column + 22, -1 - top - line, paint);
    }));
  });
  return made;
}

const LEVEL = { bell: (x) => x > 4, from: 1 };   // with its outline as wide as one sprite
const BODIES = ["STAND_1", "STAND_2", "RUN_1", "RUN_2", "RUN_3", "RUN_4", "RUN_5", "RUN_6", "JUMP", "FALL", "LAND"];
const body = (eyes) => (name, i) => grown(drawing(name).art, { eyes, near: i > 4 ? 1 : -1 });
const DUCKED = { rows: { crown: 4, brim: 2, head: 3, body: 5 } };
const [duck] = drawing("DUCK").layers.slice(1).map(({ art }) => art);
const hurt = grown(drawing("HURT").art, { rows: { crown: 3, brim: 2, head: 7, body: 7 }, eyes: "shut" });
const cheer = [drawing("CHEER_1").art, drawing("CHEER_2").layers[0].art].map((art) => facing(art, { hands: true }));

/** Eleven bodies near the side view, the same with a face to the front, then the poses that solids.s names. */
export const tansy = {
  name: "tansy",
  poses: [
    ...BODIES.map(body("side")),
    ...BODIES.map(body("front")),
    grown(duck, { ...DUCKED, eyes: "side" }),
    grown(duck, DUCKED),
    hurt,
    facing(drawing("TURN").art),
    facing(drawing("TURN").art, { eyes: "shut" }),
    ...cheer,
  ],
  outline: 1, light: "front", tilt: 0.2, shadows: false, pivot: 11,
  inks: { y: 2, s: 3, k: 1, "#": 1 }, colours: [0x0f, 0x28, 0x26],
};
export const tansyRolls = {
  name: "tansy-rolls", solid: balled(drawing("TUMBLE").layers[0].art), tumbles: true,
  outline: 1, light: "front", tilt: 0.2, shadows: false, pivot: 8,
  inks: tansy.inks, colours: tansy.colours,
};
export const tansyPopper = {
  name: "tansy-popper",
  poses: [
    popper("ARM_FWD", LEVEL),
    popper("ARM_UP", { bell: (x, y) => y < 3, sleeve: true }),
    popper("ARM_DIAG", { bell: (x, y) => x - y > 1 }),
    popper("ARM_DOWN", { bell: (x, y) => y > 4 }),
    popper("DUCK", LEVEL),
  ],
  outline: 1, light: "front", tilt: 0.2, shadows: false, pivot: 11,
  inks: { o: 2, w: 3, "#": 1 }, colours: [0x0f, 0x27, 0x30],
};

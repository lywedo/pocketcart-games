// Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
// Old Flatfoot as live background, grown from its drawings in room-1.mjs: its body above, its two drums below.
// Each is in a box of 64 by 32 that it fills. An ink is a drawing's own colour, 1 to 3, in the palette under the box.

import { solid } from "../tools/stack-shapes.mjs";
import { disc, grid } from "./bg-lib.mjs";
import { carriage, drum } from "./room-1.mjs";

const [WIDE, HIGH, DEEP] = [64, 32, 22];
const HALF = WIDE / 2;
const BACK = -8;

/** Its ends draw in towards BACK, or a turn would push the far corners out of the box. */
function grown(pic, front, side) {
  const made = solid(WIDE, DEEP, HIGH);
  for (let y = 0; y < HIGH; y++) {
    for (let x = 0; x < WIDE; x++) {
      const ink = pic.get(x, y);
      if (!ink) continue;
      const near = front(x, y);
      const out = Math.abs(x + 0.5 - HALF);
      for (let at = BACK; at <= near; at++) {
        if (out > HALF + Math.min(0, at) / 5) continue;
        made.set(x, at + DEEP / 2, HIGH - 1 - y, `${at > near - 2 ? ink : side(x, y, at)}`.charCodeAt(0));
      }
    }
  }
  return made;
}

/* ---- The body ---- */

const DIAL = [32, 24];
const HOURS = 8;
const [RING, FACE] = [7, 5.6];
const CRACK = grid(`
  1........
  .1.......
  .11..1...
  ...11....
  ...1.....
  ..1......
  ..1......
`);
/** What a torn lamp box shows: its spring. */
const SPRING = grid(`
  1111111111
  1131111311
  1313113131
  3111331113
  1131113111
  1313131311
  3111311131
  1111111111
  1111111111
`);
const MISSING = [[17, 22], [41, 46]];

function clocked(hour, broken) {
  const pic = carriage();
  const [x, y] = DIAL;
  const turn = (hour * Math.PI * 2) / HOURS;
  const hand = (angle, long) => pic.line(x, y, Math.round(x + Math.sin(angle) * long), Math.round(y - Math.cos(angle) * long), 1);
  pic.fill(disc(x, y, FACE), 3);
  for (const [dx, dy] of [[-4, 0], [0, -4], [4, 0], [0, 4]]) pic.set(x + dx, y + dy, 1);
  hand(turn, 4);
  hand(2.4, 2);
  if (!broken) return pic;
  pic.stamp(x - 4, y - 4, CRACK).stamp(3, 19, SPRING);
  for (const [from, to] of MISSING) {
    for (let at = from; at < to; at++) {
      for (let down = 11; down < 16; down++) pic.set(at, down, at === from || at === to - 1 || down === 11 ? 1 : 0);
    }
  }
  return pic;
}

const LIP = 2;
const VALANCE = 16;
function bodyFront(x, y) {
  if (y < LIP) return 1;
  if (y < VALANCE) return 0;
  const [dx, dy] = [x - DIAL[0], y - DIAL[1]];
  const far = Math.hypot(dx, dy);
  if (far <= RING) return far <= FACE ? 3 : 4;
  const out = Math.abs(x + 0.5 - HALF);
  if (out > 16) return Math.abs(out - 24) + Math.abs(y - 23.5) < 6.5 ? 1 : 0;
  return Math.round(Math.sqrt(64 - (y - 23.5) ** 2) * 0.6 - 5);
}
const bodySide = (x, y) => (y < 1 ? 3 : y < 7 ? 2 : 1);
const body = (hour, broken) => grown(clocked(hour, broken), bodyFront, bodySide);

const LOOK = { outline: 0, light: "front", tilt: 0.2, shadows: false, inks: { 1: 1, 2: 2, 3: 3 } };
const hours = Array.from({ length: HOURS }, (_, i) => i);
export const cartBody = {
  name: "cart-body", ...LOOK, pivot: 0, colours: [0x05, 0x16, 0x28],
  poses: [...hours.map((i) => body(i, false)), ...hours.map((i) => body(i, true))],
};

/* ---- The drums ---- stone, with an old face worn into each; the iron lugs go round it */

const STEPS = 4;
const LUGS = 10;
const [IRON, STONE] = [14.6, 11.4];
const fromMiddle = (x, y) => [(x % 32) - 15.5, y - 15];
const DENT = [26, 4];
const BROKEN_FACE = grid(`
  ...................1..
  .................11...
  ................1.....
  .......1........1.....
  ......1..........1....
  ......1...............
  .....1................
  ....1.1...............
  .......1..............
  .......1..............
`);

function pairOf(frame, broken) {
  const one = drum(frame);
  if (broken) {
    one.stamp(5, 4, BROKEN_FACE).stamp(4, 18, BROKEN_FACE.slice(3), { flip: true });
    for (let y = 0; y < 32; y++) {
      for (let x = 0; x < 32; x++) if (Math.hypot(x - DENT[0], y - DENT[1]) < 4.4) one.set(x, y, 0);
    }
  }
  return { get: (x, y) => one.get(x % 32, y) };
}
const lug = (frame) => (x, y) => {
  const [dx, dy] = fromMiddle(x, y);
  return (((Math.atan2(dy, dx) * LUGS) / (Math.PI * 2) + LUGS + frame / STEPS) % 1) * 4 < 1 ? 1 : 2;
};
function drumFront(x, y) {
  const far = Math.hypot(...fromMiddle(x, y));
  return far > IRON ? 0 : far > STONE ? 1 : far > STONE - 1.4 ? -1 : 0;
}
const drums = (frame, broken) => grown(pairOf(frame, broken), drumFront, lug(frame));
const frames = Array.from({ length: STEPS }, (_, i) => i);
export const cartDrums = {
  name: "cart-drums", ...LOOK, pivot: 0, colours: [0x0c, 0x21, 0x30],
  poses: [...frames.map((i) => drums(i, false)), ...frames.map((i) => drums(i, true))],
};

// Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
// The title's solids: the great lantern with a fist on both sides, its ring and tassel, sky lanterns, a striking fist.

import { GOLD, HAND, PAPER } from "./live-places.mjs";
import { around, ball, paint, part, shape, solid } from "./solid-lib.mjs";

// All parts of the great lantern turn about the same point, this high above the line they stand on.
const HIGH = 110;
const WIDE = 82;
// The paper looks the same after one fold, so its pictures repeat after a sixteenth of a turn.
const GORES = 16;
const REACH = 40;
const HALF = 28.5;
const MIDDLE = HIGH - 38;
const [FOOT, CAP] = [MIDDLE - HALF, MIDDLE + HALF];

const girth = (z) => REACH * Math.max(0, 1 - Math.abs((z - MIDDLE) / (HALF + 0.8)) ** 2.7) ** 0.5;
/** The paper stands out between two ribs. */
const swell = (angle) => 1.6 * (1 - Math.abs(2 * part(angle, GORES)[1] - 1) ** 2.5);

const inRound = (u, v, { x, y, wide, high, corner }) => {
  const dx = Math.max(0, Math.abs(u - x) - wide / 2 + corner);
  const dy = Math.max(0, Math.abs(v - y) - high / 2 + corner);
  return Math.hypot(dx, dy) - corner;
};
// From the fist's middle, right and up. The first that holds a point wins.
const FINGERS = [-15, -5, 5, 15].map((x, i) => ({ x, y: 9 - (i === 0 ? 1.5 : i === 3 ? 2.5 : 0), wide: 10, high: 18, corner: 4.2 }));
const THUMB = { x: -7, y: -3, wide: 31, high: 11, corner: 5.4 };
const PALM = { x: 0, y: -5, wide: 40, high: 21, corner: 8 };
const WRIST = { x: -1, y: -16.6, wide: 27, high: 8, corner: 1 };

function fist(u, v) {
  const thumb = inRound(u, v, THUMB);
  if (thumb < -0.8) return "c";
  // The thumb grows out of the hand on the left: its lower edge ends before it gets there.
  if (thumb < 0.7 && (v > -3 || u > -12)) return "x";
  for (const finger of FINGERS) {
    const off = inRound(u, v, finger);
    if (off < -0.9) return u > finger.x + 2.6 ? "s" : "c";
    if (off < 0 && v > -1) return "x";
  }
  if (inRound(u, v, PALM) < 0) return u > 13 || v < -13 ? "s" : "c";
  if (inRound(u, v, WRIST) < 0) return v > -16.6 ? "x" : u > 6 ? "s" : "c";
  return null;
}
const nearFist = (u, v) => [[1.6, 0], [-1.6, 0], [0, 1.6], [0, -1.6]].some(([du, dv]) => fist(u + du, v + dv));

const painted = (angle, z) => {
  const [u, v] = [angle * REACH * 1.08, (z - MIDDLE - 0.5) * 1.08];
  return fist(u, v) ?? (nearFist(u, v) ? "x" : null);
};

/** The painted fist alone, on a wedge of the lantern that is never seen but hides what lies behind it. */
function emblem() {
  const s = solid(WIDE, WIDE, HIGH);
  return shape(s, (x, y, z) => {
    const angle = Math.atan2(x, y);
    const out = Math.hypot(x, y);
    if (y < 0 || Math.abs(angle) > 0.56 || Math.abs(z - MIDDLE) > 23 || out > girth(z) + 0.6) return null;
    return (out > girth(z) - 2 && painted(angle, z)) || "o";
  });
}

function paper(x, y, z) {
  const [, along] = part(Math.atan2(x, y), GORES);
  const across = girth(z) * (2 * Math.PI / GORES);
  if (Math.min(along, 1 - along) * across < 0.8) return "k";
  // Where the flame shines through each fold, down to where its wax makes the paper dark.
  return Math.abs(along - 0.5) < 0.27 && z > FOOT + 9 && z < CAP - 3 ? "h" : "r";
}

/** `lit`: with a fist on both sides, for the moment of the punch, when the sprites are needed elsewhere. */
function body(lit) {
  const s = solid(WIDE, WIDE, HIGH);
  shape(s, (x, y, z) => {
    if (z < FOOT || z > CAP) return null;
    return Math.hypot(x, y) <= girth(z) + swell(Math.atan2(x, y)) - 1.6 ? "r" : null;
  });
  paint(s, (x, y, z) => {
    if (Math.hypot(x, y) < girth(z) - 4) return null;
    const half = (around(Math.atan2(x, y) + Math.PI / 2) % Math.PI) - Math.PI / 2;
    return (lit && painted(half, z)) || paper(x, y, z);
  });
  return s;
}

/** The cap: a dark edge, a fluted rim, a groove, a dome. */
function cap() {
  const s = solid(32, 32, HIGH);
  const rim = Math.round(CAP) - 4;
  s.lathe(rim, [29, 30, 30, 30, 28, 23, 23, 21, 18, 12], "g");
  return paint(s, (x, y, z) => {
    const up = Math.floor(z - rim);
    if (up === 0 || up === 5) return "k";
    return up < 4 ? (part(Math.atan2(x, y), GORES)[1] < 0.55 ? "b" : "t") : null;
  });
}

/** What hangs above and below the paper: the ring on its cord, the foot, a bead and a tassel. */
function ring() {
  const s = solid(12, 6, HIGH);
  const at = Math.round(CAP) + 9.5;
  shape(s, (x, y, z) => (Math.abs(y) < 1.6 && Math.abs(Math.hypot(x, z - at) - 3.6) < 1.3 ? "g" : null));
  s.box(Math.round(at) + 3, HIGH - Math.round(at) - 3, 2, 2, "t");
  return s;
}

function tassel() {
  const s = solid(30, 30, HIGH);
  const foot = Math.round(FOOT) - 2;
  s.lathe(foot - 5, [18, 22, 26, 26, 23, 24, 25, 25], "g");
  paint(s, (x, y, z) => {
    const up = Math.floor(z - foot + 5);
    if (up === 1 || up === 4) return "k";
    return up > 4 || up === 2 || up === 3 ? (part(Math.atan2(x, y), GORES)[1] < 0.55 ? "b" : "t") : null;
  });
  ball(s, foot - 9, 11, 11, 7, "b");
  s.lathe(foot - 30, Array.from({ length: 20 }, (_, i) => 14 - i * 0.25), "t");
  paint(s, (x, y, z, was) => {
    if (was !== "t" || z > foot - 10) return null;
    const [n, along] = part(Math.atan2(x, y), GORES);
    if (z < foot - 28 + (n * 5) % 3) return ".";
    return along < 0.3 ? "k" : "b";
  });
  s.lathe(foot - 12, [11, 11], "k");
  // The paper in front of the foot's back half: not drawn, but it hides what is behind it.
  return shape(s, (x, y, z) => (z >= foot + 3 && Math.hypot(x, y) <= girth(z) ? "o" : null), foot + 3, foot + 9);
}

/** A paper bag with a flame under it; the light comes up through the paper. */
function rising() {
  const s = solid(16, 16, 24);
  s.lathe(4, [11, 12, 12, 13, 13, 14, 14, 15, 15, 15, 15, 15, 15, 14, 13, 11, 8, 4], "p");
  paint(s, (x, y, z) => {
    if (z < 5) return "k";
    const [, along] = part(Math.atan2(x, y) + 0.4, 4);
    const fold = Math.min(along, 1 - along) < 0.05;
    if (z < 9) return fold ? "p" : "f";
    if (z < 14) return fold ? "k" : "h";
    return fold ? "k" : z < 18 ? "p" : "d";
  });
  s.lathe(1, [2, 4, 4], "f");
  return s.lathe(0, [2], "k");
}

/** Bao's own right hand, seen from his side: knuckles to the right, a red band round the wrist. */
function strike() {
  const s = solid(34, 22, 22);
  const inBox = (x, y, z, [cx, cy, cz], [wx, wy, wz], corner) => Math.hypot(
    Math.max(0, Math.abs(x - cx) - wx / 2 + corner), Math.max(0, Math.abs(y - cy) - wy / 2 + corner),
    Math.max(0, Math.abs(z - cz) - wz / 2 + corner)) <= corner;
  shape(s, (x, y, z) => {
    if (x < -5) return Math.hypot(y, z - 10) <= 5.6 ? "c" : null;
    if (inBox(x, y, z, [3, 0, 10.5], [18, 17, 18], 6)) return "c";
    for (let n = 0; n < 4; n++) if (inBox(x, y, z, [10.5, -6.6 + n * 4.4, 11.5 - Math.abs(n - 1.5)], [11, 4.4, 15], 2)) return "c";
    return inBox(x, y, z, [6, 8, 7], [16, 5, 6], 2.5) ? "c" : null;
  });
  paint(s, (x, y, z) => {
    if (x < -5 && x > -13) return x < -11.6 || x > -6.4 ? "w" : "r";
    if (x > 5 && [-4.4, 0, 4.4].some((at) => Math.abs(y - at) < 0.7)) return "k";
    if (y > 4.5 && Math.abs(z - 10.6) < 0.6 && x > -2 && x < 14) return "k";
    return y > 4.5 && Math.abs(x - 14) < 0.6 && z > 3 && z < 10 ? "k" : null;
  });
  return s;
}

// It turns about its top like a hanging thing, but stands on a line HIGH below: a box cannot name a line above itself.
const GREAT = { pivot: HIGH, tilt: 0.2, light: "left", seams: false };
const METAL = { g: [1, 2, 3], b: [2, 3, 3], t: [1, 2, 3], k: 1 };
// The flame inside: the folds glow on the shaded side too.
const FOLDS = { r: [1, 2, 2], h: [2, 3, 3], k: 1 };

export const TITLE_SOLIDS = [
  { name: "great", solid: body(false), ...GREAT, round: "rh", colours: PAPER, inks: FOLDS },
  {
    name: "great-lit", solid: body(true), ...GREAT, round: "rhcs", colours: PAPER,
    inks: { ...FOLDS, c: [2, 3, 3], s: [2, 2, 3], x: 1 },
  },
  {
    name: "emblem", solid: emblem(), ...GREAT, round: "cs", second: "csx", colours: PAPER, colours2: HAND,
    inks: { c: [2, 3, 3], s: [1, 2, 3], x: 1, o: 1 },
  },
  { name: "cap", solid: cap(), ...GREAT, round: "gbt", inks: METAL, colours: GOLD },
  { name: "ring", solid: ring(), ...GREAT, round: "g", inks: { g: METAL.g, t: METAL.t }, colours: GOLD },
  {
    name: "tassel", solid: tassel(), ...GREAT, pivot: Math.round(FOOT), round: "g", second: "gbtk", colours: PAPER, colours2: GOLD,
    inks: { ...METAL, o: 1 },
  },
  {
    name: "rising", solid: rising(), tilt: 0.25, light: "left", inks: { f: 3, h: [2, 3, 3], p: [1, 2, 3], d: [1, 1, 2], k: 1 }, round: "phd",
    size: [56, 128], colours: GOLD, most: { sprites: 8, line: 3 },
  },
  {
    name: "strike", solid: strike(), tilt: 0.25, light: "left", inks: { c: [2, 3, 3], r: [1, 1, 2], w: [2, 3, 3], k: 1 }, round: "cr",
    outline: 1, colours: HAND, most: { sprites: 24, line: 5 },
  },
];

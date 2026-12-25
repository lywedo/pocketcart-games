// Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
// What is thrown, broken and picked up in a fight. All of it wears the effects' palette: red, yellow, white.

import { bar, paint, part, shape, solid } from "./solid-lib.mjs";

export const FX = [0x16, 0x28, 0x30];
const all = (n, thick) => new Array(n).fill(thick);

const pin = bar(solid(20, 8, 8), 4, [4, 4, 3, 3, ...all(12, 7), 3, 3, 4, 4], (at) => (at < 4 || at > 15 ? "y" : at === 4 || at === 15 ? "k" : "w"));

function pan() {
  const s = solid(28, 18, 5);
  const x = 4;
  s.lathe(0, [12, 14], "i", { x });
  s.lathe(2, [16, 17, 17], "i", { x });
  s.lathe(2, [13, 14, 14], ".", { x });
  s.lathe(2, [12], "i", { x });
  paint(s, (px, py, z) => {
    const r = Math.hypot(px - x, py);
    if (z > 4 && r > 7) return "y";
    return z < 3 && z > 2 && r > 2.5 && r < 4 ? "g" : null;
  });
  return bar(s, 3, [...all(6, 3), ...all(5, 2.4)], (at) => (at < 6 ? "h" : "i"), { x: -9 });
}

// The same two in a hand: they stand on their grip and turn about it.
const PIN_WIDE = [4, 4, 3, 3, ...all(12, 7), 3, 3, 4, 4];
const pinHeld = shape(solid(8, 8, 20), (x, y, z) => {
  const at = Math.floor(z);
  if (2 * Math.hypot(x, y) > PIN_WIDE[at]) return null;
  return at < 4 || at > 15 ? "y" : at === 4 || at === 15 ? "k" : "w";
});
const panHeld = shape(solid(18, 6, 28), (x, y, z) => {
  if (z < 12) return Math.hypot(x, y) < 1.6 ? (z < 6 ? "h" : "i") : null;
  const r = Math.hypot(x, z - 19.5);
  if (r > 8.4) return null;
  if (y > 1) return r > 6.9 ? "y" : null;
  return y > -1 ? (r > 5.8 || r < 1.6 ? "i" : "d") : r < 7.4 ? "i" : null;
});

/** Six boards nailed to a frame, with a cross on every side. */
function crate() {
  const n = 12;
  const edge = (a) => a < 2 || a > n - 2;
  return shape(solid(n, n, n), (x, y, z) => {
    const c = [x + n / 2, y + n / 2, z];
    const flat = c.findIndex((v) => v < 1 || v > n - 1);
    if (flat < 0) return "k";
    const [a, b] = c.filter((_, i) => i !== flat);
    if (edge(a) || edge(b)) return "w";
    return Math.abs(a - b) < 1.5 || Math.abs(a + b - n) < 1.5 ? "y" : "k";
  });
}

/** The festival's lantern that goes off: four panes between gold ribs, with a hot spot in each. */
function bomb() {
  const s = solid(14, 14, 18);
  const width = (z) => 13.6 * Math.max(0, 1 - Math.abs((z - 9) / 5.6) ** 2.3) ** 0.5;
  shape(s, (x, y, z) => (2 * Math.hypot(x, y) <= width(z) ? "r" : null));
  s.lathe(0, [2, 3, 3], "y").lathe(3, [6, 7], "y").lathe(13, [7, 6], "y");
  paint(s, (x, y, z, was) => {
    if (was !== "r") return null;
    const [, along] = part(Math.atan2(x, y), 4);
    if (along < 0.2) return "y";
    return Math.hypot((along - 0.6) * 8, z - 9) < 2.2 ? "w" : null;
  });
  return s.lathe(15, [2, 3, 2], "w");
}

/** The wave a slam sends over the ground: one tall flame, then a burning ring with six tongues that opens and sinks. */
function shock(age) {
  const [foot, lean, tall, thick, ring] = [[5.5, 1.5, 9, 2.2, 0], [10.4, 1.6, 10, 2.6, 2], [13, 1.2, 8.5, 2.8, 2]][age];
  const flame = (off, t, wide) => t <= 1 && off <= wide * (1 - t) ** 0.8 * Math.min(1, 0.7 + 2 * t);
  const tone = (t) => (t > 0.72 ? "r" : t > 0.36 ? "y" : "w");
  return shape(solid(34, 34, 20), (x, y, z) => {
    const r = Math.hypot(x, y);
    if (!age && flame(r, z / 20, 4.4)) return tone(z / 20);
    if (z < ring && Math.abs(r - foot) <= 1.5) return y > 0 ? "w" : "y";
    const [n, along] = part(Math.atan2(x, y), 6);
    const t = z / (tall * (n & 1 ? 0.75 : 1));
    const middle = foot + lean * t * t;
    return flame(Math.hypot(r - middle, (along - 0.5) * (Math.PI / 3) * middle), t, thick) ? tone(t) : null;
  });
}

const WOOD = { w: [2, 3, 3], y: [2, 2, 3], k: 1 };
const THING = { tumbles: true, light: "left", colours: FX };

export const PROP_SOLIDS = [
  { name: "pin", solid: pin, ...THING, tilt: 0.35, inks: WOOD, round: "wy", outline: 1, most: { sprites: 9, line: 4 } },
  { name: "pan", solid: pan(), ...THING, tilt: 0.45, inks: { i: [1, 1, 2], y: [2, 2, 3], g: 2, h: [2, 2, 3] }, seams: false, outline: 1, most: { sprites: 14, line: 5 } },
  { name: "pin-held", solid: pinHeld, ...THING, pivot: 3, tilt: 0.2, inks: WOOD, round: "wy", outline: 1 },
  { name: "pan-held", solid: panHeld, ...THING, pivot: 3, tilt: 0.2, inks: { i: [1, 1, 2], y: [2, 3, 3], d: [1, 2, 2], h: [2, 2, 3] }, seams: false, outline: 1 },
  { name: "crate", solid: crate(), ...THING, tilt: 0.3, inks: WOOD, outline: 1, seams: false, most: { sprites: 12, line: 4 } },
  { name: "bomb", solid: bomb(), ...THING, tilt: 0.2, inks: { r: 1, y: 2, w: 3 }, seams: false, most: { sprites: 9, line: 3 } },
  { name: "shock", poses: [0, 1, 2].map(shock), light: "left", colours: FX, tilt: 0.25, inks: { r: 1, y: 2, w: 3 }, seams: false, shadows: false, most: { sprites: 8, line: 4 } },
];

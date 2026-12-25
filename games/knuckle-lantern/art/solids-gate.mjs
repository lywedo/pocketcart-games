// Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
// The Golden Wok's solids: its sign with the fire, its stone lions, and the lantern it took.

import { around, ball, bar, paint, shape, solid } from "./solid-lib.mjs";

const HOUSE = [0x06, 0x16, 0x28];
const JADE = [0x0b, 0x1b, 0x28];
const PAPER = [0x07, 0x17, 0x28];

/** Tongues of fire over a round bed, `wide` across. They lick upward from pose to pose. */
function fire(s, z, wide, high, pose) {
  for (let n = 0; n < 6; n++) {
    const angle = n * 1.257;
    const out = n ? wide / 2 - 7 : 0;
    const tall = high * (n ? 0.58 + 0.24 * Math.sin(n * 2.5 + pose * 2.1) : 0.92 + 0.08 * Math.sin(pose * 2.1));
    const [ax, ay] = [Math.cos(angle) * out, Math.sin(angle) * out];
    const [lean, turn] = [Math.sin(n * 2.7 + pose * 2.1) * 2.6, n * 1.9 + pose * 2.1];
    shape(s, (x, y, up) => {
      const t = (up - z) / tall;
      if (t < 0 || t > 1) return null;
      const r = Math.hypot(x - ax - lean * t * t, y - ay - Math.cos(turn) * t);
      const reach = (n ? 3.9 : 5) * Math.min(1, 0.72 + t) * (1 - t) ** 0.62;
      return r > reach ? null : t > 0.66 + 0.1 * Math.sin(turn) || t < 0.16 ? "f" : "h";
    });
  }
  return s;
}

/** The house's sign: a gilt wok, two ears, a long handle, and the fire it never puts out. */
function wokSign(pose) {
  const s = solid(40, 28, 32);
  fire(s, 9, 24, 21, pose);
  shape(s, (x, y, z) => {
    const r = Math.hypot(x, y);
    const deep = 13 * Math.sqrt(Math.max(0, z / 12));
    if (z > 12 || r > deep) return null;
    if (z > 10.6) return r > deep - 2 ? "y" : "k";
    return "g";
  });
  bar(s, 11, new Array(9).fill(3), "k", { x: 16 });
  for (const y of [-3, 3]) s.box(10, 2, 3, 1, "k", { x: -14, y });
  s.box(10, 2, 1, 6, "k", { x: -15 });
  return s;
}

/** A guardian lion's head. The lowest eight lines stand before the plinth, whose palette has red for green. */
function lion(open) {
  const s = solid(30, 20, 22);
  // Curls round the face, each with a dark gap behind it and a gold eye in it.
  for (const n of [0, 6, 2, 4, 1, 5, 3]) {
    const angle = (n - 3) * 0.68;
    const at = { x: Math.sin(angle) * 10.6, y: n & 1 ? -1 : -3 };
    const z = 11 + Math.cos(angle) * 5;
    ball(s, z - 4.8, 9.6, 8, 9.6, "k", { x: at.x, y: at.y - 1 });
    ball(s, z - 4, 8, 8, 8, "c", at);
    ball(s, z - 1.2, 2.8, 3, 2.8, "g", { x: at.x * 1.12, y: at.y + 3.4 });
  }
  ball(s, 4, 19.4, 15, 14.6, "k");
  ball(s, 5, 17.6, 17, 13, "c", { y: 1 });
  s.ellipse(6, 4, 17, 17, "c", { y: 1 });
  // The mouth: a dark cave between two rows of gold teeth, and a red beard that hangs from the jaw.
  const drop = open * 1.5;
  s.ellipse(4 - drop, 2 + drop, 14, 15, "k", { y: 1.6 });
  s.ellipse(1.6 - drop, 2, 15, 16, "c", { y: 1.6 });
  for (let n = -2; n <= 2; n++) {
    const at = { x: n * 3, y: 9 - Math.abs(n) * 0.8 };
    s.box(6, 2, 2, 2, "g", at);
    if (n & 1) s.box(Math.round(3 - drop), 2, 2, 2, "g", at);
  }
  for (const x of [-5, 5]) {
    ball(s, 10.4, 7.6, 6, 7.4, "k", { x, y: 6.4 });
    ball(s, 11.4, 6, 5.4, 5, "g", { x, y: 7.6 });
    s.box(13, 2, 2, 3, "k", { x: x * 0.9, y: 9.4 });
    for (let i = 0; i < 4; i++) s.box(17 + (i >> 1), 1.6, 2, 4, "g", { x: Math.sign(x) * (2.6 + i * 1.8), y: 7 - i * 0.5 });
  }
  ball(s, 8, 7, 5, 4.4, "c", { y: 9.4 });
  return s.box(10, 1, 6, 3, "g", { y: 10.6 }).box(9, 1, 4, 3, "g", { y: 10.6 });
}

/** Bao's own lantern, where the thieves hung it: plain paper on hoops, two patches, a worn tassel. */
function stolen() {
  const s = solid(22, 22, 22);
  const width = (z) => 21.6 * Math.max(0, 1 - Math.abs((z - 11.5) / 8.4) ** 2.6) ** 0.5;
  shape(s, (x, y, z) => (2 * Math.hypot(x, y) <= width(z) ? "p" : null));
  s.lathe(18, [15], "w").lathe(19, [10, 8, 4], "p");
  s.lathe(0, [4, 4, 4, 8], "w");
  return paint(s, (x, y, z, was) => {
    if (z < 3) return x > 0 === y > 0 ? "p" : null;
    if (was !== "p" || z > 18) return null;
    const angle = Math.atan2(x, y);
    const patch = [[0.5, 14, 3.2], [3.4, 9.5, 2.6]].map(([at, high, size]) => {
      const across = Math.abs((around(angle - at + Math.PI) - Math.PI) * 10);
      return Math.max(across, Math.abs(z - high)) - size;
    });
    if (Math.min(...patch) < 0) return Math.min(...patch) > -1 ? "w" : "p";
    return Math.floor(z) % 4 === 0 ? "w" : null;
  });
}

const HANGS = { tilt: 0.25, light: "left", shadows: false };
const STANDS = { tilt: 0.3, light: "left", shadows: false };
const FLAME = { f: [2, 2, 3], h: 3 };

export const GATE_SOLIDS = [
  { name: "wok-sign", poses: [0, 1, 2].map(wokSign), ...HANGS, tilt: 0.4, colours: HOUSE, inks: { ...FLAME, g: [2, 3, 3], y: 3, k: 1 }, round: "g", seams: false, most: { box: [48, 48] } },
  { name: "lion", poses: [0, 1, 2].map(lion), ...STANDS, tilt: 0.25, colours: JADE, inks: { c: 2, g: 3, k: 1 }, seams: false, most: { box: [40, 32] } },
  { name: "stolen", solid: stolen(), ...HANGS, colours: PAPER, hang: true, inks: { p: 3, w: 2 }, seams: false, most: { box: [32, 40] } },
];

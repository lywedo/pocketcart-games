// Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
// What turns beside the portraits between two stages, in two palettes each. And the heads of the posts that pass.

import { POSTS } from "./posts.mjs";
import { bar, ball, paint, part, shape, solid } from "./solid-lib.mjs";

const WARM = [0x06, 0x16, 0x28];
const LEAF = [0x0b, 0x1a, 0x39];
const PINK = [0x04, 0x24, 0x30];
const PALE = [0x07, 0x27, 0x30];
const IRON = [0x00, 0x10, 0x30];

/** Chilies on a stick, each turned a little further than the one below, and a leaf on top. */
function skewer() {
  const s = solid(34, 34, 48);
  s.box(0, 48, 2, 2, "s");
  for (let n = 0; n < 3; n++) {
    const [z, turn] = [9 + n * 11, n * 2.1];
    const [cos, sin] = [Math.cos(turn), Math.sin(turn)];
    shape(s, (x, y, up) => {
      const [along, across] = [x * cos + y * sin, y * cos - x * sin];
      const t = (along + 13) / 26;
      if (t < 0 || t > 1.16) return null;
      const bend = (t - 0.5) ** 2 * 14;
      const r = Math.hypot(across, up - z - bend);
      if (t > 1) return r < 1.5 ? "v" : null;
      const wide = 5.4 * Math.sin(Math.min(1, t * 1.15) * Math.PI * 0.62) ** 0.8;
      return r > wide ? null : t > 0.88 ? "v" : "r";
    });
  }
  s.taper(43, 5, [7, 7], [1, 1], "v", { round: true });
  return s;
}

/** Three rice cakes in a paper cup, a face on the front one, ears because of who sells them. */
function mochi() {
  const s = solid(38, 34, 40);
  shape(s, (x, y, z) => {
    const r = Math.hypot(x, y);
    const [n, along] = part(Math.atan2(x, y), 14);
    const wide = 12.4 + z * 0.3 + (Math.abs(along - 0.5) < 0.25 ? 0.5 : -0.3);
    return z < 10 && r < wide ? (z > 8.8 ? "y" : n & 1 ? "c" : "y") : null;
  });
  ball(s, 6, 18, 17, 15, "g", { x: -7, y: -6 });
  ball(s, 6, 18, 17, 15, "w", { x: 8, y: -5 });
  ball(s, 9, 24, 22, 19, "p", { y: 4 });
  for (const x of [-6, 6]) {
    ball(s, 24, 5.4, 5, 15, "p", { x, y: 2 });
    ball(s, 26, 2.6, 3, 10, "w", { x, y: 4.4 });
  }
  return paint(s, (x, y, z, was) => {
    if (was !== "p" || y < 6) return null;
    const side = Math.abs(x);
    if (side > 3 && side < 6.4 && z > 16 && z < 21) return "k";
    if (side < 1.8 && z > 14 && z < 16) return "k";
    return side > 6.8 && side < 10 && z > 14 && z < 17 ? "w" : null;
  });
}

/** A bowl of noodles: a wave band round it, broth, a nest of noodles, an egg, a leaf, two sticks. */
function noodles() {
  const s = solid(42, 42, 44);
  s.lathe(0, [15, 14], "b");
  shape(s, (x, y, z) => {
    if (z < 2 || z > 18) return null;
    const r = Math.hypot(x, y);
    const wide = 7 + 12.6 * Math.sqrt((z - 2) / 16);
    if (r > wide) return null;
    if (z > 16.6) return r > wide - 1.6 ? "w" : "r";
    if (z > 13.6) return "b";
    if (z < 6.5) return "w";
    const [n, along] = part(Math.atan2(x, y), 12);
    return Math.abs(z - 10.4 - Math.sin((n + along) * Math.PI) * 1.7) < 1 ? "b" : "w";
  });
  shape(s, (x, y, z) => {
    if (z < 17) return null;
    const [r, angle] = [Math.hypot(x, y), Math.atan2(y, x)];
    if (r > 14.6 || z > 17 + 5.6 * Math.sqrt(Math.max(0, 1 - (r / 15) ** 2))) return null;
    return Math.floor(r * 0.62 + angle * 1.2 + 20) & 1 ? "n" : "o";
  });
  ball(s, 18.4, 11, 9, 6, "w", { x: -6, y: 5 });
  ball(s, 20.6, 6, 5, 4.6, "n", { x: -6, y: 5 });
  for (let i = 0; i < 9; i++) s.box(20 + (i >> 1), 2, 4, 2, "v", { x: 3 + i, y: 7 - i * 0.6 });
  for (const at of [0, 3.4]) {
    for (let i = 0; i < 60; i++) {
      const t = i / 60;
      s.box(Math.round(19 + t * 24), 1, 2, 2, "s", { x: at + 2 + t * 15, y: -4 - t * 9 + at * 0.5 });
    }
  }
  return s;
}

/** A plain iron wok, tossing: its fire below, dumplings in the air over it. */
function toss(pose) {
  const s = solid(46, 32, 48);
  const lift = [0, 6, 9][pose];
  shape(s, (x, y, z) => {
    const r = Math.hypot(x + 4, y);
    const wide = 15 * Math.sqrt(Math.max(0, (z - 6) / 11));
    if (z < 6 || z > 17 || r > wide) return null;
    return z > 15.6 ? (r > wide - 1.8 ? "h" : "d") : "i";
  });
  bar(s, 16, new Array(13).fill(3), "r", { x: 17 });
  for (let n = 0; n < 7; n++) {
    const angle = (n / 7) * 2 * Math.PI;
    s.taper(0, 7 + ((n + pose) % 3) * 2, [5, 5], [1, 1], n & 1 ? "r" : "y", { x: Math.sin(angle) * 8 - 4, y: Math.cos(angle) * 8, round: true });
  }
  for (let n = 0; n < 5; n++) {
    const angle = (n / 5) * 2 * Math.PI + pose * 0.6;
    const high = 17 + lift * (1 + 0.5 * Math.sin(n * 2.3));
    ball(s, high, 9, 7, 6, "p", { x: Math.sin(angle) * 7.4 - 4, y: Math.cos(angle) * 6.4 });
    ball(s, high + 4, 3.6, 3.6, 3, "y", { x: Math.sin(angle) * 7.4 - 4, y: Math.cos(angle) * 6.4 });
  }
  return s;
}

const SHOWN = { tilt: 0.35, light: "left", shadows: false };
const POST = { tilt: 0.25, light: "front", outline: 1, shadows: false, inks: { k: 1, r: [1, 2, 3], w: 2, p: 3 } };

export const CARD_SOLIDS = [
  { name: "skewer", solid: skewer(), ...SHOWN, colours: WARM, colours2: LEAF, second: "v", inks: { r: [1, 2, 3], s: [2, 3, 3], v: [1, 2, 3] }, round: "rv", most: { box: [48, 64] } },
  { name: "mochi", solid: mochi(), ...SHOWN, colours: PINK, colours2: PALE, second: "gcy", inks: { p: [2, 3, 3], w: 2, g: [2, 3, 3], c: [1, 2, 2], y: [2, 3, 3], k: 1 }, light: "front", round: "pwg", seams: false, most: { box: [48, 56] } },
  { name: "noodles", solid: noodles(), ...SHOWN, tilt: 0.45, colours: PALE, colours2: LEAF, second: "v", inks: { w: [2, 3, 3], b: 1, r: 2, n: [2, 3, 3], o: [1, 2, 2], s: [1, 2, 2], v: [1, 2, 3] }, round: "wv", seams: false, most: { box: [56, 64] } },
  { name: "toss", poses: [0, 1, 2].map(toss), ...SHOWN, tilt: 0.4, colours: WARM, colours2: IRON, second: "ihdp", inks: { r: [1, 2, 2], y: [2, 3, 3], p: [2, 3, 3], i: [1, 2, 3], h: 3, d: 1 }, round: "pi", seams: false, most: { box: [56, 64] } },
];

export const POST_SOLIDS = POSTS.map(({ name, head, colours }) => ({ name: `post-${name}`, solid: head, ...POST, colours, most: { box: [40, 40] } }));

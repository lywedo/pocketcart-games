// Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
// The temple bridge's solids: the dragon of the parade, and the umbrella that somebody lost to the canal.

import { paint, part, shape, solid } from "./solid-lib.mjs";

const PARADE = [0x06, 0x16, 0x28];
const WATER = [0x0c, 0x2c, 0x28];

const oval = (x, z, cx, cz, rx, rz) => 1 - ((x - cx) / rx) ** 2 - ((z - cz) / rz) ** 2;
/** How far a point lies along a tapering spike, 0 at its root and 1 at its tip, or null outside it. */
function spike(x, z, [fromX, fromZ], angle, long, wide) {
  const along = (x - fromX) * Math.cos(angle) + (z - fromZ) * Math.sin(angle);
  const across = Math.abs((z - fromZ) * Math.cos(angle) - (x - fromX) * Math.sin(angle));
  return along >= 0 && along <= long && across <= (wide / 2) * (1 - along / long) ** 0.7 ? along / long : null;
}

/** The same solid without some of its slices. */
function without(s, slices) {
  const kept = Array.from({ length: s.high }, (_, z) => z).filter((z) => !slices.includes(z));
  return shape(solid(s.wide, s.deep, kept.length), (x, y, z) => {
    const was = s.get(Math.floor(x + s.wide / 2), Math.floor(y + s.deep / 2), kept[Math.floor(z)]);
    return was ? String.fromCharCode(was) : null;
  });
}

/** A dragon's head as dancers carry it, looking right. `open`: how far the jaw hangs, 0 to 2. */
function dragon(open) {
  const s = solid(38, 20, 30);
  // The mane: red flames with gilt tips, all round the back of the head. Every other one stands forward.
  for (const n of [0, 2, 4, 6, 1, 3, 5]) {
    const angle = 1.9 + n * 0.42;
    const front = n & 1;
    shape(s, (x, y, z) => {
      const t = spike(x, z, [-6 + Math.cos(angle) * 5, 15 + Math.sin(angle) * 4], angle, front ? 11 : 9.4, front ? 7 : 9);
      return t !== null && Math.abs(y) < (front ? 7 : 4.4) * (1 - t * 0.5) ? (t > 0.6 ? "g" : "m") : null;
    });
  }
  // The jaw hangs from the cheek; its own row of teeth, a red beard under the chin.
  const drop = 0.1 + open * 0.15;
  shape(s, (x, y, z) => {
    const [dx, dz] = [x + 6, z - 12];
    const along = dx * Math.cos(drop) - dz * Math.sin(drop);
    const up = dx * Math.sin(drop) + dz * Math.cos(drop);
    if (along < 0 || along > 21) return null;
    const wide = 6 - along * 0.07;
    if (up > 0 && up < 2.4) return Math.abs(y) < wide && Math.abs(y) > wide - 2 && [8, 13, 18].some((at) => Math.abs(along - at) < 1.2) ? "w" : null;
    if (up <= 0 && up > -3.6) return Math.abs(y) < wide ? (up > -1 && Math.abs(y) < wide - 2 ? "k" : "g") : null;
    const beard = [[17.6, 3.6], [13.4, 2.8]].some(([at, long]) => up <= -3.6 && up > -3.6 - long && Math.abs(along - at + (up + 3.6) * 0.5) < 2.3 * (1 + (up + 3.6) / long));
    return beard && Math.abs(y) < 4 ? "m" : null;
  });
  // Inside the mouth, then the upper row of teeth.
  shape(s, (x, y, z) => (x > -5 && x < 11 && z > 12 - (x + 6) * Math.sin(drop) && z < 15 && Math.abs(y) < 4.4 ? "k" : null));
  shape(s, (x, y, z) => (z > (x > 14 ? 10.4 : 11.8) && z < 15 && Math.abs(y) < 6 && Math.abs(y) > 3.6 && [2, 6.6, 11.2, 15.8].some((at) => Math.abs(x - at) < 1.2) ? "w" : null));
  // The mask: a round brow, a long snout that ends in a red nose.
  shape(s, (x, y, z) => {
    const skull = oval(x, z, -3, 19, 9.4, 8);
    const snout = x > 0 && x < 17.6 && z > 14 && z < 20.4 - x * 0.05;
    if (skull > 0 && Math.abs(y) < 7.6 * skull ** 0.4) return "g";
    return snout && Math.abs(y) < 6.4 - x * 0.03 ? (z < 15.4 ? "m" : "g") : null;
  });
  shape(s, (x, y, z) => (oval(x, z, 14.6, 20.6, 3.8, 3.2) - (y / 7) ** 2 > 0 ? "m" : null));
  paint(s, (x, y, z, was) => {
    if (was === "m" && Math.hypot(x - 15.4, z - 21) < 1.3 && Math.abs(y) > 3) return "k";
    if (was !== "g") return null;
    const eye = Math.hypot(x - 0.6, z - 20);
    if (Math.abs(y) > 2.5 && eye < 3.9) return Math.hypot(x - 1.4, z - 19.8) < 1.5 || eye > 2.9 ? "k" : "w";
    // A curl on the cheek, folds along the snout.
    const curl = Math.hypot(x + 6.6, z - 14.6);
    if (curl < 1.2 || (curl > 2.4 && curl < 3.6)) return "m";
    return x > 6 && x < 11 && Math.abs(z - 18.2) < 0.6 ? "m" : null;
  });
  // Brows like flames, and two horns that sweep back.
  for (const side of [-1, 1]) {
    shape(s, (x, y, z) => {
      const t = spike(x, z, [7, 23], 3, 12, 4.4);
      return t !== null && Math.abs(y - side * 6) < 2 ? "m" : null;
    });
    shape(s, (x, y, z) => {
      const t = spike(x, z, [-2, 23.4], 2.92, 16.5, 4.6);
      return t !== null && Math.abs(y - side * (3 + t * 5)) < 1.8 ? "g" : null;
    });
  }
  return s;
}

/** An oiled-paper umbrella, open: eight clean wedges in two colours from the tip to the rim. */
function umbrella() {
  const s = solid(28, 28, 13);
  shape(s, (x, y, z) => {
    const r = Math.hypot(x, y);
    const [n, along] = part(Math.atan2(x, y), 8);
    const rim = 13.8 - 1.4 * (1 - Math.abs(along * 2 - 1));
    if (r > rim || z > 11 - (r * r) / 21) return null;
    return n & 1 ? "g" : "c";
  });
  return s.lathe(10, [3, 2], "k");
}

export const BRIDGE_SOLIDS = [
  {
    name: "dragon", poses: [0, 1, 2].map((open) => without(dragon(open), [16, 25, 27, 28])), tilt: 0.25, light: "left", colours: PARADE,
    inks: { m: [2, 2, 2], g: [2, 3, 3], w: 3, k: 1 }, round: "", outline: 1, most: { box: [56, 48] },
  },
  {
    name: "umbrella", solid: umbrella(), tilt: 0.3, light: "left", colours: WATER, inks: { c: 2, g: 3, k: 1 }, seams: false,
    shadows: false, most: { box: [36, 26] },
  },
];

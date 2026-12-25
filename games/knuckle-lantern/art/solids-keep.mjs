// Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
// The lanterns of STAGE CLEAR, with the paper, pictures and metal of the flat ones.

import { LANTERNS, PICTURES } from "./keepsakes.mjs";
import { ball, paint, part, shape, solid } from "./solid-lib.mjs";

const FIRST = [0x0f, 0x37, 0x16];
const METAL = [0x16, 0x28, 0x30];
const MIDDLE = 28;
const RADIUS = 16;
const INKS = { "#": "r", o: "p", x: "k" };

function keepsake({ name, girth, foot, paper }) {
  const s = solid(34, 34, 50);
  const picture = PICTURES[name];
  const ground = paper === 2 ? "p" : "r";
  shape(s, (x, y, z) => (Math.abs(z - MIDDLE) < 12 && Math.hypot(x, y) < girth(z - MIDDLE) ? ground : null));
  s.lathe(MIDDLE - 15, [foot * 1.6, foot * 2, foot * 2], "g");
  s.lathe(MIDDLE + 12, [16, 15, 12, 8, 6], "g");
  s.box(MIDDLE + 17, 5, 2, 2, "d");
  ball(s, MIDDLE - 19, 5, 5, 5, "h");
  shape(s, (x, y, z) => {
    const r = Math.hypot(x, y);
    if (z > MIDDLE - 18 || r > 2.2 + (MIDDLE - 18 - z) * 0.14) return null;
    return part(Math.atan2(x, y), 7)[1] < 0.4 ? "d" : "g";
  });
  return paint(s, (x, y, z, was) => {
    if (was !== ground) return null;
    const angle = Math.atan2(x, y);
    const half = ((angle + 2.5 * Math.PI) % Math.PI) - Math.PI / 2;
    const ink = INKS[picture[Math.floor(picture.length / 2 - (z - MIDDLE))]?.[Math.floor(half * RADIUS + picture[0].length / 2)]];
    if (ink) return ink;
    return part(angle, 12)[1] < 0.13 ? (ground === "p" ? "r" : "k") : null;
  });
}

export const KEEP_SOLIDS = LANTERNS.map((lantern) => ({
  name: `keep-${lantern.name}`, solid: keepsake(lantern), tilt: 0.2, light: "front", hang: true, shadows: false, seams: false, outline: 1,
  colours: FIRST, colours2: METAL, second: "gdh", inks: { p: 2, r: 3, k: 1, g: [1, 2, 3], d: [1, 1, 2], h: 3 }, round: "gh", most: { box: [40, 56] },
}));

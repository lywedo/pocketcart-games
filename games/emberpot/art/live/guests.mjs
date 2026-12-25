// Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
// The five enemies of the stage cards, large. One cell is one pixel. x right, y towards the viewer, z up.
// r red, l light red; y brass, d its dark; k dark, w white.

import { solid } from "../../tools/stack-shapes.mjs";
import { carve, egg, limb, skin } from "./shape.mjs";

const BOTH = [-1, 1];
const between = (v, a, b) => v >= a && v < b;
const inEgg = (x, y, z, [rx, ry, rz]) => (x / rx) ** 2 + (y / ry) ** 2 + (z / rz) ** 2 < 1;

/** A limb with several joints. */
function limbs(s, ink, joints, thick, end = thick) {
  joints.slice(1).forEach((to, i) => {
    const at = (n) => thick + ((end - thick) * n) / (joints.length - 1);
    limb(s, ink, joints[i], to, at(i), at(i + 1));
  });
  return s;
}

const CASE = [18, 22, 21];
const HINGE = [2, 9];

/** `open` turns each half of the wing case about its shoulder and lets the wings out. */
function beetle(open) {
  const s = solid(60, 60, 40);
  const lift = (along) => 5 + open * Math.max(0, 10 - along) * 0.45;
  for (const side of BOTH) {
    for (const [y, reach, foot] of [[9, 20.5, 13], [-1, 22.5, 1], [-11, 20.5, -15]]) {
      limbs(s, "k", [[side * 11, y, 6], [side * (reach - 4), (y + foot) / 2, 9], [side * reach, foot, 1]], 1.7, 1.1);
    }
    limbs(s, "k", [[side * 3, 21, 10], [side * 7, 24.4, 14], [side * 11, 25, 15]], 0.9, 1.3);
  }
  egg(s, "k", [0, -3, 5], [14, 20, 5]);
  if (open) {
    const wing = (x, y) => Math.hypot((Math.abs(x) - 14.6) / 12.4,(y + 7 + Math.abs(x) * 0.2) / 9);
    carve(s, "w", (x, y, z) => between(z, 12, 14) && wing(x, y) < 1);
    skin(s, (x, y, z) => (between(z, 12, 14) && wing(x, y) < 1 && (Math.abs(y + 6 + Math.abs(x) * 0.4) < 0.7 || Math.abs(y + 9) < 0.7) ? "k" : null));
  }
  const halves = (x, y) => {
    const [a, b] = [Math.abs(x) - HINGE[0], y - HINGE[1]];
    return [a * Math.cos(open) + b * Math.sin(open) + HINGE[0], -a * Math.sin(open) + b * Math.cos(open) + HINGE[1]];
  };
  carve(s, "r", (x, y, z) => {
    const [across, along] = halves(x, y);
    const at = [across, along + 3, z - lift(along)];
    return across > 0.8 && at[2] > 0 && along < 10 && inEgg(...at, CASE) && (!open || !inEgg(...at, CASE.map((r) => r - 3)));
  });
  skin(s, (x, y, z) => {
    const [across, along] = halves(x, y);
    const up = z - lift(along);
    if (up < 1 || along > 9) return null;
    if (Math.hypot(across - 9.6, (along + 12) * 0.9) < 3.8 || Math.hypot(across - 10, along - 0.5) < 3.4) return "k";
    return Math.hypot((across - 5) / 1.5, (along + 4) / 9) < 1 && up > 8 ? "l" : null;
  });
  carve(s, "k", (x, y, z) => z > 3 && inEgg(x, y - 11, z - 4, [14, 8.5, 15]));
  carve(s, "r", (x, y, z) => z > 5 && inEgg(x, y - 12, z - 4, [13.6, 7.6, 15.4]));
  egg(s, "k", [0, 20, 9], [8.6, 6.4, 7.6]);
  return skin(s, (x, y, z) => {
    if (y < 19) return null;
    const [dx, dz] = [Math.abs(x) - 4.4, z - 11];
    if (Math.hypot(dx, dz) < 3.3) return Math.hypot(x - (x > 0 ? 5 : -3.8), dz + 0.6) < 1.5 ? "k" : "w";
    return Math.abs(x) < 3 && between(z, 4.6, 6.2) ? "l" : null;
  });
}

const FORE = { at: [14.5, 8.5], size: [13.5, 11], lean: 0.32 };
const HIND = { at: [11.5, -8.5], size: [10.6, 9.8], lean: -0.5 };
const FLIES_AT = 12;

/** `slope` is how far each cell of a wing stands above the last one. */
function moth(slope) {
  const s = solid(62, 56, 46);
  const high = (x) => FLIES_AT + slope * Math.max(0, Math.abs(x) - 2);
  const place = ({ at, size, lean }, x, y) => {
    const [a, b] = [Math.abs(x) - at[0], y - at[1]];
    return Math.hypot((a * Math.cos(lean) + b * Math.sin(lean)) / size[0], (-a * Math.sin(lean) + b * Math.cos(lean)) / size[1]);
  };
  const repaint = (ink, inside) => skin(s, (x, y, z) => (Math.abs(x) > 3 && inside(x, y, z) ? ink : null));
  for (const [wing, lift] of [[HIND, -1], [FORE, 0]]) {
    carve(s, "y", (x, y, z) => place(wing, x, y) < 1 && Math.abs(z - high(x) - lift) < Math.max(1.1, Math.abs(slope) * 0.8 + 0.4));
    repaint("d", (x, y, z) => between(place(wing, x, y), 0.8, 1) && Math.abs(z - high(x) - lift) < 2 && (wing === FORE || place(FORE, x, y) > 1));
  }
  const onWing = (x, y, ink, inside) => repaint(ink, (a, b) => Math.hypot(Math.abs(a) - x, b - y) < inside);
  onWing(16.5, 10, "k", 6);
  onWing(16.5, 10, "w", 3.6);
  onWing(16.5, 10, "y", 1.6);
  onWing(12.5, -9.5, "k", 3.6);
  onWing(12.5, -9.5, "w", 1.8);
  const low = FLIES_AT;
  egg(s, "d", [0, 6, low], [5.2, 7.4, 5.4]);
  for (let i = 0; i < 7; i++) egg(s, i % 2 ? "k" : "y", [0, -2 - i * 3.3, low - 0.5 - i * 0.5], [4.6 - i * 0.36, 2.5, 4.4 - i * 0.34]);
  egg(s, "y", [0, 15, low], [5, 4.4, 4.6]);
  for (const side of BOTH) {
    limbs(s, "k", [[side * 2, 17.6, low + 3], [side * 5, 22, low + 4], [side * 9, 24.6, low + 4]], 0.9, 1.3);
    egg(s, "k", [side * 3.2, 17, low + 1.6], [2.1, 2.1, 2.1]);
  }
  return s;
}

const SHELL = { y: -7, z: 23, r: 17 };

/** The stripe winds inwards; `long` is how far the foot reaches out. */
function snail(long) {
  const s = solid(32, 60, 44);
  const front = 22 + long;
  carve(s, "y", (x, y, z) => {
    const half = 8.6 * Math.sqrt(Math.max(0, 1 - ((y - (front - 25)) / 25.5) ** 2));
    return z < 6 && Math.abs(x) < half - Math.max(0, z - 3.5) * 1.1;
  });
  limb(s, "y", [0, front - 9, 6], [0, front - 4, 14], 6.4, 5.6);
  egg(s, "y", [0, front - 3, 15], [6, 5.6, 5.2]);
  for (const side of BOTH) {
    limb(s, "y", [side * 3.4, front - 4, 18], [side * 6.4, front - 1, 32], 1.5);
    egg(s, "w", [side * 6.6, front - 0.6, 34], [3.4, 3.4, 3.4]);
    limb(s, "y", [side * 2.4, front + 1, 12.5], [side * 4.4, front + 4.4, 10.5], 1.1);
  }
  skin(s, (x, y, z) => {
    if (z > 29 && Math.hypot(Math.abs(x) - 7, z - 34) < 1.8 && y > front) return "k";
    if (Math.abs(x) < 3 && y > front && Math.abs(z - 12.6 - x * x * 0.12) < 0.8) return "k";
    return z < 2 ? "d" : null;
  });
  const wound = (y, z) => {
    const [a, b] = [y - SHELL.y, z - SHELL.z];
    const r = Math.hypot(a, b);
    return { r, turn: (r / 7.4 - Math.atan2(b, a) / (2 * Math.PI) + 4) % 1 };
  };
  carve(s, "d", (x, y, z) => {
    const { r, turn } = wound(y, z);
    const ridge = 1.6 * Math.sin(turn * Math.PI);
    return r < SHELL.r && Math.abs(x) < 3.4 + 7.4 * Math.sqrt(Math.max(0, 1 - (r / SHELL.r) ** 2)) + ridge;
  });
  return skin(s, (x, y, z) => {
    const { r, turn } = wound(y, z);
    if (r >= SHELL.r || Math.abs(x) < 2.6) return r > SHELL.r - 1.6 && r < SHELL.r + 0.5 && Math.abs(x) < 1.4 && y < 8 ? "y" : null;
    if (turn < 0.14) return "k";
    return turn > 0.34 && turn < 0.78 ? "y" : null;
  });
}

function toes(s, [x, y, z], side, long) {
  for (const spread of [-0.5, 0.15, 0.8]) {
    limb(s, "y", [x, y, z], [x + side * long * Math.sin(spread), y + long * Math.cos(spread), Math.max(1, z - 1)], 1.6);
    egg(s, "d", [x + side * long * Math.sin(spread), y + long * Math.cos(spread), Math.max(1.4, z - 1)], [1.9, 1.9, 1.7]);
  }
}

/** A tin toy: two huge eyes, a mouth from side to side, folded legs and a key in its back. */
function frog(pose) {
  const s = solid(62, 60, 46);
  const up = pose === "leap" ? 8 : 0;
  const mid = 13 + up;
  for (const side of BOTH) {
    if (pose === "leap") {
      limbs(s, "y", [[side * 13, -8, mid - 4], [side * 21, -14, mid - 7], [side * 17, -21, 7]], 5, 2.4);
      toes(s, [side * 17, -21, 5], side, 6);
      limbs(s, "y", [[side * 11, 10, mid - 5], [side * 16, 17, mid - 6]], 2.8, 2.2);
      toes(s, [side * 16, 17, mid - 7], side, 4.6);
    } else {
      egg(s, "y", [side * 17.5, -7, 9], [6.8, 11, 8.8]);
      limbs(s, "y", [[side * 20, -12, 4], [side * 21.5, 0, 2.6]], 3, 2.4);
      toes(s, [side * 21.5, 0, 2.4], side, 5.4);
      limbs(s, "y", [[side * 11, 9, mid - 5], [side * 14, 15, 2]], 3, 2.2);
      toes(s, [side * 14, 15, 2.4], side, 5.4);
    }
  }
  egg(s, "y", [0, -2, mid], [17, 19, 12]);
  carve(s, "w", (x, y, z) => inEgg(x, y + 1, z - mid + 1.4, [15.6, 19, 11.6]) && z < mid - 3.4 && y > 4);
  for (const side of BOTH) {
    egg(s, "y", [side * 10.5, 7, mid + 12], [7.2, 7, 7.4]);
    skin(s, (x, y, z) => {
      const [dx, dz] = [x - side * 10.5, z - mid - 12.6];
      if (y < 8.5) return null;
      const from = Math.hypot(dx, dz * 1.05);
      if (from > 5.4) return null;
      if (from > 4.5) return "k";
      return Math.hypot(dx + 0.8, dz - 1.6) < 1.2 ? "w" : from < 3 ? "k" : "w";
    });
  }
  skin(s, (x, y, z) => {
    if (z > mid + 6) return null;
    if (y > 2 && Math.abs(z - mid + 2.6 - (x * x) / 70) < 0.9 && Math.abs(x) < 16.4) return "k";
    if (y > 14 && Math.hypot(Math.abs(x) - 2.6, z - mid - 2.4) < 0.8) return "k";
    return null;
  });
  const spots = [[5.4, -2, 2.4], [7.4, -9, 2.8], [3.4, -14, 2.2], [18.5, -9, 2.6], [20, -2, 1.9]];
  skin(s, (x, y, z) => (z > mid - 2 && spots.some(([a, b, r]) => Math.hypot(Math.abs(x) - a, y - b) < r) ? "d" : null));
  limb(s, "k", [0, -19, mid + 2], [0, -24, mid + 3], 1.7);
  for (const side of BOTH) {
    carve(s, "d", (x, y, z) => Math.abs(y + 24.6) < 1.5 && between(Math.hypot(x - side * 5, z - mid - 3), 2, 5));
  }
  return s;
}

/** `open` spreads the two fingers of each claw. */
function crab(step, open) {
  const s = solid(64, 40, 48);
  for (const side of BOTH) {
    for (const [i, x] of [17, 22, 24].entries()) {
      const lift = (i + (side > 0 ? 1 : 0) + step) % 2 ? 2.4 : 0;
      limbs(s, "r", [[side * 11, 2 - i * 4, 11], [side * (x - 3), 2 - i * 4, 14 + lift], [side * (x + 1), 4 - i * 4, 1.4 + lift]], 2, 1.2);
    }
  }
  egg(s, "l", [0, 0, 13], [18, 11.5, 8.4]);
  carve(s, "w", (x, y, z) => z < 10 && y > 0 && inEgg(x, y, z - 13, [16.6, 11.4, 8.6]));
  for (const side of BOTH) {
    limbs(s, "r", [[side * 15, 4, 14], [side * 21, 6, 17], [side * 22, 7, 24]], 3, 2.6);
    const at = [side * 21.5, 7, 34];
    carve(s, "r", (x, y, z) => inEgg(x - at[0], y - at[1], z - at[2], [7.6, 4.6, 11]));
    carve(s, ".", (x, y, z) => {
      const [a, c] = [(x - at[0]) * side, z - at[2] + 1];
      return c > 0 && Math.abs(a + 1.2) < (open ? 0.8 + c * 0.42 : 0.8 + Math.max(0, c - 7) * 0.5);
    });
    limb(s, "l", [side * 5, 6, 18], [side * 6, 8, 27], 1.7);
    egg(s, "w", [side * 6, 8.4, 30], [4.2, 4, 4.4]);
  }
  return skin(s, (x, y, z) => {
    if (z > 24 && Math.abs(x) < 11 && y > 9) return Math.hypot(Math.abs(x) - 5.4, z - 30) < 2.2 ? "k" : null;
    if (y > 5 && Math.abs(x) < 5 && Math.abs(z - 12.4 - x * x * 0.1) < 0.8) return "k";
    if (z > 15 && z < 22 && Math.abs(x) < 15 && [[-8, -4], [0, -6], [8, -4]].some(([a, b]) => Math.hypot(x - a, y - b) < 2)) return "r";
    return Math.abs(x) > 14 && z > 25 && z < 27.4 ? "k" : null;
  });
}

export const guests = {
  beetle: [beetle(0), beetle(0.5)],
  moth: [moth(0.12), moth(0.62), moth(-0.3)],
  snail: [snail(0), snail(3)],
  frog: [frog("sit"), frog("leap")],
  crab: [crab(0, true), crab(1, true), crab(0, false)],
};

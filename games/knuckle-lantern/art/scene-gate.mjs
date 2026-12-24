// Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
// Scene 4, the gate of the Golden Wok: halls against the night, the great sign, the kitchens, the gate with the
// stolen lantern, a carpet over jade slabs, and braziers and lions close to the viewer.

import { MOON, burst } from "./bg-shapes.mjs";
import {
  CHOP, CLEAVER, CLOUD, CREW, DUCK, FLOATER, GAUDY, HANZI, LION, STOLEN, TASSEL, TOSS, flame, roof, signLetter,
} from "./gate-shapes.mjs";
import { put } from "./stack-scenery.mjs";

const NIGHT = 0;
const LACQUER = 1;
const JADE = 2;
const FIRE = 3;

const unit = (pic, u, row, p, units = 1) => pic.palette(u * 2, row, (u + units) * 2 - 1, row, p);

const CLOUDS = [96, 144, 240, 288];

function sky(pic, f, feast = false) {
  pic.each(0, 48, 312, 16, (x, y) => (y > 57 && (x + y * 2) % 4 === 0 ? 2 : 1));
  for (const x of CLOUDS) {
    if (!feast) pic.stamp(x, 48, CLOUD);
    else {
      for (const [i, up] of [[2, 0], [10, 3], [18, 6]]) {
        for (let y = 48 - ((f + up) % 8); y < 56; y += 8) {
          FLOATER.forEach((row, j) => {
            if (y + j > 47 && y + j < 56) pic.stamp(x + i, y + j, [row]);
          });
        }
      }
    }
  }
  pic.stamp(168, 48, MOON.slice(0, 16));
  burst(pic, 226, 55, f);
  for (const [x, y] of [[33, 52], [49, 52]]) {
    pic.rect(x, y, 7, 14, 0);
    pic.rect(x - 1, y, 9, 2, 2);
    for (let k = 0; k < 3; k++) {
      const up = (k * 5 + f * 2) % 16;
      if (y - 1 - up >= 48) pic.set(x + 2 + ((k * 3 + f) % 5), y - 1 - up, 3);
    }
  }
  hall(pic, 82, 53, 9, 17, 5);
  roof(pic, 132, 51, 1, 8, 3);
  pic.rect(127, 54, 11, 2, 0);
  hall(pic, 132, 55, 6, 15, 4);
  hall(pic, 203, 56, 8, 18, 4);
  hall(pic, 274, 53, 9, 17, 5);
  pic.rect(0, 62, 312, 2, 0);
}

function hall(pic, cx, y, ridge, eave, h) {
  roof(pic, cx, y, ridge, eave, h);
  const top = y + h;
  pic.rect(cx - eave + 3, top, eave * 2 - 5, 64 - top, 0);
  for (let x = cx - eave + 5; x < cx + eave - 4; x += 4) pic.rect(x, top + 1, 2, 61 - top, 2);
}

const UPPER = "ABgCA.wBCe";

function upper(pic, f, full = false) {
  for (let u = 0; u < 24; u++) {
    const kind = u === 0 ? "A" : u < 11 ? UPPER[u - 1] : u < 22 ? null : u === 22 ? "g" : "B";
    if (kind) storey(pic, u, kind, f);
  }
  sign(pic, 176, f, full);
}

function storey(pic, u, kind, f) {
  const x = u * 16;
  unit(pic, u, 8, FIRE);
  pic.rect(x, 65, 16, 22, 1);
  for (let i = 0; i < 16; i++) {
    const k = i & 7;
    pic.set(x + i, 65, 3);
    pic.set(x + i, 66, k === 3 || k === 4 ? 3 : 2);
    pic.set(x + i, 67, k === 3 || k === 4 ? 3 : 2);
    pic.set(x + i, 68, k > 1 && k < 6 ? 3 : 0);
    pic.set(x + i, 69, k === 3 || k === 4 ? 2 : 0);
  }
  if ("ABC".includes(kind)) {
    const who = "ABC".indexOf(kind);
    const bob = (f + who * 2) & 4 ? 1 : 0;
    pic.stamp(x + 1, 71 + bob, CREW[who]);
    if (who === 1) pic.stamp(x + 12, 72 - bob, CLEAVER);
  } else if (kind === ".") {
    pic.stamp(x + 1, 69, GAUDY);
  }
  pic.rect(x, 82, 16, 1, 3);
  pic.rect(x, 83, 16, 1, 2);
  for (let i = 0; i < 16; i++) {
    const k = i & 7;
    for (let j = 0; j < 4; j++) pic.set(x + i, 84 + j, k === 0 ? 3 : k === 1 + j || k === 7 - j ? 2 : 0);
  }
  if (kind === "g" || kind === "w") {
    unit(pic, u, 8, JADE);
    pic.rect(x, 65, 16, 23, 0);
    pic.rect(x + 1, 66, 14, 15, 2);
    pic.rect(x + 2, 67, 12, 13, 1);
    pic.stamp(x + 2, 68, HANZI[kind === "g" ? "gold" : "wok"]);
    const sway = [0, 0, 1, 1, 0, 0, -1, -1][f];
    pic.rect(x + 1, 80, 14, 1, 3);
    pic.rect(x + 1, 81, 14, 3, 2);
    for (let i = 1; i < 14; i += 2) pic.rect(x + i + (sway > 0 ? 1 : 0), 84, 1, sway ? 3 : 4, i & 2 ? 3 : 2);
  } else if (kind === "e") {
    pic.rect(x, 65, 16, 17, 0);
    for (let i = 0; i < 16; i++) {
      const y = Math.round(69 - (i / 15) ** 2 * 4);
      pic.rect(x + i, y, 1, 2, 3);
      if (i < 13) pic.rect(x + i, y + 2, 1, 3, i % 4 === 3 ? 0 : 2);
    }
    pic.rect(x, 73, 11, 9, 2);
    pic.rect(x + 2, 74, 7, 8, 1);
    pic.rect(x + 5, 74, 1, 8, 3);
    pic.rect(x + 2, 77, 7, 1, 3);
  }
}

function sign(pic, x0, f, full) {
  const wide = 176;
  for (let c = x0 >> 4; c < (x0 + wide) >> 4; c++) unit(pic, c, 8, LACQUER);
  pic.rect(x0, 65, wide, 23, 1);
  for (let i = 0; i < wide; i += 4) {
    const lit = full ? ((f >> 1) + (i >> 2)) & 1 : ((i >> 2) + 8 - f) % 4 < 2;
    pic.rect(x0 + i + 1, 65, 2, 2, lit ? 3 : 2);
    pic.rect(x0 + i + 1, 86, 2, 2, lit ? 3 : 2);
  }
  [..."GOLDEN..WOK"].forEach((ch, i) => {
    if (ch !== ".") signLetter(pic, x0 + i * 16 + 1, 68, ch);
  });
  emblem(pic, x0 + 96, f);
}

function emblem(pic, x, f) {
  pic.disc(x + 16, 77, 15, 9, 0);
  flame(pic, x + 15, 77, 11, 11, f, [2, 3], 67);
  pic.rect(x + 2, 77, 28, 2, 3);
  for (let j = 0; j < 6; j++) {
    const half = [12, 12, 11, 9, 7, 4][j];
    pic.rect(x + 16 - half, 79 + j, half * 2, 1, j === 0 ? 0 : 3);
    pic.rect(x + 16 + half - 4, 79 + j, 3, 1, j ? 2 : 0);
  }
}

const PILLARS = [1, 5];

function front(pic, f) {
  counter(pic);
  kitchenToss(pic, 32, f);
  kitchenChop(pic, 96, f);
  gongHall(pic, 144, f);
  for (const u of PILLARS) pillar(pic, u, false);
  unit(pic, 0, 12, FIRE);
  lion(pic, 13);
  gate(pic, f);
  lion(pic, 22);
  unit(pic, 24, 12, LACQUER);
  pillar(pic, 24, false);
}

function counter(pic) {
  const key = ["33333333", "22222222", "11111111", "13333313", "13111313", "13133313", "13111113", "22222222"];
  for (let x = 0; x < 400; x += 8) pic.stamp(x, 112, key);
}

function pillar(pic, u, grand) {
  const x = u * 16;
  unit(pic, u, 12, LACQUER);
  const shade = grand ? "0112222222221110" : "0001223222211000";
  for (let y = 96; y < 120; y++) pic.stamp(x, y, [shade]);
  if (grand) {
    pic.each(x + 1, 100, 14, 14, (_, y, i) => {
      const at = (y + (i >> 1)) & 7;
      return at < 2 ? (i > 11 ? 2 : 3) : at === 2 ? 0 : null;
    });
  }
  const [from, w] = grand ? [0, 16] : [2, 12];
  pic.rect(x + from, 96, w, 1, 3);
  pic.rect(x + from, 97, w, 1, 2);
  pic.rect(x + from, 98, w, 1, 3);
  pic.rect(x + from, 99, w, 1, 0);
  pic.rect(x + from, 114, w, 1, 0);
  pic.rect(x + from, 115, w, 1, 3);
  pic.rect(x + from - (grand ? 0 : 1), 116, w + (grand ? 0 : 2), 3, 2);
  pic.rect(x + from - (grand ? 0 : 1), 119, w + (grand ? 0 : 2), 1, 3);
}

function room(pic, x, units, cx, cy, f) {
  unit(pic, x >> 4, 12, FIRE, units);
  const hot = [0, 2, 3, 1][f];
  pic.each(x, 96, units * 16, 16, (px, py) => {
    const d = Math.hypot(px - cx, (py - cy) * 1.2) - hot;
    if (py === 96) return 2;
    if (d < 20) return (px + py * 2) % 4 === 0 ? 2 : 1;
    return (py % 4 === 0 || (px + (py & 4)) % 8 === 0) && d > 24 ? 0 : 1;
  });
}

function kitchenToss(pic, x, f) {
  room(pic, x, 3, x + 27, 105, f);
  const up = f === 1 || f === 2;
  flame(pic, x + 27, 111, 15, up ? 24 : 19, f, [2, 3], 97);
  pic.stamp(x + 2, 98, TOSS[up ? 1 : 0]);
  const y = up ? 103 : 107;
  pic.rect(x + 17, y, 20, 1, 0);
  pic.rect(x + 18, y + 1, 18, 1, 0);
  pic.rect(x + 20, y + 2, 14, 1, 0);
  if (up) for (const [i, j] of [[21, 0], [26, 1], [31, 0]]) pic.rect(x + i, 99 + j, 2, 2, 0);
  for (const [i, long] of [[40, 5], [44, 7]]) {
    pic.rect(x + i, 97, 1, long, 0);
    pic.disc(x + i + 0.5, 98 + long, 2, 2, 0);
  }
}

function kitchenChop(pic, x, f) {
  room(pic, x, 3, x + 38, 106, f);
  pic.stamp(x + 1, 97, DUCK);
  pic.stamp(x + 11, 98, CHOP[f & 1]);
  pic.rect(x + 23, 110, 8, 2, 0);
  for (const y of [102, 107]) {
    pic.rect(x + 31, y, 16, 4, 3);
    pic.rect(x + 31, y + 3, 16, 1, 2);
    for (let i = 33; i < 46; i += 4) pic.rect(x + i, y + 1, 1, 2, 0);
    pic.rect(x + 31, y + 4, 16, 1, 0);
  }
  const drift = [0, 1, 2, 1][f];
  for (const i of [34, 40]) pic.stamp(x + i + drift, 97 + (f & 1), ["..3.", ".3..", "..3.", ".3.."]);
}

function gongHall(pic, x, f) {
  unit(pic, x >> 4, 12, LACQUER, 4);
  pic.each(x, 96, 64, 24, (px, y, i) => {
    if (i < 1 || i > 62) return 0;
    if (y === 96 || y === 98) return 3;
    if (y === 97) return 2;
    if (y > 116) return y === 117 ? 3 : 1;
    return y % 8 === 3 || i % 8 === 0 ? 0 : 1;
  });
  for (const i of [5, 32]) {
    pic.rect(x + i - 1, 99, 6, 18, 0);
    pic.rect(x + i, 99, 4, 20, 2);
    pic.rect(x + i, 99, 1, 20, 3);
    pic.rect(x + i - 2, 117, 8, 2, 2);
  }
  put(pic, "gong", x + 20, 97, f);
  put(pic, "lantern", x + 50, 96, f);
}

function lion(pic, u) {
  const x = u * 16;
  unit(pic, u, 12, JADE, 2);
  pic.each(x, 96, 32, 16, (px, py) => (py % 4 === 3 || (px + (py & 4)) % 8 === 7 ? 0 : 1));
  pic.rect(x + 3, 96, 26, 16, 0);
  pic.stamp(x + 4, 96, LION);
}

function gate(pic, f) {
  const x = 256;
  pillar(pic, 15, true);
  pillar(pic, 21, true);
  unit(pic, 16, 12, LACQUER);
  unit(pic, 20, 12, LACQUER);
  unit(pic, 17, 12, FIRE);
  unit(pic, 19, 12, FIRE);
  unit(pic, 18, 12, NIGHT);
  const wide = [0, 1, 2, 1][f];
  pic.each(x, 96, 80, 24, (px, py) => {
    const d = Math.hypot(px + 0.5 - 296, py + 0.5 - 105);
    if (px >= 288 && px < 304 && py < 112) return (px + py) & 1 ? 2 : 0;
    if (py < 112 && d < 13 + wide) return 2;
    if (py < 112 && d < 17 + wide) return (px + py) & 1 ? 2 : 1;
    if (d < 21 + wide) return 1;
    return (px + py) & 1 && d < 27 ? 1 : 0;
  });
  for (const side of [x, x + 64]) {
    pic.rect(side + 1, 99, 14, 21, 2);
    pic.rect(side + 1, 99, 1, 21, 1);
    pic.rect(side + 14, 99, 1, 21, 1);
    for (let y = 101; y < 118; y += 4) for (let i = 3; i < 14; i += 4) pic.rect(side + i, y, 2, 2, 3);
  }
  pic.rect(x, 96, 80, 1, 3);
  pic.rect(x, 98, 32, 1, 3);
  pic.rect(x + 48, 98, 32, 1, 3);
  for (let i = 0; i < 32; i += 4) {
    pic.set(x + i, 97, 3);
    pic.set(x + 48 + i, 97, 3);
  }
  pic.rect(288, 96, 16, 1, 2);
  pic.stamp(288, 96, STOLEN);
  pic.rect(272, 116, 48, 1, 3);
  pic.rect(272, 117, 48, 2, 2);
  pic.rect(272, 119, 48, 1, 1);
  pic.stamp(292, 112, TASSEL.slice(0, 2));
  pic.stamp(292 + [0, 1, 0, -1][f], 114, TASSEL.slice(2));
}

// Slabs are cut where the firelight's 16-pixel areas change, so each lit slab is lit whole. A lit one mirrors a
// fire as a stack of wavering dashes; the others have a polished gleam and a vein.
function slabs(piece, top, end, joints, light, f) {
  const high = end - top - 1;
  piece.rect(0, top, piece.w, high, 1);
  piece.rect(0, end - 1, piece.w, 1, 0);
  joints.forEach((x, n) => {
    const next = joints[n + 1] ?? piece.w;
    const mid = (x + next) >> 1;
    piece.rect(x, top, 1, end - top, 0);
    if (light.includes(n)) {
      for (let j = 0; j < high; j += 2) {
        const half = Math.max(1, Math.round(((next - x) / 3) * (1 - j / (high + 2))));
        const push = [0, 1, 0, -1][(f + (j >> 1)) & 3];
        piece.rect(mid - half + push, top + j, half * 2, 1, 2);
        if (j < 4) piece.rect(mid - (half >> 1) + push, top + j, half, 1, 3);
      }
      return;
    }
    piece.rect(x + 2, top, 5, 1, 2);
    piece.rect(x + 2, top + 1, 1, Math.min(3, high - 2), 2);
    for (let j = 1; j < high - 1; j++) {
      piece.set(next - 6 - j, top + j, 2);
      if (j % 3) piece.set(next - 9 - j, top + j, 2);
    }
  });
}

function floor(piece, strip, f) {
  const palettes = (row, p, list = null, other = null) => {
    for (let c = 0; c < piece.pal[row].length; c++) piece.pal[row][c] = list?.includes(c) ? other : p;
  };
  if (strip === 0) {
    palettes(0, JADE, [2, 3], FIRE);
    piece.rect(0, 0, 96, 1, 2);
    piece.rect(0, 1, 96, 3, 1);
    for (let x = 4; x < 96; x += 8) piece.rect(x - 1, 2, 2, 1, 3);
    piece.rect(0, 4, 96, 1, 0);
    piece.rect(0, 5, 96, 1, 2);
    piece.rect(0, 6, 96, 2, 1);
    slabs(piece, 9, 16, [0, 32, 64], [1], f);
    piece.rect(0, 8, 96, 1, 0);
  } else if (strip === 1) {
    palettes(0, JADE, [3, 4], FIRE);
    slabs(piece, 1, 16, [0, 48, 80], [1], f);
  } else if (strip === 2) {
    palettes(0, LACQUER);
    const fret = ["2222222.........", "2.....2.2222222.", "2.222.2.2.....2.", "2.2...2.2.222.2.", "2.22222.2.2.2.2.",
      "2.......2...2.2.", "222222222.222.2.", "..............2."];
    piece.rect(0, 1, 128, 15, 1);
    piece.rect(0, 2, 128, 1, 3);
    piece.rect(0, 13, 128, 1, 3);
    for (let x = 0; x < 128; x += 16) piece.stamp(x, 4, fret, { 2: 0 });
  } else if (strip === 3) {
    palettes(0, LACQUER);
    palettes(1, LACQUER);
    piece.each(0, 1, 160, 31, (x, y) => {
      const i = (x & 31) - 15.5;
      const j = y - 11.5;
      const d = Math.abs(i) / 16 + Math.abs(j) / 11;
      if (y > 23) return null;
      return Math.abs(d - 1) < 0.07 || Math.abs(d - 0.45) < 0.06 || (x + y * 2) % 4 === 0 ? 0 : 1;
    });
    for (let x = 0; x < 160; x += 32) piece.rect(x + 15, 11, 2, 2, 2);
    piece.rect(0, 24, 160, 1, 3);
    piece.rect(0, 25, 160, 5, 1);
    for (let x = 0; x < 160; x += 8) piece.stamp(x, 26, ["..2222..", ".2....2.", "22.22.22"]);
    piece.rect(0, 30, 160, 1, 3);
  } else near(piece, f, palettes);
}

function near(piece, f, palettes) {
  palettes(0, JADE);
  palettes(1, LACQUER);
  slabs(piece, 1, 15, [0, 32, 80, 128], [], f);
  piece.rect(0, 15, 192, 1, 2);
  piece.rect(0, 16, 192, 1, 0);
  piece.rect(0, 17, 192, 15, 1);
  const key = ["2222222.", "2.....2.", "2.222.2.", "2.2...2.", "2.22222."];
  for (let x = 0; x < 192; x += 8) piece.stamp(x, 26, key);
  piece.pal[0][0] = piece.pal[0][1] = FIRE;
  piece.pal[1][0] = piece.pal[1][1] = FIRE;
  piece.rect(1, 1, 31, 14, 1);
  piece.disc(16, 14, 14, 12, (x, y) => ((x + y) & 1 && Math.hypot(x - 15.5, y - 14) > 9 ? null : 0));
  for (let j = 0; j < 10; j++) piece.rect(j > 2 ? j - 2 : 0, 20 + j, 32 - (j > 2 ? j - 2 : 0) * 2, 1, 0);
  flame(piece, 15, 21, 11, 19, f, [2, 3], 2);
  piece.rect(1, 21, 30, 2, 3);
  for (let j = 0; j < 8; j++) {
    const half = [14, 14, 13, 12, 11, 9, 7, 5][j];
    piece.rect(16 - half, 23 + j, half * 2, 1, j === 1 ? 0 : 1);
    piece.rect(16 - half, 23 + j, 2, 1, 2);
    piece.rect(12, 23 + j, 3, 1, 2);
  }
  piece.pal[1][6] = piece.pal[1][7] = JADE;
  piece.rect(96, 16, 32, 16, 0);
  piece.rect(101, 9, 22, 7, 0);
  piece.rect(106, 8, 12, 1, 0);
  piece.stamp(100, 9, LION);
  piece.stamp(100, 25, LION.slice(9));
  for (const x of [40, 80, 136, 176]) {
    piece.rect(x - 2, 13, 8, 19, 0);
    piece.rect(x, 14, 4, 2, 3);
    piece.rect(x - 1, 16, 6, 2, 2);
    piece.rect(x, 18, 4, 14, 2);
    piece.rect(x, 18, 1, 14, 3);
  }
  for (const [x, w] of [[44, 36], [140, 36]]) {
    for (let i = 0; i < w; i++) {
      const u = (i - (w - 1) / 2) / (w / 2);
      const y = Math.round(27 - u * u * 7);
      piece.rect(x + i, y - 1, 1, 5, 0);
      piece.rect(x + i, y, 1, 3, (i + y) % 4 < 2 ? 3 : 2);
    }
  }
}

export const scene = {
  name: "gate",
  title: "THE GOLDEN WOK",
  sheets: "gate-",
  kb: 44,
  bands: [
    { line: 40, move: 14, bank: "sky", frames: 8, rate: 6, near: 2, name: "night sky and halls" },
    { line: 64, move: 76, name: "crew's balcony and the great sign" },
    { line: 88, move: 88, bank: "front", frames: 4, rate: 7, name: "kitchens and gate" },
  ],
  separators: { 5: "00010101", 11: "03221130", 15: "03221100" },
  pals: [
    [0x0f, 0x01, 0x27, 0x30],
    [0x0f, 0x06, 0x16, 0x28],
    [0x0f, 0x0b, 0x1b, 0x28],
    [0x0f, 0x07, 0x17, 0x28],
  ],
  cycles: [
    { pal: 3, rate: 5, colours: [
      [0x07, 0x17, 0x28], [0x07, 0x16, 0x28], [0x07, 0x17, 0x38], [0x07, 0x17, 0x28], [0x07, 0x16, 0x27],
      [0x07, 0x17, 0x38], [0x07, 0x16, 0x28],
    ] },
    { pal: 1, rate: 9, colours: [
      [0x06, 0x16, 0x28], [0x06, 0x16, 0x28], [0x06, 0x16, 0x28], [0x06, 0x16, 0x38], [0x06, 0x16, 0x28],
      [0x06, 0x16, 0x28], [0x06, 0x16, 0x27],
    ] },
  ],
  paint(pic, f) {
    unit(pic, 0, 10, LACQUER, 32);
    unit(pic, 0, 14, LACQUER, 32);
    sky(pic, f);
    upper(pic, f);
    front(pic, f % 4);
  },
  floor: { frames: 4, rate: 7, near: 2, share: 1, paint: floor },
  festival: {
    frames: 4,
    hold: 4,
    pals: [
      [0x0f, 0x04, 0x28, 0x30],
      [0x0f, 0x06, 0x27, 0x38],
      [0x0f, 0x0b, 0x2b, 0x38],
      [0x0f, 0x06, 0x27, 0x38],
    ],
    paint(pic, f) {
      sky(pic, f * 2, true);
      upper(pic, f * 2, true);
      front(pic, f);
    },
  },
  steam: { hold: 4, pals: [
    [0x0f, 0x06, 0x37, 0x30],
    [0x0f, 0x06, 0x37, 0x30],
    [0x0f, 0x0b, 0x37, 0x30],
    [0x0f, 0x07, 0x37, 0x30],
  ] },
};

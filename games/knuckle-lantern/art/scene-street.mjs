// Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
// Scene 0, the market street: Bao's stall with its empty hook, then grills, noodles, tea and masks down the street.

import {
  BODIES, BUCKETS, BUN, CAT, CRATE_SIDE, DUCK, FISH, FLOWERS, GRILL_COOK, HANZI, HEADS, MASK, MASK_CAT, NEAR_BUNS,
  NEAR_CHILD, NEAR_HEAD, NEAR_STOOL, NOODLE_COOK, POT, ROOF_CAT, STEAMER, TEAPOT, TEA_LADY, WATER_TANK, WAVER,
} from "./street-shapes.mjs";
import { SIGN_HANZI, burst, lantern, neonMask, neonText } from "./bg-shapes.mjs";

const FRAMES = 4;
const [ROOFS, STALLS, SHOPPERS] = [48, 72, 104];
const [ROOFS_WIDE, STALLS_WIDE, SHOPPERS_WIDE] = [328, 376, 400];
const [HUD, WARM, PINK, COOL] = [0, 1, 2, 3];
const sway = (f, phase = 0) => [0, 1, 0, -1][(f + phase) % 4];
const area = (pic, x, y, w, h, p) => pic.palette(x >> 3, y >> 3, (x + w - 1) >> 3, (y + h - 1) >> 3, p);

// Puffs that climb 16 lines in a loop and thin out on the way.
function steam(pic, cx, bottom, top, f, colour = 3) {
  for (let k = 0; k < 2; k++) {
    for (let y0 = bottom; y0 > top - 16; y0 -= 16) {
      const cy = y0 - k * 8 - f * 4;
      const up = bottom - cy;
      if (up < 0) continue;
      const x = cx + [0, 2, 3, 1, -1, -2][(up >> 2) % 6];
      const r = 2.6 + up / 8;
      pic.each(Math.floor(x - r), Math.floor(cy - r), Math.ceil(r * 2) + 1, Math.ceil(r * 2) + 1, (px, py) => {
        if (py < top || py > bottom) return null;
        const d = Math.hypot(px - x, (py - cy) * 1.2) / r;
        return d < 0.8 - up / 40 || (up > 8 && d < 1 && (px + py) & 1) ? colour : null;
      });
    }
  }
}

function facade(pic, x, w, top, storeys, f) {
  pic.rect(x, top, w, 64 - top, 1);
  pic.rect(x - 1, top, w + 2, 1, 2);
  pic.rect(x + w - 1, top + 1, 1, 63 - top, 0);
  storeys.forEach((row, n) => [...row].forEach((kind, i) => {
    const [wx, wy] = [x + 1 + i * 8, top + 2 + n * 7];
    const glass = { d: 0, y: 2, w: 3, p: 2, c: 2, t: f % 3 ? 2 : 3 }[kind];
    if (glass === undefined) return;
    pic.rect(wx, wy, 6, 5, 0);
    pic.rect(wx + (glass ? 0 : 1), wy, glass ? 6 : 4, 4, glass);
    if (kind === "p") {
      const at = wx + 2 + (f >> 1);
      pic.rect(at, wy + 1, 2, 1, 0);
      pic.rect(at - 1, wy + 2, 4, 2, 0);
    }
    if (kind === "c") {
      pic.rect(wx, wy, 2, 4, 3);
      pic.rect(wx + 4, wy, 1, 4, 3);
    }
    if (kind === "y") pic.rect(wx + 3, wy, 1, 4, 0);
    if (kind === "d") pic.set(wx + 2, wy + 1, 1);
  }));
}

function washing(pic, x, y, w, f) {
  pic.line(x, y, x + w, y, 1);
  [[1, 3, "shirt"], [9, 2, "legs"], [16, 3, "sheet"]].forEach(([at, v, kind], i) => {
    const lean = sway(f, i);
    for (let j = 0; j < 8; j++) {
      const px = x + at + Math.round((lean * j) / 7);
      if (kind === "shirt") pic.rect(j < 3 ? px - 1 : px, y + 1 + j, j < 3 ? 7 : 5, j < 7 ? 1 : 0, v);
      else if (kind === "legs") {
        pic.rect(px, y + 1 + j, j < 2 ? 5 : 2, 1, v);
        if (j > 1) pic.rect(px + 3, y + 1 + j, 2, 1, v);
      } else pic.rect(px, y + 1 + j, 6, j < 6 ? 1 : 0, j === 4 ? 2 : v);
    }
  });
}

function nightSky(pic) {
  pic.each(0, ROOFS, ROOFS_WIDE, 16, (x, y) => {
    const deep = y - ROOFS;
    if (deep < 5) return (x * 5 + y * 3) % 8 === 0 ? 1 : 0;
    if (deep < 10) return (x + y) & 1 && (x + deep) % 4 < 2 ? 1 : 0;
    return (x + y) & 1;
  });
}

function bulbs(pic, x, y, w, h, f) {
  for (let i = 0; i < w; i += 2) {
    const on = ((i >> 1) + f) % 4 < 2;
    pic.set(x + i, y, on ? 3 : 2);
    pic.set(x + w - 1 - i, y + h - 1, on ? 3 : 2);
  }
  for (let j = 2; j < h - 1; j += 2) {
    const on = ((j >> 1) + f) % 4 < 2;
    pic.set(x + w - 1, y + j, on ? 3 : 2);
    pic.set(x, y + h - 1 - j, on ? 3 : 2);
  }
}

function roofs(pic, f) {
  area(pic, 0, 48, ROOFS_WIDE, 16, HUD);
  nightSky(pic);
  facade(pic, 1, 31, 50, ["ydpy", "cywd"], f);

  area(pic, 32, 48, 48, 16, PINK);
  pic.rect(32, 48, 48, 16, 0);
  bulbs(pic, 32, 48, 48, 16, f);
  neonText(pic, 35, 51, "BAO", f === 2 ? 2 : 3);
  neonMask(pic, 63, 50, SIGN_HANZI.bun, f === 0 ? 3 : 2);

  area(pic, 80, 48, 16, 16, COOL);
  pic.rect(80, 48, 16, 16, 0);
  pic.rect(81, 49, 14, 14, 1);
  pic.stamp(82, 51, FISH, { 3: f === 1 ? 2 : 3 });
  for (const x of [83, 89]) pic.rect(x + (f >> 1), 60, 3, 1, 3);
  facade(pic, 97, 30, 49, ["ywd", "cpy"], f);
  facade(pic, 128, 24, 60, [], f);
  washing(pic, 128, 49, 23, f);
  for (const x of [131, 139, 147]) pic.rect(x, 61, 4, 2, 2);
  facade(pic, 153, 22, 62, [], f);
  pic.stamp(154, 48, WATER_TANK);
  facade(pic, 177, 30, 50, ["  t", "  d"], f);
  pic.rect(179, 52, 15, 11, 0);
  pic.rect(180, 53, 13, 9, 2);
  pic.stamp(182, 54, f & 1 ? WAVER : WAVER.map((row) => row.replaceAll("w", ".")), { w: 0 });
  pic.rect(180, 62, 13, 1, 3);
  pic.disc(219.5, 57, 9.5, 9, (x, y) => ((x - 216) ** 2 + (y - 54) ** 2 > 80 && (x + y) & 1 ? 2 : 3));
  for (const [x, y] of [[215, 53], [216, 53], [215, 54], [221, 57], [222, 57], [218, 60], [224, 52]]) pic.set(x, y, 2);
  pic.rect(208, 62, 25, 2, 0);
  pic.stamp(214, 54, ROOF_CAT);
  pic.line(224, 61, 226 + (f >> 1), 57, 0);
  facade(pic, 233, 22, 57, ["yc"], f);
  pic.rect(243, 48, 1, 9, 3);
  for (const [y, half] of [[48, 3], [50, 5], [52, 7]]) pic.rect(243 - half, y, half * 2 + 1, 1, 3);

  area(pic, 256, 48, 32, 16, COOL);
  pic.rect(256, 48, 32, 16, 1);
  pic.rect(256, 48, 32, 1, 2);
  pic.rect(256, 63, 32, 1, 2);
  neonMask(pic, 258, 51, HANZI.night, f === 3 ? 2 : 3, 0);
  neonMask(pic, 273, 51, HANZI.market, f === 1 ? 2 : 3, 0);

  area(pic, 288, 48, 40, 16, WARM);
  pic.rect(288, 48, 40, 16, 0);
  facade(pic, 289, 14, 53, ["y"], f);
  pic.stamp(305, 51, TEAPOT, { 2: f & 1 ? 2 : 3 });
  bulbs(pic, 304, 48, 20, 16, f);
}

const AWNINGS = {
  stripes: (i, y) => {
    const u = i & 7;
    if (y > (u === 0 || u === 7 ? 5 : u === 1 || u === 6 ? 6 : 7)) return 0;
    if (y === 0) return 1;
    return (i >> 3) & 1 ? 3 : 2;
  },
  points: (i, y) => {
    const u = i & 7;
    const end = 3 + Math.min(u, 7 - u);
    if (y > end + 1) return 0;
    if (y > end) return 2;
    return y < 2 ? 3 : (i >> 3) & 1 ? 1 : 3;
  },
  dots: (i, y) => {
    if (y > 5) return i & 1 ? 0 : 3;
    if (y === 5) return 3;
    return (i & 7) > 1 && (i & 7) < 5 && y > 0 && y < 4 && !((i & 7) !== 3 && y !== 2) ? 3 : 2;
  },
  tiles: (i, y) => {
    const u = i & 7;
    if (y > 5) return u > 1 && u < 5 && y === 6 ? 2 : 0;
    if (y === 5) return u < 6 ? 3 : 0;
    return u === 6 || u === 7 ? 0 : u === 1 ? 3 : u === 5 ? 1 : 2;
  },
};
const awning = (pic, x, w, kind) => pic.each(x, STALLS, w, 8, (px, y) => AWNINGS[kind](px - x, y - STALLS));

function hung(pic, x, f, phase) {
  area(pic, x, 80, 16, 16, WARM);
  pic.rect(x, 72, 16, 24, 0);
  pic.each(x, 80, 16, 16, (px, y) => (Math.hypot(px - x - 7.5, y - 86) < 9 && (px + y) & 1 ? 1 : null));
  pic.rect(x + 7, 72, 2, 8, 2);
  pic.stamp(x + 5, 74, ["223322", ".2332.", "..22.."]);
  lantern(pic, x + 1, 80, sway(f, phase));
}

function wall(pic, x, w, p) {
  area(pic, x, 80, w, 16, p);
  pic.each(x, 80, w, 16, (px, y) => (y < 81 ? 0 : 1));
}

function board(pic, x, p, mask, f, fill = 2) {
  area(pic, x, 80, 16, 16, p);
  pic.rect(x, 80, 16, 16, fill);
  pic.rect(x, 80, 16, 1, 0);
  pic.rect(x, 95, 16, 1, 0);
  pic.rect(x, 80, 1, 16, 0);
  pic.rect(x + 15, 80, 1, 16, 0);
  neonMask(pic, x + 1, 82, mask, f ? 3 : fill === 2 ? 3 : 2, 0);
}

function baoStall(pic, f) {
  awning(pic, 0, 80, "stripes");
  wall(pic, 0, 32, WARM);
  pic.stamp(4, 80, STEAMER);
  board(pic, 32, WARM, SIGN_HANZI.bun, 1);
  wall(pic, 48, 32, WARM);
  pic.stamp(51, 80, STEAMER);
  for (const y of [84, 90]) {
    pic.rect(71, y + 4, 9, 1, 3);
    pic.stamp(72, y, ["..33...", ".3333..", "333333.", "233332."]);
  }
  steam(pic, 60, 80, 72, f);

  area(pic, 80, 80, 32, 16, PINK);
  pic.rect(80, 72, 32, 24, 0);
  pic.rect(80, 72, 2, 24, 3);
  pic.rect(82, 73, 25, 2, 3);
  pic.line(83, 80, 89, 75, 2);
  pic.rect(106, 72, 2, 4, 3);
  pic.rect(97, 75, 2, 3, 3);
  pic.stamp(92, 76, [".....33..", ".....333.", "......333", "33.....33", "333...333", ".3333333.", "..33333.."]);
  const lean = sway(f);
  pic.rect(96, 82, 1, 4, 2);
  pic.rect(96 + lean, 86, 1, 2, 2);
  pic.set(95 + lean, 88, 2);
  pic.set(97 + lean, 88, 2);
  for (const x of [83, 91, 99]) pic.stamp(x + (x > 90 ? 1 : 0), 90, BUN);
  pic.rect(82, 95, 30, 1, 2);
}

function grillStall(pic, f) {
  awning(pic, 112, 64, "points");
  wall(pic, 112, 16, WARM);
  pic.rect(112, 81, 16, 1, 3);
  pic.stamp(112, 82, DUCK);
  pic.stamp(120, 82, DUCK, {}, f === 1 || f === 2);
  wall(pic, 128, 16, PINK);
  pic.stamp(127, 80, GRILL_COOK);
  wall(pic, 144, 16, WARM);
  const up = [0, 2, 4, 2][f];
  pic.rect(144, 88 - up, 3, 2, 3);
  pic.disc(149, 86 - up, 3.5, 3.5, (x, y) => ((x + y) & 1 ? 3 : 2));
  for (let i = 0; i < 16; i++) {
    const high = [2, 4, 3, 5][(i * 3 + f * 5 + (i >> 2)) & 3];
    pic.rect(144 + i, 91 - high, 1, high, 2);
    pic.rect(144 + i, 91 - (high >> 1), 1, high >> 1, 3);
  }
  for (const i of [2, 7, 12]) pic.rect(144 + i, 87, 2, 4, i === 7 ? 1 : 0);
  pic.rect(144, 91, 16, 1, 3);
  pic.each(144, 92, 16, 4, (x) => ((x & 3) === 0 ? 1 : 2));
  steam(pic, 153, 84, 72, f, 3);
  board(pic, 160, COOL, SIGN_HANZI.skewer, f !== 1, 1);
}

function noodleStall(pic, f) {
  awning(pic, 192, 64, "dots");
  board(pic, 192, COOL, SIGN_HANZI.noodle, f !== 3, 1);
  wall(pic, 208, 32, PINK);
  pic.stamp(208, 80, NOODLE_COOK);
  const lift = [0, 2, 3, 1][f];
  pic.stamp(224, 86, POT);
  pic.rect(222, 83 - lift + 1, 12, 1, 2);
  for (let i = 0; i < 4; i++) pic.rect(226 + i * 2, 84 - lift, 1, 5 + lift, 3);
  pic.rect(220, 83 - lift, 3, 3, 3);
  steam(pic, 235, 84, 72, f);
  wall(pic, 240, 16, WARM);
  for (const [x, y] of [[241, 92], [241, 89], [241, 86], [249, 92], [249, 89]]) {
    pic.stamp(x, y, ["3333333", "2333332", ".22222."]);
  }
  pic.stamp(249, 83, [".3.3...", "..3.3..", "3333333", "2222222", ".22222."].map((r, j) => (
    j < 2 && f & 1 ? [...r].reverse().join("") : r)));
}

function teaStall(pic, f) {
  awning(pic, 272, 64, "tiles");
  board(pic, 272, WARM, HANZI.tea, 1);
  wall(pic, 288, 16, WARM);
  pic.stamp(288, 85, TEAPOT);
  steam(pic, 290, 86, 72, f);
  wall(pic, 304, 16, PINK);
  pic.stamp(305, 80 + (f === 2 ? 1 : 0), TEA_LADY);
  wall(pic, 320, 16, COOL);
  for (const y of [82, 89]) {
    for (const [i, v] of [[0, 2], [5, 3], [10, 2]]) {
      pic.rect(321 + i, y + 1, 4, 5, v);
      pic.rect(322 + i, y, 2, 1, 3);
      pic.rect(322 + i, y + 3, 2, 2, v === 3 ? 0 : 3);
    }
    pic.rect(320, y + 6, 16, 1, 0);
  }
}

function toyStall(pic, f) {
  awning(pic, 336, 40, "stripes");
  wall(pic, 336, 16, PINK);
  pic.stamp(338, 82 + (f === 1 ? 1 : 0), MASK_CAT);
  wall(pic, 352, 16, COOL);
  pic.each(352, 80, 16, 16, (x, y) => {
    const [dx, dy] = [x - 359.5, y - 87];
    const d = Math.hypot(dx, dy);
    if (d > 7) return y > 93 && Math.abs(dx) < 1 ? 3 : null;
    const turn = ((Math.atan2(dy, dx) / Math.PI) * 4 + 8 + f * 0.5 + d * 0.12) % 2;
    return d < 1.2 ? 3 : turn < 1 ? 3 : 2;
  });
  wall(pic, 368, 16, PINK);
  pic.stamp(369, 83, MASK);
}

function stalls(pic, f) {
  area(pic, 0, 64, STALLS_WIDE, 16, PINK);
  baoStall(pic, f);
  grillStall(pic, f);
  hung(pic, 176, f, 0);
  noodleStall(pic, f);
  hung(pic, 256, f, 2);
  teaStall(pic, f);
  toyStall(pic, f);
}

function person(pic, x, head, body, f, { phase = 0, holds = null } = {}) {
  const down = (f + phase) % 4 < 2 ? 1 : 0;
  const face = HEADS[head];
  pic.stamp(x, 112, BODIES[body]);
  pic.stamp(x, SHOPPERS + down, down ? face.slice(0, 7) : face);
  if (!holds) return;
  const eats = (f + phase) % 4 > 1;
  const y = eats ? 109 : 112;
  if (holds === "skewer") {
    pic.rect(x + 11, y - 4, 1, 8, 3);
    pic.rect(x + 10, y - 4, 3, 2, 2);
    pic.rect(x + 10, y - 1, 3, 2, 2);
    pic.rect(x + 10, 113, 3, 3, 3);
  } else if (holds === "bun") {
    pic.stamp(x + 7, y - 1, [".333.", "33333", "33333"]);
    pic.rect(x + 9, y + 2, 3, 4, 3);
  } else if (holds === "bowl") {
    pic.stamp(x + 2, 112, ["33333333", "22222222", ".222222."]);
    pic.rect(x + 7, y - 3, 1, 4, 2);
    pic.rect(x + 9, y - 3, 1, 4, 2);
  } else if (holds === "balloon") {
    const lean = sway(f, phase);
    pic.disc(x + 15 + lean, 107.5, 3.5, 3.6, 2);
    pic.set(x + 14 + lean, 106, 3);
    pic.line(x + 15 + lean, 111, x + 12, 116, 3);
  }
}

function bicycle(pic, x) {
  for (const cx of [x + 6, x + 25]) {
    pic.each(cx - 7, 105, 15, 15, (px, y) => {
      const d = Math.hypot(px - cx, y - 113);
      if (d < 6.6 && d > 5.3) return 3;
      return d < 5.3 ? ((px === cx || y === 113) ? 2 : 0) : null;
    });
  }
  pic.line(x + 6, 113, x + 11, 107, 3);
  pic.line(x + 11, 107, x + 21, 107, 3);
  pic.line(x + 21, 107, x + 14, 114, 3);
  pic.line(x + 14, 114, x + 6, 113, 3);
  pic.line(x + 11, 106, x + 14, 114, 3);
  pic.line(x + 20, 104, x + 25, 113, 3);
  pic.rect(x + 8, 105, 6, 1, 2);
  pic.rect(x + 17, 104, 5, 1, 3);
  pic.each(x + 23, 104, 8, 5, (px, y) => ((px + y) & 1 ? 3 : 2));
}

function shoppers(pic, f) {
  area(pic, 0, 104, SHOPPERS_WIDE, 8, PINK);
  area(pic, 0, 112, SHOPPERS_WIDE, 8, WARM);
  pic.each(0, 104, SHOPPERS_WIDE, 8, (x, y) => (y < 109 || (x + y) & 1 ? 1 : 0));
  pic.each(0, 112, SHOPPERS_WIDE, 8, (x, y) => ((x + y) & 1 && y < 117 ? 1 : 0));
  person(pic, 2, "bob", "plain", f);
  person(pic, 17, "cap", "stripes", f, { phase: 1 });
  person(pic, 34, "topknot", "stripes", f, { phase: 2, holds: "bun" });
  person(pic, 50, "elder", "scarf", f);
  person(pic, 65, "back", "back", f, { phase: 3 });
  pic.stamp(82, 112, CRATE_SIDE);
  pic.stamp(84, 104, CAT);
  pic.line(94, 110, 95 + (f >> 1), 106, 3);
  person(pic, 100, "spiky", "plain", f, { phase: 1 });
  person(pic, 116, "cap", "apron", f, { phase: 2, holds: "skewer" });
  person(pic, 133, "bob", "scarf", f, { phase: 3 });
  person(pic, 148, "straw", "stripes", f);
  bicycle(pic, 163);
  person(pic, 197, "glasses", "plain", f, { phase: 1 });
  person(pic, 212, "spiky", "stripes", f, { phase: 2, holds: "bowl" });
  person(pic, 227, "back", "back", f);
  person(pic, 242, "topknot", "apron", f, { phase: 3, holds: "balloon" });
  person(pic, 263, "elder", "plain", f, { phase: 2 });
  person(pic, 278, "bob", "stripes", f, { phase: 1 });
  pic.stamp(294, 104, FLOWERS);
  pic.stamp(294, 112, BUCKETS);
  person(pic, 319, "straw", "apron", f, { phase: 3 });
  person(pic, 335, "cap", "scarf", f, { phase: 0, holds: "skewer" });
  person(pic, 351, "glasses", "stripes", f, { phase: 2 });
  person(pic, 366, "topknot", "plain", f, { phase: 1, holds: "bun" });
  person(pic, 382, "spiky", "scarf", f, { phase: 3 });
}

// Each strip has four slabs to its width and all slide by the same share of it, so the joints fan out from one
// point and stay in line during the walk. `mid` is where that point lies in the strip, under the first lantern.
const PAVING = [
  { mid: 88, tops: [0, 4, 10], from: 0, to: 0.12 },
  { mid: 72, tops: [0, 7], from: 0.12, to: 0.36 },
  { mid: 56, tops: [0], from: 0.36, to: 0.6 },
  { mid: 24, tops: [0, 16], from: 0.6, to: 1 },
  { mid: 184, tops: [0] },
];

function paving(piece, strip) {
  const { mid, tops } = PAVING[strip];
  const long = piece.w / 4;
  tops.forEach((top, n) => {
    const end = tops[n + 1] ?? piece.h;
    const shift = (n + strip) & 1 ? long / 2 : 0;
    piece.each(0, top, piece.w, end - top, (x, y) => {
      const u = (x - mid - shift + piece.w * 2) % long;
      const corner = (u === 1 || u === long - 1) && (y === top || y === end - 2);
      return u === 0 || y === end - 1 || (corner && strip > 1) ? 0 : 1;
    });
    if (strip !== 2) return;
    for (let k = 0; k < 4; k += 2) {
      const x = (mid + shift + k * long + long * 0.7) % piece.w;
      piece.rect(x, top + 5, 3, 1, 0);
      piece.rect(x + 2, top + 6, 2, 1, 0);
    }
  });
}

// A light drawn out down the wet stones: brightest in the middle, thinning to the sides and toward the viewer.
const THREADS = [0.22, 0.5, 0.75, 1, 0.9, 0.62, 0.4, 0.16];
function smear(piece, strip, at, f) {
  const { from, to } = PAVING[strip];
  const apart = strip === 3 ? 3 : 2;
  THREADS.forEach((long, k) => {
    const x = at + (k - 4) * apart + 1;
    for (let y = 0; y < piece.h; y++) {
      const down = from + ((to - from) * y) / piece.h;
      const worn = down > long * 0.6 && (y + k * 3 + f) % 4 < 2;
      if (down < long && !worn && piece.get(x, y) === 1) piece.set(x, y, 2);
    }
  });
  for (const [dx, y, w] of [[-5, 13, 5], [1, 7, 4], [-4, 22, 6], [2, 28, 5]]) {
    if (y < piece.h - 2) piece.each(at + dx + sway(f, y), y, w, 1, (x, py) => (piece.get(x, py) ? 2 : null));
  }
}

// 夜市 and an arrow down the street, painted on the stones long ago; worn to stripes.
function stencil(piece) {
  const paint = (x, y) => {
    if (y % 2 === 0) piece.set(x, y, 2);
  };
  [[HANZI.night, 38], [HANZI.market, 66]].forEach(([glyph, left]) => glyph.forEach((row, j) => (
    [...row].forEach((ch, i) => {
      if (ch !== "#") return;
      for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) paint(left + i * 2 + dx, 6 + j * 2 + dy);
    }))));
  for (let y = 7; y < 25; y++) {
    const tip = 9 - Math.abs(y - 15.5);
    for (let x = 120; x < 136 + tip * 1.6; x++) if (x >= 136 || Math.abs(y - 15.5) < 4) paint(x, y);
  }
}

// Seen from behind: dark, with the stalls' light along the top edge.
function onlooker(piece, x, y, picture, rim, flip = false) {
  const solid = (i, j) => (picture[j]?.[flip ? picture[0].length - 1 - i : i] ?? ".") !== ".";
  picture.forEach((row, j) => [...row].forEach((_, i) => {
    if (!solid(i, j)) return;
    const lit = !solid(i, j - 1) || (j < 13 && (!solid(i - 1, j) || !solid(i + 1, j)));
    const hair = j > 3 && j < 13 && (i * 5 + j * 2) % 11 === 0;
    piece.set(x + i, y + j, lit ? rim : hair ? 1 : 0);
  }));
}

function floor(piece, strip, f) {
  const tint = (x, y, w, h, p) => {
    for (let r = y >> 4; r < (y + h) >> 4; r++) for (let c = x >> 4; c < (x + w) >> 4; c++) piece.pal[r][c] = p;
  };
  const { mid } = PAVING[strip];
  if (strip < 4) {
    const other = (mid + piece.w / 2) % piece.w;
    if (strip === 3) tint(0, 0, 32, 32, WARM);
    else tint(mid - 8, 0, 16, 16, WARM);
    paving(piece, strip);
    if (strip === 3) stencil(piece);
    smear(piece, strip, mid, f);
    smear(piece, strip, other, f);
    return;
  }
  tint(32, 16, 32, 16, WARM);
  tint(96, 0, 64, 32, WARM);
  paving(piece, strip);
  onlooker(piece, 2, 8, NEAR_HEAD, 2);
  piece.stamp(34, 16, NEAR_BUNS);
  piece.stamp(70, 16, NEAR_STOOL);
  onlooker(piece, 98, 8 + (f >> 1), NEAR_HEAD, 3, true);
  lantern(piece, 129, 16, 0);
  onlooker(piece, 163, 12, NEAR_CHILD, 2);
}

function festivalSky(pic, f) {
  roofs(pic, f);
  for (const [from, to] of [[0, 32], [96, 256]]) {
    pic.each(from, ROOFS, to - from, 16, (x, y) => (y < 51 && (x + y) & 1 ? 0 : 1));
    for (let x = from; x < to; x += 16) {
      const top = 57 + ((x >> 4) * 5) % 4;
      pic.rect(x, top, 15, 64 - top, 0);
      pic.rect(x + 2, 61, 11, 2, 0);
      for (const i of [2, 6, 10]) pic.rect(x + i, 61, 2, 2, (i + (x >> 4)) % 3 ? 2 : 3);
    }
  }
  for (const [x, step] of [[112, 0], [152, 4], [240, 2]]) burst(pic, x, 55, (f * 2 + step) & 7);
  for (const [x, start] of [[4, 3], [18, 11], [98, 6], [110, 9], [124, 2], [138, 13], [166, 7], [178, 0], [192, 10],
    [206, 4], [220, 14]]) {
    const y = ROOFS + ((((start - f * 4) % 16) + 16) % 16);
    ["..22222..", ".2233322.", ".2333332.", ".2333332.", ".2233322.", "..22222..", "...212..."].forEach((row, j) => {
      const at = ROOFS + ((y - ROOFS + j) % 16);
      if (at < 61) pic.stamp(x, at, [row]);
    });
  }
}

const COLOURS = [
  [0x0f, 0x04, 0x28, 0x30],
  [0x0f, 0x05, 0x16, 0x27],
  [0x0f, 0x04, 0x25, 0x37],
  [0x0f, 0x05, 0x15, 0x2c],
];

export const scene = {
  name: "street",
  title: "MARKET STREET",
  sheets: "street-",
  kb: 44,
  bands: [
    { line: 40, move: 28, bank: "roofs", frames: FRAMES, rate: 11, name: "flats and roof signs" },
    { line: 64, move: 72, bank: "stalls", frames: FRAMES, rate: 9, name: "stalls" },
    { line: 96, move: 94, bank: "shoppers", frames: FRAMES, rate: 10, name: "shoppers" },
  ],
  separators: { 5: "00010101", 8: "00030000", 12: "02111011", 15: "02110000" },
  pals: COLOURS,
  cycles: [
    { pal: WARM, rate: 8, colours: [
      [0x05, 0x16, 0x27], [0x05, 0x16, 0x27], [0x05, 0x16, 0x28], [0x05, 0x16, 0x38], [0x05, 0x16, 0x28],
    ] },
    { pal: COOL, rate: 7, colours: [
      [0x05, 0x15, 0x2c], [0x05, 0x15, 0x2c], [0x05, 0x15, 0x3c], [0x05, 0x15, 0x2c], [0x05, 0x15, 0x2c],
    ] },
  ],
  steam: {
    hold: 4,
    pals: [[0x0f, 0x13, 0x32, 0x30], [0x0f, 0x03, 0x32, 0x30], [0x0f, 0x03, 0x32, 0x30], [0x0f, 0x03, 0x32, 0x30]],
  },
  paint(pic, f) {
    roofs(pic, f % FRAMES);
    stalls(pic, f % FRAMES);
    shoppers(pic, f % FRAMES);
  },
  floor: { frames: 4, rate: 14, share: 1, near: 1, paint: floor },
  festival: {
    frames: FRAMES,
    hold: 4,
    pals: [[0x0f, 0x14, 0x28, 0x30], [0x0f, 0x05, 0x27, 0x38], [0x0f, 0x04, 0x27, 0x38], [0x0f, 0x05, 0x15, 0x28]],
    paint(pic, f) {
      festivalSky(pic, f);
      stalls(pic, f);
      shoppers(pic, f);
    },
  },
};

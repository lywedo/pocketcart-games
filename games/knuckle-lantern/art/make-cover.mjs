// Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
// Draws the cover at 480x256 and writes it, doubled, to assets/cover.png. Usage: node art/make-cover.mjs

import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { writeIndexed } from "../tools/pngio.mjs";
import { font8x8 } from "./lib.mjs";
import { HANZI } from "./letters.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const W = 480;
const H = 256;
const TAU = Math.PI * 2;

const palette = [];
const byHex = new Map();
function ink(hex) {
  if (!byHex.has(hex)) {
    byHex.set(hex, palette.length);
    palette.push([1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)));
  }
  return byHex.get(hex);
}
const ramp = (text) => text.split(" ").map(ink);

const INK = ink("#14081c");
const NIGHT = ramp("#0a0620 #140a34 #240e4e #3c1470 #5c1c90 #8a2aa4 #c03ca4 #f0589c #ff8474 #ffb058 #ffd878 #fff6cc");
const PINK = ramp("#5c1070 #b0208c #ff4cb8 #ffb4ec");
const CYAN = ramp("#0c3c70 #1480b0 #2ce0f0 #d0ffff");
const FLOOR_NAVY = ramp("#0a0a2c #0c1a50 #123078 #2450a8 #4c84d8");
const FLOOR_PLUM = ramp("#1c0838 #3c0c60 #641488 #9428a8 #d050c8");
const STEEL = ramp("#1c1834 #3c3c64 #7078a0 #c8d4ec");
const SKIN = ramp("#a8483c #e08a5c #ffc890 #ffeccc");
const SKIN_BOSS = ramp("#7c3458 #c4687c #f8a89c #ffd4bc");
const RED = ramp("#5c0c28 #a01430 #e02c30 #ff6c48");
const TROUSERS = ramp("#3c0c2c #6c1430 #a81c34 #d84040");
const HAIR = ramp("#14081c #14081c #2a1838 #54407c");
const JACKET = ramp("#5c4c84 #a090bc #ece4ec #ffffff");
const COAL = ramp("#14081c #1c1028 #30203c #5c3c50");
const ORANGE = ramp("#8c2c1c #cc4c18 #f88820 #ffc850");
const WHITE = ramp("#8c7c9c #c8bccc #f4ece4 #ffffff");
const PAPER = ramp("#8c1424 #d42c20 #ff6c20 #ffb030 #ffe470 #fffad8");
const OLD_PAPER = ramp("#f88820 #ffc850 #ffe470 #fff0b4 #fffce4");
const FESTIVE =ramp("#5c0c28 #a01028 #d81c24 #f83c24 #ff7c30 #ffc458");
const MOON = ramp("#5c6ca0 #88a0c8 #b4cce4 #dcecf4");
const WOOD = ramp("#180c20 #2c1428 #48202c #6c3430 #985034 #c87840");
const GATE = ramp("#3c1018 #8c3c10 #d88418 #ffc430 #ffec84 #fffce0");
const LACQUER = ramp("#3c0818 #7c1020 #c02428 #f05838");
const JADE = ramp("#0c3c3c #147060 #30b48c #9cf4c8");
const CHILI = ramp("#742010 #c04810 #ff8c1c #ffcc5c");
const MOCHI = ramp("#741458 #c02888 #ff60b8 #ffb8e4");
const RICE = ramp("#a884bc #dcc4e0 #fff4f4 #ffffff");
const NOODLE = ramp("#7c4c14 #cc9018 #ffdc30 #fff8a8");
const GRAPE = ramp("#2c0c5c #5c1ca0 #9840e0 #cc90ff");

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const bayer = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
const dither = (x, y, v, colours) => colours[Math.max(0, Math.min(colours.length - 1, Math.floor(v + bayer(x, y))))];

let seed = 20261223;
function rnd() {
  seed = (Math.imul(seed, 1103515245) + 12345) >>> 0;
  return (seed >>> 8) / 0x1000000;
}
const between = (a, b) => a + (b - a) * rnd();

const newLayer = () => new Int16Array(W * H).fill(-1);
const canvas = newLayer();
let target = canvas;

function onLayer(draw) {
  const before = target;
  const made = newLayer();
  target = made;
  draw();
  target = before;
  return made;
}

const newMask = () => new Uint8Array(W * H);
const has = (m, x, y) => x >= 0 && y >= 0 && x < W && y < H && m[y * W + x] === 1;
const maskOf = (made) => Uint8Array.from(made, (v) => (v >= 0 ? 1 : 0));

function plot(x, y, c) {
  if (x >= 0 && y >= 0 && x < W && y < H) target[y * W + x] = c;
}

function eachPixel(fn) {
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) fn(x, y);
}

function paint(m, colour) {
  const pick = typeof colour === "function" ? colour : () => colour;
  eachPixel((x, y) => {
    if (m[y * W + x]) target[y * W + x] = pick(x, y);
  });
}

function stamp(made) {
  made.forEach((v, i) => {
    if (v >= 0) target[i] = v;
  });
}

function fill(...rings) {
  const m = newMask();
  for (let y = 0; y < H; y++) {
    const cy = y + 0.5;
    const cuts = [];
    for (const ring of rings) {
      ring.forEach(([ax, ay], i) => {
        const [bx, by] = ring[(i + 1) % ring.length];
        if (ay <= cy !== by <= cy) cuts.push(ax + ((cy - ay) / (by - ay)) * (bx - ax));
      });
    }
    cuts.sort((a, b) => a - b);
    for (let i = 0; i + 1 < cuts.length; i += 2) {
      const from = Math.max(0, Math.ceil(cuts[i] - 0.5));
      const to = Math.min(W, Math.ceil(cuts[i + 1] - 0.5));
      if (to > from) m.fill(1, y * W + from, y * W + to);
    }
  }
  return m;
}

function curve(points, closed, steps = 8) {
  const n = points.length;
  const at = (i) => (closed ? points[(i + n) % n] : points[Math.max(0, Math.min(n - 1, i))]);
  const out = [];
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const [p, a, b, q] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    for (let s = 0; s < steps; s++) {
      const t = s / steps;
      out.push(a.map((_, k) => 0.5 * (2 * a[k] + (b[k] - p[k]) * t + (2 * p[k] - 5 * a[k] + 4 * b[k] - q[k]) * t * t
        + (3 * a[k] - p[k] - 3 * b[k] + q[k]) * t * t * t)));
    }
  }
  if (!closed) out.push(points[n - 1]);
  return out;
}

const blob = (points) => fill(curve(points, true));

const oval = (cx, cy, rx, ry = rx, turn = 0) => Array.from({ length: 40 }, (_, i) => {
  const a = (i / 40) * TAU;
  const x = Math.cos(a) * rx;
  const y = Math.sin(a) * ry;
  return [cx + x * Math.cos(turn) - y * Math.sin(turn), cy + x * Math.sin(turn) + y * Math.cos(turn)];
});

// Points are [x, y, radius].
function tube(points, smooth = true) {
  const m = newMask();
  const path = smooth && points.length > 2 ? curve(points, false) : points;
  for (let i = 0; i + 1 < path.length; i++) {
    const [a, b] = [path[i], path[i + 1]];
    const steps = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) * 2) || 1;
    for (let s = 0; s <= steps; s++) {
      const [cx, cy, r] = a.map((v, k) => v + ((b[k] - v) * s) / steps);
      for (let y = Math.floor(cy - r); y <= cy + r; y++) {
        for (let x = Math.floor(cx - r); x <= cx + r; x++) {
          if (x >= 0 && y >= 0 && x < W && y < H && Math.hypot(x + 0.5 - cx, y + 0.5 - cy) <= r) m[y * W + x] = 1;
        }
      }
    }
  }
  return m;
}

function union(...masks) {
  const m = newMask();
  for (const one of masks) one.forEach((v, i) => (m[i] |= v));
  return m;
}
const both = (a, b) => a.map((v, i) => v & b[i]);
const minus = (a, b) => a.map((v, i) => (v && !b[i] ? 1 : 0));

function grow(m, r, dx = 0, dy = 0) {
  const spots = [];
  for (let y = -Math.ceil(r); y <= r; y++) {
    for (let x = -Math.ceil(r); x <= r; x++) if (Math.hypot(x, y) <= r + 0.2) spots.push([x + dx, y + dy]);
  }
  const out = newMask();
  eachPixel((x, y) => {
    if (!m[y * W + x]) return;
    for (const [sx, sy] of spots) {
      if (x + sx >= 0 && x + sx < W && y + sy >= 0 && y + sy < H) out[(y + sy) * W + x + sx] = 1;
    }
  });
  return out;
}

// Ramps run deep, shade, base, light; the light comes from (lx, ly).
function shade(m, colours, { lx = -0.45, ly = -0.9, dark = 6, light = 2.5, line = INK, edge = 1 } = {}) {
  if (edge) paint(minus(grow(m, edge), m), line);
  const off = (x, y, k) => !has(m, Math.round(x + lx * k), Math.round(y + ly * k));
  paint(m, (x, y) => {
    if (light && off(x, y, light)) return colours[3];
    if (off(x, y, -dark * 0.4)) return colours[0];
    if (off(x, y, -dark)) return colours[1];
    return colours[2];
  });
  return m;
}

const frame = (ox, oy, size = 1, turn = 0, flip = 1) => {
  const c = Math.cos(turn) * size;
  const s = Math.sin(turn) * size;
  const at = ([x, y, r]) => {
    const p = [ox + x * flip * c - y * s, oy + x * flip * s + y * c];
    return r === undefined ? p : [...p, r * size];
  };
  return (points) => points.map(at);
};

const line = (points, r, colour, smooth = true) => paint(tube(points.map(([x, y]) => [x, y, r]), smooth), colour);

const LANTERNS = [[6, 60, 9], [84, 11, 11], [160, 13, 10], [200, 21, 12], [454, 24, 16]];
const STRINGS = [
  { from: [62, 84], to: [252, 88], sag: 12, count: 11, big: 5.5, small: 2 },
  { from: [492, 102], to: [330, 88], sag: 8, count: 9, big: 5, small: 2 },
  { from: [62, 62], to: [262, 78], sag: 5, count: 13, big: 4, small: 1.5 },
];
const PRIZE = [303, 41, 20];
const MOON_AT = [116, 42, 38];
const GATE_X = 290;
const WOK_X = 402;
const HORIZON = 116;
const STREET_TOP = 133;

const spread = (x, y, cx, cy, size) => Math.exp(-Math.hypot(x - cx, y - cy) / size);

function glow(x, y) {
  let v = 0;
  for (const [cx, cy, r] of LANTERNS) v += 3.4 * spread(x, y, cx, cy, r * 1.3);
  v += 4.5 * spread(x, (y - 100) * 0.9 + 100, GATE_X, 100, 34);
  return v + 12 * spread(x, y, PRIZE[0], PRIZE[1], 24);
}

function ray(x, y) {
  const a = Math.atan2(y - PRIZE[1], x - PRIZE[0]);
  const far = Math.hypot(x - PRIZE[0], y - PRIZE[1]);
  return Math.sin(a * 18 + 0.6) > 0.35 && far > 27 ? 1.3 * Math.exp(-far / 130) : 0;
}

function drawSky() {
  eachPixel((x, y) => {
    const base = 0.4 + 3.6 * (Math.min(y, 150) / 150) ** 1.5;
    plot(x, y, dither(x, y, base + glow(x, y) + ray(x, y), NIGHT));
  });
  for (let i = 0; i < 90; i++) {
    const x = Math.floor(between(0, W));
    const y = Math.floor(between(0, 90));
    if (glow(x, y) < 0.8) plot(x, y, i % 4 ? MOON[1] : MOON[3]);
  }
}

function drawMoon() {
  const [cx, cy, r] = MOON_AT;
  eachPixel((x, y) => {
    const d = Math.hypot(x - cx, y - cy);
    if (d > r && d < r + 16 && bayer(x, y) > (d - r) / 16 + 0.3) plot(x, y, NIGHT[4]);
  });
  const disc = fill(oval(cx, cy, r));
  paint(disc, (x, y) => dither(x, y, 3.1 - Math.hypot(x - cx + 10, y - cy + 9) / 17, MOON));
  for (const [x, y, a, b] of [[-19, -14, 7, 5], [21, 6, 7, 5], [-16, 17, 8, 5], [20, -20, 5, 3]]) {
    paint(both(disc, fill(oval(cx + x, cy + y, a, b))), (px, py) => dither(px, py, 1.2, MOON));
  }
}

function drawFirework(cx, cy, r, colours) {
  for (let arm = 0; arm < 16; arm++) {
    const a = (arm / 16) * TAU + r;
    const long = r * (arm % 2 ? 0.72 : 1);
    for (let k = r * 0.25; k < long; k += 1) {
      const t = k / long;
      if (t < 0.55 && Math.floor(k) % 2) continue;
      const x = Math.round(cx + Math.cos(a) * k);
      const y = Math.round(cy + Math.sin(a) * k + t * t * r * 0.18);
      plot(x, y, colours[Math.min(3, Math.floor(t * 3.6))]);
      if (t > 0.86) plot(x + 1, y, colours[3]);
    }
  }
  box(Math.round(cx) - 1, Math.round(cy) - 1, 3, 3, WHITE[3]);
}

function drawCity() {
  const rows = [
    { top: 72, vary: 30, base: 1.9, step: 20, lit: 0.26, wins: [NIGHT[6], NIGHT[7]] },
    { top: 92, vary: 24, base: 0.7, step: 26, lit: 0.42, wins: [ORANGE[2], ORANGE[3]] },
  ];
  for (const { top, vary, base, step, lit, wins } of rows) {
    for (let x0 = -6; x0 < W; ) {
      const wide = Math.floor(between(step * 0.7, step * 1.3));
      const y0 = Math.floor(top + between(-vary / 2, vary / 2));
      for (let y = y0; y < 180; y++) {
        for (let x = x0; x < x0 + wide; x++) {
          const rim = y === y0 || x === x0 ? 1.1 : 0;
          plot(x, y, dither(x, y, base + rim + glow(x, y) * 0.35, NIGHT));
        }
      }
      if (rnd() > 0.55) for (let y = y0 - 9; y < y0; y++) plot(x0 + 6, y, NIGHT[Math.round(base)]);
      for (let y = y0 + 4; y < 160; y += 6) {
        for (let x = x0 + 3; x < x0 + wide - 4; x += 5) {
          if (rnd() > lit) continue;
          const c = wins[rnd() > 0.5 ? 1 : 0];
          for (const [i, j] of [[0, 0], [1, 0], [0, 1], [1, 1], [0, 2], [1, 2]]) plot(x + i, y + j, c);
        }
      }
      x0 += wide;
    }
  }
}

function smallText(x, y, text, colour) {
  const glyphs = font8x8();
  [...text].forEach((ch, i) => glyphs[ch.charCodeAt(0)].forEach((bits, gy) => {
    for (let gx = 0; gx < 8; gx++) if ((bits >> gx) & 1) plot(x + i * 8 + gx, y + gy, colour);
  }));
}

function box(x, y, w, h, colour) {
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) plot(x + i, y + j, colour);
}

function drawNeonSign(x, y, words, tube) {
  const high = words.length * 9 + 7;
  for (let j = -7; j < high + 7; j++) {
    for (let i = -7; i < 21; i++) {
      const d = Math.max(-i, i - 13, -j, j - high + 1, 0);
      if (d && bayer(x + i, y + j) > 0.25 + d / 9) plot(x + i, y + j, tube[0]);
    }
  }
  box(x, y, 14, high, INK);
  for (const [i, j, w, h] of [[1, 1, 12, 1], [1, high - 2, 12, 1], [1, 1, 1, high - 2], [12, 1, 1, high - 2]]) {
    box(x + i, y + j, w, h, tube[2]);
  }
  [...words].forEach((ch, n) => {
    for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) smallText(x + 3 + dx, y + 4 + n * 9 + dy, ch, tube[1]);
    smallText(x + 3, y + 4 + n * 9, ch, tube[3]);
  });
}

function drawSteam(cx, foot, high, wide) {
  for (let y = 0; y < high; y++) {
    const t = y / high;
    const mid = cx + Math.sin(y / 6 + cx) * (1.5 + t * 4);
    const half = wide * (0.35 + t * 0.8);
    for (let x = Math.floor(mid - half); x <= mid + half; x++) {
      const v = (1 - Math.abs(x - mid) / half) * (1 - t) * 1.15;
      if (v > bayer(x, foot - y)) plot(x, foot - y, v > 0.62 ? RICE[1] : RICE[0]);
    }
  }
}

function drawStall(x, foot, s, [dark, bright]) {
  const px = (v) => Math.round(v * s);
  const [half, top] = [px(28), foot - px(50)];
  box(x - half, top, half * 2, foot - top, WOOD[1]);
  for (let j = 0; j < px(24); j++) {
    for (let i = 2 - half; i < half - 2; i++) {
      plot(x + i, top + px(8) + j, dither(x + i, top + j, 3.4 - Math.hypot(i, j - px(4)) / px(11), ORANGE));
    }
  }
  for (const shelf of [15, 23]) {
    box(x - half, top + px(shelf), half * 2, 1, WOOD[1]);
    for (let i = 3 - half; i < half - 4; i += 5) {
      box(x + i, top + px(shelf) - 3, 3, 3, [WHITE[2], RED[2], JADE[2], INK, WOOD[4]][Math.floor(rnd() * 5)]);
    }
  }
  box(x - half - 2, foot - px(18), half * 2 + 4, 2, WOOD[5]);
  box(x - half - 2, foot - px(18) + 2, half * 2 + 4, 1, INK);
  for (let i = -half; i < half; i += 4) box(x + i, foot - px(18) + 3, 1, px(18) - 3, WOOD[3]);
  for (const i of [-0.55, 0.5]) {
    const [bx, by] = [x + Math.round(half * i), foot - px(18)];
    for (let n = 0; n < 2; n++) {
      box(bx - px(8), by - px(5) * (n + 1), px(16), px(5), WOOD[4]);
      box(bx - px(8), by - px(5) * (n + 1), px(16), 1, WOOD[5]);
      box(bx - px(8), by - px(5) * n - 1, px(16), 1, WOOD[2]);
    }
    drawSteam(bx, by - px(10), px(30), px(8));
  }
  const strip = Math.max(3, px(7));
  for (let j = -1; j < px(13); j++) {
    const out = half + px(2) + Math.round(j * 0.45);
    for (let i = -out; i <= out; i++) {
      const stripe = Math.floor(((i / out) * (half + px(8)) + 200 * strip) / strip) & 1;
      const drop = j - px(9);
      const lobe = Math.abs((((i + 200 * strip) % strip) / strip) * 2 - 1);
      if (drop > 0 && drop > px(4) * Math.sqrt(1 - lobe * lobe)) continue;
      plot(x + i, top - px(4) + j, j < 1 ? INK : stripe ? (j > px(9) ? WHITE[1] : WHITE[2]) : (j > px(9) ? dark : bright));
    }
  }
}

const KIN = [
  "......#......", ".....#.#.....", "....#...#....", "...#.....#...", ".##.#####.##.", "......#......",
  "......#......", "..#########..", "......#......", "...#..#..#...", "....#.#.#....", "......#......", ".###########.",
];
const WOK_CHAR = [
  "..#....#####.", "..#....#...#.", ".####..#...#.", "#......#####.", ".###.....#...", "..#..#######.",
  "####.#..#..#.", "..#..#.#.#.#.", "..#..##...##.", "..#..#.....#.", "..#.##.....#.", "..##.#.....#.", "..#..#....##.",
];

function drawGate() {
  const x = GATE_X;
  const foot = STREET_TOP + 1;
  for (let y = 82; y < foot; y++) {
    for (let i = -40; i <= 40; i++) plot(x + i, y, dither(x + i, y, 5.2 - Math.abs(i) / 14 - (foot - y) / 30, GATE));
  }
  for (const i of [-29, 29]) {
    box(x + i - 7, 106, 14, foot - 106, GATE[1]);
    for (let j = 0; j < 14; j += 3) box(x + i - 7 + j, 106, 1, foot - 106, GATE[3]);
    for (let j = 108; j < foot; j += 5) box(x + i - 7, j, 14, 1, GATE[3]);
  }
  for (const i of [-42, -18, 18, 42]) {
    box(x + i - 3, 84, 7, foot - 84, INK);
    box(x + i - 2, 84, 5, foot - 84, LACQUER[2]);
    box(x + i - 2, 84, 1, foot - 84, LACQUER[3]);
    box(x + i + 2, 84, 1, foot - 84, LACQUER[1]);
    box(x + i - 3, foot - 4, 7, 4, GATE[3]);
  }
  const roof = (half, y, high) => {
    const shape = [[x - half - 4, y - 5], [x - half + 3, y - 2], [x - half * 0.72, y - high * 0.55], [x - half * 0.6, y - high],
      [x + half * 0.6, y - high], [x + half * 0.72, y - high * 0.55], [x + half - 3, y - 2], [x + half + 4, y - 5],
      [x + half, y + 3], [x - half, y + 3]];
    const m = fill(shape);
    paint(minus(grow(m, 1), m), INK);
    paint(m, (px, py) => {
      if (!has(m, px, py - 1)) return GATE[5];
      if (py >= y + 1) return py === y + 1 ? GATE[1] : JADE[2];
      return (px - x + 200) % 4 === 0 ? GATE[1] : GATE[py < y - high * 0.6 ? 4 : 3];
    });
  };
  roof(52, 101, 9);
  roof(43, 80, 13);
  for (const s of [-1, 1]) {
    paint(fill([[x + s * 24, 68], [x + s * 32, 61], [x + s * 29, 69]]), GATE[4]);
    drawFestive(x + s * 30, 112, 4);
  }
  box(x - 18, 76, 37, 20, INK);
  box(x - 17, 77, 35, 18, GATE[4]);
  box(x - 16, 78, 33, 16, LACQUER[0]);
  [KIN, WOK_CHAR].forEach((rows, n) => rows.forEach((row, gy) => [...row].forEach((ch, gx) => {
    if (ch === "#") plot(x - 14 + n * 16 + gx, 80 + gy, GATE[5]);
  })));
}

const SHIRTS = [PINK[1], NIGHT[4], CYAN[1], PINK[0], NIGHT[5], CYAN[0]];

function drawCrowd() {
  for (const [y0, step, tone] of [[126, 12, 0], [134, 14, 1]]) {
    for (let x = 2 - tone * 5, i = 0; x < W + 8; x += step, i++) {
      if (Math.abs(x - GATE_X) < 40 + tone * 8) continue;
      const y = Math.round(y0 + between(-2.5, 2.5));
      const face = tone ? SKIN[1] : NIGHT[7];
      const shirt = SHIRTS[(i * 5 + tone * 2) % SHIRTS.length];
      paint(fill(oval(x, y + 14, 7, 9)), tone ? shirt : NIGHT[4]);
      if (i % 5 === 2) line([[x + 5, y + 10], [x + 7, y - 8]], 1.6, face, false);
      paint(fill(oval(x, y, 5.2, 5.6)), INK);
      paint(fill(oval(x, y + 1, 4.2, 4.2)), face);
      box(x - 4, y - 4, 8, i % 3 ? 4 : 1, i % 7 === 3 ? RED[2] : INK);
      if (i % 4 === 1) box(x - 2, y - 7, 4, 3, INK);
      plot(x - 2, y + 1, INK);
      plot(x + 1, y + 1, INK);
      if (i % 2) plot(x, y + 3, RED[0]);
    }
  }
}

const SHEEN = [
  { at: 30, wide: 26, power: 2.6, colours: ramp("#0c0a2c #281040 #581458 #a01c5c #f04c4c") },
  { at: 108, wide: 22, power: 2.3, colours: ramp("#0c0a2c #0c2450 #10508c #1c98c0 #84f0f0") },
  { at: 176, wide: 26, power: 2.5, colours: ramp("#0c0a2c #281040 #581458 #a01c5c #f04c4c") },
  { at: GATE_X, wide: 44, power: 3.3, colours: ramp("#0c0a2c #481830 #a04420 #f09428 #ffe078") },
  { at: 392, wide: 30, power: 2.3, colours: ramp("#0c0a2c #0c2450 #10508c #1c98c0 #84f0f0") },
  { at: 456, wide: 26, power: 2.8, colours: ramp("#0c0a2c #281040 #641470 #c02898 #ff80c8") },
];

// Wet flagstones on a true ground plane; the lamps smear down them in broken streaks.
function drawStreet() {
  for (let y = STREET_TOP; y < H; y++) {
    const below = y - HORIZON;
    const v = 430 / below;
    const ripple = Math.sin(y * 1.7) * 2.5 + Math.sin(y * 0.61 + 1) * 4;
    for (let x = 0; x < W; x++) {
      const u = ((x - GATE_X) * 2.4) / below + (Math.floor(v) & 1) * 0.5;
      const stone = [Math.floor(u), Math.floor(v)];
      const joint = Math.abs(u - Math.round(u)) < 1.9 / below || Math.abs(v - Math.round(v)) * below / v < 0.7;
      const [best, light] = SHEEN.reduce((top, one) => {
        const lean = one.at + (one.at - GATE_X) * ((below - 60) / 150);
        const power = one.power * Math.exp(-(((x + ripple - lean) / (one.wide * (0.6 + below / 130))) ** 2));
        return power > top[1] ? [one, power] : top;
      }, [SHEEN[0], 0]);
      const worn = ((stone[0] * 7 + stone[1] * 13) & 3) * 0.22;
      const broken = Math.sin(y * 1.3 + Math.sin(x * 0.09) * 3 + stone[0] * 2) > 0.1 ? 0.8 : 0;
      const plain = (stone[0] + stone[1]) & 1 ? FLOOR_NAVY : FLOOR_PLUM;
      if (joint) plot(x, y, light > 2.2 ? best.colours[1] : INK);
      else if (light > 0.75 + bayer(x, y) * 0.6) plot(x, y, dither(x, y, light - broken + worn, best.colours));
      else plot(x, y, dither(x, y, 0.8 + worn + (y - STREET_TOP) / 160, plain));
    }
  }
}

function drawFestive(cx, cy, r) {
  const body = fill(oval(cx, cy, r, r * 0.84));
  paint(minus(grow(body, 1), body), INK);
  paint(body, (x, y) => {
    const d = Math.hypot((x - cx) / r, (y - cy - r * 0.1) / (r * 0.84));
    const rib = Math.abs(Math.sin(((x - cx) / r) * 5.2)) > 0.93 ? 1 : 0;
    return dither(x, y, 4.9 - d * 3.4 - rib, FESTIVE);
  });
  if (r < 3) return;
  const cap = Math.round(r * 0.45);
  const high = Math.round(r * 0.84);
  for (const y of [Math.round(cy) - high - 2, Math.round(cy) + high - 1]) {
    box(Math.round(cx) - cap, y, cap * 2, 3, INK);
    box(Math.round(cx) - cap + 1, y, cap * 2 - 2, 1, ORANGE[3]);
  }
  const foot = cy + high + 2;
  for (const dx of [-2, 0, 2]) line([[cx + dx, foot], [cx + dx * 1.6, foot + r * 0.6 + 1]], 0.7, FESTIVE[4], false);
}

function drawStrings() {
  for (const { from, to, sag, count, big, small } of STRINGS) {
    const spot = (t) => {
      const k = 1 - (1 - t) ** 1.6;
      return [from[0] + (to[0] - from[0]) * k, from[1] + (to[1] - from[1]) * k + Math.abs(Math.sin(t * Math.PI * 2)) * sag * (1 - t)];
    };
    const ts = Array.from({ length: count }, (_, i) => i / (count - 1));
    line(ts.map(spot), 0.6, INK);
    for (const t of ts) {
      const r = big + (small - big) * t;
      const [x, y] = spot(t);
      drawFestive(Math.round(x), Math.round(y + r + 1), r);
    }
  }
}

function drawLanterns() {
  for (const [x, y, r] of LANTERNS) {
    box(x, 0, 1, Math.max(0, Math.round(y - r)), INK);
    drawFestive(x, y, r);
  }
}

// The stolen lantern: a plain paper globe with bamboo hoops and one mended patch, on a carrying stick.
function drawPrize() {
  const [cx, cy, r] = PRIZE;
  line([[cx - 4, 7], [cx + 16, 21], [350, 82]], 2.6, INK);
  line([[cx - 4, 7], [cx + 16, 21], [350, 82]], 1.5, WOOD[5]);
  line([[cx - 3, 6], [cx + 16, 20]], 0.6, ORANGE[3]);
  line([[cx - 2, 8], [cx, cy - r]], 0.8, INK, false);
  const globe = fill(oval(cx, cy, r, r * 0.95));
  paint(grow(globe, 2.4), INK);
  paint(grow(globe, 1), ORANGE[1]);
  paint(globe, (x, y) => {
    const [dx, dy] = [(x + 0.5 - cx) / r, (y + 0.5 - cy) / (r * 0.95)];
    const d = Math.hypot(dx, dy - 0.12);
    const hoop = Math.abs((((dy + 1) * 3.5) % 1) - 0.5) < 0.09 ? 1.1 : 0;
    return dither(x, y, 4.1 - d * d * 2.7 - hoop, OLD_PAPER);
  });
  const patch = fill([[cx - 13, cy + 2], [cx - 5, cy], [cx - 4, cy + 8], [cx - 12, cy + 10]]);
  paint(patch, ORANGE[3]);
  line([[cx - 13, cy + 2], [cx - 5, cy], [cx - 4, cy + 8], [cx - 12, cy + 10], [cx - 13, cy + 2]], 0.6, ORANGE[1], false);
  for (const y of [cy - Math.round(r * 0.95) - 2, cy + Math.round(r * 0.95) - 1]) {
    box(cx - 8, y, 16, 4, INK);
    box(cx - 7, y + 1, 14, 2, WOOD[5]);
  }
}

// A closed fist seen from the front: knuckles up, thumb across.
function fist(put, skin, opts = {}) {
  const palm = fill(curve(put([[-12, -4], [0, -8], [13, -4], [14, 5], [9, 14], [-7, 14], [-13, 6]]), true));
  const fingers = [[-10, -7, 4.2], [-3.4, -9.6, 4.6], [3.8, -9.4, 4.6], [10.4, -6.6, 4.1]].map(([x, y, r]) => (
    tube(put([[x, y, r], [x * 0.94, y + 11, r * 0.94]]))));
  paint(grow(union(palm, ...fingers), 1), INK);
  shade(palm, skin, { ...opts, edge: 0, light: 0 });
  for (const one of fingers) shade(one, skin, { ...opts, dark: 3.5, light: 2, line: skin[0] });
  const thumb = tube(put([[-12, 8, 4.4], [-4, 6.6, 4.6], [4.6, 3.4, 4.2]]));
  shade(thumb, skin, { ...opts, dark: 3.5, light: 1.6, line: skin[0] });
}

const BAO_X = 178;

function drawBao() {
  const at = frame(BAO_X, 95, 1.13);
  const spot = (x, y) => at([[x, y]])[0];

  const sash = [[-20, 50], [-40, 51], [-52, 44], [-66, 47], [-56, 51], [-66, 59], [-44, 59], [-20, 56]];
  shade(blob(at(sash)), ORANGE, { dark: 3 });

  shade(tube(at([[-14, 60, 12], [-28, 68, 10.5], [-38, 72, 8]])), TROUSERS);
  shade(tube(at([[-39, 72, 5.5], [-54, 70, 4.5]])), SKIN, { dark: 4 });
  shade(blob(at([[-54, 63], [-63, 57], [-72, 60], [-74, 70], [-73, 82], [-67, 84], [-63, 77], [-54, 76]])), COAL);
  line(at([[-74, 61], [-76, 71], [-74, 83]]), 1.3, WHITE[1]);

  shade(tube(at([[-20, 20, 9], [-36, 30, 9.5], [-44, 36, 8]])), RED);

  const chest = [[-24, 14], [-4, 10], [18, 12], [22, 26], [14, 44], [12, 58], [-22, 60], [-24, 44], [-30, 28]];
  shade(blob(at(chest)), RED, { dark: 8, light: 3 });
  line(at([[10, 14], [6, 28], [4, 50]]), 3, INK);
  line(at([[10, 14], [6, 28], [4, 50]]), 1.9, WHITE[2]);
  for (const y of [26, 35, 44]) line(at([[8, y], [13, y - 1]]), 1.1, ORANGE[3], false);

  shade(tube(at([[42, 46, 7], [43, 62, 6.4], [36, 82, 5]])), SKIN, { dark: 4 });
  shade(tube(at([[0, 65, 12], [22, 56, 12.5], [40, 44, 10]])), TROUSERS);
  shade(tube(at([[35, 52, 2.5], [42, 54, 2.5], [49, 50, 2.5]])), WHITE, { dark: 2, light: 1.2 });
  shade(fill(at([[-24, 50], [-4, 52], [12, 48], [14, 54], [-3, 59], [-25, 57]])), ORANGE, { dark: 3, light: 1.5 });
  shade(tube(at([[-44, 37, 6], [-34, 44, 5.5]])), SKIN, { dark: 4 });
  shade(tube(at([[-35, 42, 6.6], [-29, 45, 6.6]])), WHITE, { dark: 4 });
  fist(frame(...spot(-17, 47), 0.9, 1.5, -1), SKIN);

  for (const [x, y] of [[-23, -34], [12, -38]]) {
    shade(fill(at(oval(x, y, 11.5, 11))), HAIR, { dark: 5, light: 3 });
    line(at([[x - 5, y + 1], [x, y - 4], [x + 5, y - 3]]), 0.7, HAIR[3]);
  }
  const hair = [[-32, -10], [-24, -27], [-4, -33], [18, -28], [29, -12], [28, 2], [10, 14], [-20, 12], [-31, 2]];
  shade(blob(at(hair)), HAIR, { dark: 8, light: 2.5 });
  const face = [[-15, -8], [-4, -17], [18, -18], [28, -8], [29, 3], [24, 13], [12, 19], [-2, 17], [-14, 8]];
  shade(blob(at(face)), SKIN, { dark: 6, light: 0 });
  shade(fill(at(oval(-17, 3, 5, 6.5))), SKIN, { dark: 4, light: 1.4 });
  const fringe = [[-20, -6], [-16, -24], [2, -30], [20, -25], [29, -11], [29, -4], [22, -12], [18, -7], [12, -14],
    [6, -6], [0, -13], [-6, -4], [-11, -8], [-14, 0], [-19, 0]];
  shade(fill(at(fringe)), HAIR, { dark: 0, light: 0, edge: 0 });
  line(at([[-22, -15], [-11, -21], [3, -23]]), 1.2, HAIR[3]);
  for (const [x, y, turn] of [[-18.5, -25, -0.65], [9, -29, 0.12]]) {
    shade(fill(at(oval(x, y, 8, 3.4, turn))), RED, { dark: 2, light: 1.2 });
  }

  for (const [x, w] of [[3, 5], [19, 4.4]]) {
    paint(fill(at(oval(x, 0, w, 6.2))), INK);
    paint(fill(at(oval(x + 0.3, 0.8, w - 1.1, 4.8))), WHITE[3]);
    paint(fill(at(oval(x + 1.5, 0.2, w - 2.4, 4))), INK);
    paint(fill(at(oval(x + 2.2, -1.6, 1.2, 1.3))), WHITE[3]);
  }
  line(at([[-4, -9], [9, -5]]), 1.7, INK, false);
  line(at([[14, -5], [25, -10]]), 1.7, INK, false);
  line(at([[12, 4], [13.5, 6]]), 0.8, SKIN[0], false);
  paint(fill(curve(at([[4, 8], [13, 9], [20, 7], [18, 14], [11, 16], [6, 13]]), true)), INK);
  paint(fill(at([[6, 9], [19, 8.6], [18, 11], [7, 11]])), WHITE[3]);
  paint(fill(at(oval(12, 14, 3.4, 1.6))), RED[2]);
  paint(fill(at(oval(-5, 8, 3.4, 2))), SKIN[1]);

  shade(tube(at([[-14, 18, 2.2], [0, 22.5, 2.4], [14, 20.5, 2.2]])), WHITE, { dark: 2, light: 1 });
  shade(tube(at([[13, 29, 10], [30, 26, 10.5], [41, 17, 10]])), RED, { dark: 7 });
  shade(tube(at([[42, 14, 7.5], [48, -4, 7], [52, -18, 7]])), SKIN, { dark: 5 });
  shade(tube(at([[36, 11, 5], [49, 15, 5]])), WHITE, { dark: 3, light: 1.4 });
  const wrap = tube(at([[48.5, -7, 8], [53, -22, 8.4]]));
  shade(wrap, WHITE, { dark: 5 });
  for (const y of [-8, -14, -20]) {
    paint(both(wrap, tube(at([[36 - y * 0.2, y - 2, 0.7], [62 - y * 0.2, y + 4, 0.7]]))), WHITE[0]);
  }
  drawPan(...spot(57, -36), BAO_X + 78, 28);
  fist(frame(...spot(57, -38), 1.2, 0.5), SKIN);
}

// A frying pan swung edge up: handle from the hand, round iron body, a hot rim on the side that hits.
function drawPan(hx, hy, cx, cy) {
  const [dx, dy] = [hx - cx, hy - cy];
  const handle = tube([[hx + dx * 0.35, hy + dy * 0.35, 4.4], [cx + dx * 0.4, cy + dy * 0.4, 3.6]], false);
  shade(handle, WOOD.slice(2), { dark: 2, light: 1.2 });
  const body = fill(oval(cx, cy, 23, 27, 0.25));
  shade(body, STEEL, { dark: 7, light: 3, edge: 2 });
  const well = fill(oval(cx - 2, cy + 1, 16.5, 20.5, 0.25));
  paint(well, (x, y) => dither(x, y, 0.4 + Math.hypot(x - cx + 8, y - cy + 10) / 22, [STEEL[2], STEEL[1], STEEL[0]]));
  line([[cx - 13, cy - 8], [cx - 8, cy - 15], [cx - 1, cy - 18]], 1.4, STEEL[3]);
  line([[cx + 15, cy - 18], [cx + 22, cy - 3], [cx + 18, cy + 13]], 1.5, PAPER[4]);
}

// The whirl: a tilted ribbon of light round Bao. The far half is drawn before Bao, the near half after.
function drawWhirl(near) {
  const [cx, cy, tilt, rx, ry] = [BAO_X - 4, 134, -0.13, 78, 34];
  const ribbon = (thick, colour, from, to) => {
    const side = (grow) => Array.from({ length: 49 }, (_, i) => {
      const t = i / 48;
      const a = from + (to - from) * t;
      const w = 1 + (grow * thick * Math.sin(t * Math.PI) ** 0.7) / rx;
      const [x, y] = [Math.cos(a) * rx * w, Math.sin(a) * ry * w + grow * thick * 0.35 * Math.sin(t * Math.PI)];
      return [cx + x * Math.cos(tilt) - y * Math.sin(tilt), cy + x * Math.sin(tilt) + y * Math.cos(tilt)];
    });
    paint(fill([...side(1), ...side(-1).reverse()]), colour);
  };
  const [a, b] = near ? [-0.25, 2.9] : [3.05, 6.0];
  ribbon(10, near ? RED[2] : RED[1], a, b);
  ribbon(7, near ? ORANGE[2] : ORANGE[1], a + 0.1, b - 0.08);
  ribbon(3.8, PAPER[4], a + 0.25, b - 0.2);
  if (near) ribbon(1.8, WHITE[3], a + 0.5, b - 0.5);
}

const SMALL = { dark: 3, light: 1.3 };

function smallFist(at, x, y, skin, r = 5.6) {
  shade(fill(at(oval(x, y, r, r))), skin, SMALL);
  for (const k of [-2, 0.4, 2.8]) line(at([[x + k, y - r * 0.8], [x + k + 0.4, y]]), 0.5, skin[0], false);
}

function shoe(at, x, y, turn) {
  shade(fill(at([[-4, -4], [3, -4], [9, 0], [9, 4], [-5, 4]].map(([a, b]) => [
    x + a * Math.cos(turn) - b * Math.sin(turn), y + a * Math.sin(turn) + b * Math.cos(turn)]))), COAL, SMALL);
}

function drawBrawler(at, cloth, skin) {
  shade(tube(at([[-4, 44, 7], [-13, 56, 6.4], [-19, 70, 5]])), cloth, SMALL);
  shoe(at, -20, 77, 0);
  shade(tube(at([[5, 44, 7], [15, 55, 6.5], [15, 70, 5]])), cloth, SMALL);
  shoe(at, 16, 77, 0);
  shade(tube(at([[-9, 21, 5.5], [-19, 29, 5.5], [-13, 36, 4.6]])), cloth, SMALL);
  shade(blob(at([[-12, 14], [10, 14], [14, 26], [10, 46], [-9, 46], [-14, 28]])), cloth, { dark: 5, light: 1.6 });
  line(at([[-4, 14], [2, 23], [7, 14]]), 1, INK, false);
  line(at([[2, 23], [1, 43]]), 0.6, cloth[0], false);
  line(at([[-9, 43], [10, 43]]), 1.6, WHITE[2], false);
  smallFist(at, -7, 35, skin);
  shade(tube(at([[9, 21, 5.6], [19, 28, 5.4], [26, 20, 4.8]])), cloth, SMALL);
  smallFist(at, 28, 14, skin, 6.4);
}

function scowl(at, wide = 1) {
  for (const [x, s] of [[-4, 1], [7, -1]]) {
    paint(fill(at(oval(x, -0.5, 3.4 * wide, 3))), WHITE[3]);
    paint(fill(at(oval(x + 1, 0, 1.3, 1.8))), INK);
    line(at([[x - s * 4.6, -5], [x + s * 3.4, -2]]), 1.4, INK, false);
  }
}

function drawChili() {
  const at = frame(275, 128, 1.05, -0.04, -1);
  drawBrawler(at, CHILI, SKIN);
  for (const [k, colour] of [[1, RED[2]], [0.72, ORANGE[2]], [0.42, PAPER[4]]]) {
    const tongues = [[-11, -20], [-6, -28], [0, -33], [6, -28], [12, -21]].map(([x, y]) => (
      fill(at([[x - 4.6 * k, -8], [x - 3.4 * k, -14], [x * 1.12 + 1.5, -10 + (y + 10) * k], [x + 3.6 * k, -13], [x + 4.6 * k, -8]]))));
    const all = union(...tongues);
    if (k === 1) paint(grow(all, 1), INK);
    paint(all, colour);
  }
  shade(blob(at([[-13, -7], [0, -9], [13, -7], [15, 3], [11, 13], [0, 16], [-10, 13], [-14, 4]])), SKIN, SMALL);
  shade(tube(at([[-14, -8, 2.6], [0, -10, 2.6], [15, -8, 2.6]])), WHITE, { dark: 1.6, light: 1 });
  shade(fill(at([[-14, -10], [-22, -13], [-20, -7], [-24, -3], [-14, -6]])), WHITE, { dark: 1.6, light: 1 });
  scowl(at);
  box(...at([[8, 6]])[0].map(Math.round), 14, 7, INK);
  const [tx, ty] = at([[8, 6]])[0].map(Math.round);
  for (let i = 0; i < 4; i++) box(tx + 1 + i * 3, ty + 1, 2, 5, WHITE[3]);
  box(tx + 1, ty + 3, 12, 1, INK);
}

function drawTofu() {
  const at = frame(312, 116, 0.8, 0.05, -1);
  drawBrawler(at, GRAPE, SKIN);
  shade(blob(at([[-14, -8], [0, -17], [14, -8], [15, 4], [9, 14], [-8, 14], [-15, 4]])), SKIN, { dark: 4, light: 1.6 });
  line(at([[-2, -12], [6, -12]]), 1, INK, false);
  scowl(at);
  line(at([[-2, 9], [8, 8]]), 1.2, INK, false);
}

function drawMochi() {
  const at = frame(114, 31, 0.92, 0.12);
  shade(tube(at([[-4, 36, 7], [-19, 32, 6], [-27, 38, 5]])), MOCHI, SMALL);
  shoe(at, -32, 36, 1.9);
  shade(tube(at([[4, 37, 7], [18, 34, 6.2], [30, 40, 5]])), MOCHI, SMALL);
  shoe(at, 37, 41, -0.5);
  shade(tube(at([[-9, 18, 5], [-20, 14, 5], [-26, 5, 4.4]])), MOCHI, SMALL);
  smallFist(at, -28, 0, RICE, 5.4);
  shade(blob(at([[-11, 12], [10, 12], [12, 24], [8, 40], [-9, 40], [-12, 26]])), MOCHI, { dark: 4, light: 1.6 });
  line(at([[-4, 13], [1, 21], [6, 13]]), 1, INK, false);
  line(at([[-8, 37], [8, 37]]), 1.5, WHITE[2], false);
  shade(tube(at([[8, 18, 5], [18, 21, 5], [26, 14, 4.4]])), MOCHI, SMALL);
  smallFist(at, 28, 10, RICE, 5.4);
  for (const s of [-1, 1]) shade(blob(at([[s * 1, -16], [s * 6, -27], [s * 15, -28], [s * 16, -20], [s * 8, -14]])), MOCHI, SMALL);
  shade(fill(at(oval(0, -1, 15.5, 15.5))), MOCHI, { dark: 4, light: 1.6 });
  shade(fill(at(oval(0, -16, 4, 3.6))), MOCHI, SMALL);
  shade(blob(at([[-12, -4], [-6, -9], [2, -8], [9, -10], [14, -3], [12, 8], [2, 14], [-9, 10]])), RICE, { ...SMALL, line: MOCHI[0] });
  for (const x of [-8, 11]) paint(fill(at(oval(x, 5, 3, 2.2))), MOCHI[2]);
  paint(fill(at(oval(-3, 0, 2.3, 3.2))), INK);
  paint(fill(at(oval(-2.4, -1.2, 0.9, 1))), WHITE[3]);
  line(at([[5, 0], [8, -2], [11, 0]]), 0.9, INK);
  line(at([[0, 6], [4, 8], [8, 5]]), 0.9, INK);
  paint(fill(at(oval(5, 9, 2, 1.8))), RED[2]);
}

function drawNoodle() {
  const at = frame(89, 107, 1, 0.02);
  for (const [x, long] of [[-10, 18], [-7, 13]]) {
    shade(tube(at([[x, -10, 2.2], [x - 2, 2, 2.2], [x, long, 1.8]])), NOODLE, { dark: 1.5, light: 0.8 });
  }
  shade(tube(at([[-4, 60, 6.4], [-9, 80, 5.6]])), NOODLE, SMALL);
  shade(tube(at([[5, 60, 6.4], [12, 80, 5.6]])), NOODLE, SMALL);
  shade(tube(at([[1, 12, 4], [0, 26, 4.4]])), SKIN, SMALL);
  shade(tube(at([[-9, 31, 5], [-18, 42, 5], [-10, 50, 4.4]])), NOODLE, SMALL);
  shade(blob(at([[-11, 25], [9, 25], [12, 36], [9, 62], [-8, 62], [-12, 40]])), NOODLE, { dark: 4, light: 1.6 });
  line(at([[-4, 25], [1, 33], [6, 25]]), 1, INK, false);
  line(at([[1, 33], [1, 58]]), 0.6, NOODLE[0], false);
  shade(blob(at([[-8, -10], [0, -13], [9, -10], [10, 4], [6, 16], [0, 19], [-6, 15], [-9, 4]])), SKIN, SMALL);
  shade(tube(at([[10, -10, 2.2], [12, 2, 2.2], [10, 17, 1.8]])), NOODLE, { dark: 1.5, light: 0.8 });
  for (const x of [-3, 5]) {
    paint(fill(at(oval(x, -1, 2.8, 2.4))), WHITE[3]);
    paint(fill(at(oval(x + 1, -0.4, 1.2, 1.5))), INK);
    line(at([[x - 3, -3], [x + 3, -3]]), 1, INK, false);
  }
  line(at([[2, 1], [4, 5], [1, 6]]), 0.6, SKIN[0], false);
  for (const s of [-1, 1]) line(at([[1.5 + s, 7], [1.5 + s * 4, 8.5], [1.5 + s * 6.5, 12], [1.5 + s * 6, 21]]), 0.9, INK);
  line(at([[0, 12], [4, 12]]), 0.6, RED[1], false);
  for (const x of [-11, -6, -1, 4, 9]) {
    shade(tube(at([[x, -21, 3], [x + 3, -26 - (x & 3), 3], [x + 5, -20, 3]])), NOODLE, { dark: 1.6, light: 1 });
  }
  shade(fill(at([[-18, -21], [19, -21], [11, -9], [-10, -9]])), RED, SMALL);
  shade(tube(at([[-18, -21, 1.8], [19, -21, 1.8]]), false), WHITE, { dark: 1, light: 0.8 });
  line(at([[-10, -14], [11, -14]]), 0.8, NOODLE[2], false);
  shade(tube(at([[21, 33, 2.2], [45, -21, 2.2]]), false), WOOD.slice(2), SMALL);
  shade(tube(at([[26, 21, 5.2], [40, -11, 5.2]]), false), [WOOD[3], WOOD[5], SKIN[2], SKIN[3]], SMALL);
  shade(tube(at([[8, 32, 5], [18, 40, 5], [21, 32, 4.4]])), NOODLE, SMALL);
  smallFist(at, 23, 27, SKIN, 5.4);
}

function drawWok() {
  const cool = { lx: -0.6, ly: -0.8 };
  const at = frame(WOK_X, 8, 0.92);
  const coat = [[-94, 210], [-90, 156], [-70, 132], [-34, 122], [36, 122], [72, 132], [92, 160], [96, 210]];
  shade(blob(at(coat)), JACKET, { ...cool, dark: 12, light: 3 });
  line(at([[-6, 138], [-14, 160], [-16, 214]]), 1.4, JACKET[0]);
  for (const y of [158, 176]) {
    for (const x of [-30, 8]) {
      shade(fill(at(oval(x, y, 4, 4))), GATE.slice(1), { dark: 2, light: 1.2 });
    }
  }
  const scarf = [[-36, 118], [0, 126], [36, 118], [40, 130], [10, 142], [0, 152], [-12, 142], [-40, 130]];
  shade(blob(at(scarf)), ORANGE, { ...cool, dark: 5 });

  const puffs = [oval(-28, 32, 19, 17), oval(-2, 26, 25, 20), oval(27, 32, 19, 17), oval(0, 40, 36, 14)];
  shade(union(...puffs.map((p) => fill(at(p)))), JACKET, { ...cool, dark: 8, light: 3 });
  line(at([[-14, 26], [-10, 36], [-12, 46]]), 0.9, JACKET[1]);
  line(at([[14, 26], [10, 36], [12, 46]]), 0.9, JACKET[1]);
  const face = [[-42, 78], [-36, 60], [36, 60], [42, 78], [46, 100], [34, 122], [0, 132], [-34, 122], [-46, 100]];
  shade(blob(at(face)), SKIN_BOSS, { lx: -0.9, ly: -0.3, dark: 9, light: 2.5 });
  for (const x of [-45, 45]) shade(fill(at(oval(x, 88, 6, 9))), SKIN_BOSS, { ...cool, dark: 4, light: 1.5 });
  shade(fill(at([[-36, 46], [36, 46], [38, 63], [-38, 63]])), JACKET, { ...cool, dark: 5, light: 2 });
  for (const x of [-24, -12, 0, 12, 24]) line(at([[x, 49], [x, 61]]), 0.7, JACKET[1], false);
  paint(fill(at([[-38, 64], [38, 64], [39, 68], [-39, 68]])), SKIN_BOSS[0]);

  for (const s of [-1, 1]) {
    paint(fill(at([[s * 5, 82], [s * 8, 76], [s * 34, 68], [s * 36, 75], [s * 12, 84]])), INK);
    paint(fill(at([[s * 9, 85], [s * 28, 79], [s * 27, 88], [s * 12, 90]])), INK);
    paint(fill(at([[s * 11, 86], [s * 26, 81.5], [s * 25, 87], [s * 13, 88.6]])), PAPER[4]);
    paint(fill(at(oval(s * 18 + 2, 85.5, 2.2, 2.8))), INK);
  }
  shade(fill(at(oval(0, 95, 10, 8))), SKIN_BOSS, { ...cool, dark: 5, light: 2, line: SKIN_BOSS[0] });
  paint(fill(curve(at([[-16, 112], [0, 110], [16, 112], [12, 121], [-12, 121]]), true)), INK);
  paint(fill(at([[-11, 113], [11, 113], [9, 118], [-9, 118]])), WHITE[2]);
  for (const x of [-5, 0, 5]) line(at([[x, 113], [x, 118]]), 0.6, INK, false);
  for (const s of [-1, 1]) {
    const whisker = [[0, 100], [16, 99], [32, 106], [44, 100], [48, 92], [50, 104], [40, 117], [24, 117],
      [10, 111], [0, 112]];
    shade(blob(at(whisker.map(([x, y]) => [s * x, y]))), HAIR, { ...cool, dark: 5, light: 2 });
  }

  shade(tube(at([[62, 164, 19], [70, 176, 17], [58, 170, 15]])), JACKET, { ...cool, dark: 9 });
  fist(frame(...at([[52, 152]])[0], 1.35, -0.1, -1), SKIN_BOSS, cool);

  shade(tube(at([[-68, 158, 19], [-84, 142, 17], [-76, 118, 14]])), JACKET, { ...cool, dark: 9 });
  shade(tube(at([[-88, 121, 5.5], [-62, 116, 5.5]])), JACKET, { ...cool, dark: 4 });
  drawPrize();
  fist(frame(...at([[-70, 92]])[0], 1.3, -0.15), SKIN_BOSS, cool);
}

const warmth = new Map([
  [SKIN_BOSS[0], SKIN_BOSS[1]], [SKIN_BOSS[1], SKIN_BOSS[2]], [SKIN_BOSS[2], SKIN_BOSS[3]], [SKIN_BOSS[3], PAPER[5]],
  [JACKET[3], PAPER[5]],
]);

// Edges that face the stolen lantern catch its light.
function lanternLight(made, reach) {
  const m = maskOf(made);
  const before = made.slice();
  eachPixel((x, y) => {
    const i = y * W + x;
    if (before[i] < 0) return;
    const [dx, dy] = [PRIZE[0] - x, PRIZE[1] - y];
    const far = Math.hypot(dx, dy);
    if (far < PRIZE[2] + 4 || far > reach) return;
    const fade = 1 - far / reach;
    const rim = !has(m, Math.round(x + (dx / far) * 3.4), Math.round(y + (dy / far) * 3.4));
    if (rim && before[i] !== INK && fade * 2.2 > bayer(x, y)) made[i] = PAPER[4];
    else if (warmth.has(before[i]) && (fade - 0.44) * 5 > bayer(x, y)) made[i] = warmth.get(before[i]);
  });
}

const GLYPHS = {
  K: [[[0, 0], [10, 0], [10, 16], [17, 0], [28, 0], [19, 20], [28, 44], [17, 44], [10, 27], [10, 44], [0, 44]]],
  N: [[[0, 0], [9, 0], [18, 22], [18, 0], [28, 0], [28, 44], [19, 44], [10, 22], [10, 44], [0, 44]]],
  U: [[[0, 0], [10, 0], [10, 34], [18, 34], [18, 0], [28, 0], [28, 38], [22, 44], [6, 44], [0, 38]]],
  C: [[[6, 0], [22, 0], [28, 6], [28, 16], [18, 16], [18, 10], [10, 10], [10, 34], [18, 34], [18, 28], [28, 28],
    [28, 38], [22, 44], [6, 44], [0, 38], [0, 6]]],
  L: [[[0, 0], [10, 0], [10, 34], [27, 34], [27, 44], [0, 44]]],
  E: [[[0, 0], [27, 0], [27, 10], [10, 10], [10, 17], [23, 17], [23, 27], [10, 27], [10, 34], [27, 34], [27, 44],
    [0, 44]]],
  A: [[[8, 0], [20, 0], [28, 44], [18, 44], [17, 36], [11, 36], [10, 44], [0, 44]], [[11.6, 27], [16.4, 27], [14, 11]]],
  T: [[[0, 0], [28, 0], [28, 10], [19, 10], [19, 44], [9, 44], [9, 10], [0, 10]]],
  R: [[[0, 0], [22, 0], [28, 6], [28, 20], [22, 26], [28, 44], [18, 44], [12, 28], [10, 28], [10, 44], [0, 44]],
    [[10, 10], [18, 10], [18, 18], [10, 18]]],
};
const GOLD = ramp("#ffffff #fff4b0 #ffdc48 #ffb01c #ff7418 #e83c1c");

function drawLogo() {
  const all = newMask();
  const height = new Float32Array(W * H);
  let x0 = 29;
  for (const ch of "KNUCKLE LANTERN") {
    if (ch === " ") {
      x0 += 13;
      continue;
    }
    const base = 186 - (x0 - 29) * 0.03;
    const m = fill(...GLYPHS[ch].map((ring) => ring.map(([x, y]) => [x0 + x * 0.96, base + y])));
    m.forEach((v, i) => {
      if (!v) return;
      all[i] = 1;
      height[i] = (Math.floor(i / W) - base) / 44;
    });
    x0 += 29.4;
  }
  const rim = grow(all, 2);
  paint(grow(rim, 2, 1, 4), INK);
  paint(grow(rim, 2), INK);
  paint(grow(all, 2, 0, 2), RED[0]);
  paint(rim, RED[1]);
  paint(all, (x, y) => {
    if (!has(all, x, y - 1) || !has(all, x - 1, y)) return GOLD[0];
    if (!has(all, x, y + 1) || !has(all, x + 1, y)) return RED[2];
    return dither(x, y, 0.9 + height[y * W + x] * 4, GOLD);
  });
}

function drawPlaque() {
  const [x0, y0, cell] = [26, 26, 34];
  const [wide, high] = [38, cell * 4 + 6];
  box(x0 + 8, 0, 2, y0, INK);
  box(x0 + wide - 10, 0, 2, y0, INK);
  box(x0 - 2, y0 - 2, wide + 4, high + 4, INK);
  box(x0 - 1, y0 - 1, wide + 2, high + 2, ORANGE[3]);
  box(x0 + 1, y0 + 1, wide - 2, high - 2, INK);
  for (let y = 2; y < high - 2; y++) {
    for (let x = 2; x < wide - 2; x++) plot(x0 + x, y0 + y, dither(x, y, 1.9 - y / high, RED));
  }
  HANZI.forEach((rows, n) => rows.forEach((row, gy) => [...row].forEach((ch, gx) => {
    if (ch !== "#") return;
    const x = x0 + 5 + gx * 2;
    const y = y0 + 6 + n * cell + gy * 2;
    box(x + 1, y + 1, 2, 2, RED[0]);
    box(x, y, 2, 2, PAPER[4]);
  })));
}

function drawSparks() {
  for (let i = 0; i < 70; i++) {
    const x = Math.floor(between(70, W - 8));
    const y = Math.floor(between(6, 182));
    const c = [PAPER[4], ORANGE[2], ORANGE[3]][i % 3];
    if (Math.hypot(x - PRIZE[0], y - PRIZE[1]) < 26) continue;
    plot(x, y, c);
    if (i % 4 === 0) for (const [dx, dy] of [[1, 0], [0, 1], [1, 1]]) plot(x + dx, y + dy, c);
  }
}

// The pan's path, from behind Bao's head to the iron.
function drawSwing() {
  for (const [r, thick, colour, from] of [[74, 9, RED[1], -2.35], [75, 6, ORANGE[2], -2.2], [76, 2.6, PAPER[4], -1.95]]) {
    const arc = Array.from({ length: 24 }, (_, i) => {
      const t = i / 23;
      const a = from + (-0.72 - from) * t;
      return [BAO_X + 22 + Math.cos(a) * r, 82 + Math.sin(a) * r, 0.4 + thick * t * 0.6];
    });
    paint(tube(arc, false), colour);
  }
}

drawSky();
drawMoon();
drawFirework(236, 40, 26, CYAN);
drawFirework(350, 24, 25, PINK);
drawFirework(464, 62, 20, [GATE[1], GATE[2], GATE[3], GATE[5]]);
drawCity();
drawStall(238, 131, 0.62, [RED[1], RED[2]]);
drawStall(336, 131, 0.62, [JADE[1], JADE[2]]);
drawStall(196, 136, 0.9, [CYAN[1], CYAN[2]]);
drawStall(132, 142, 1.2, [RED[1], RED[2]]);
drawStall(66, 148, 1.4, [JADE[1], JADE[2]]);
drawStall(456, 146, 1.4, [RED[1], RED[2]]);
drawGate();
drawNeonSign(222, 62, "TEA", CYAN);
drawNeonSign(457, 58, "SOUP", PINK);
drawCrowd();
drawStreet();
drawStrings();
drawLanterns();
const layers = [onLayer(drawWok), onLayer(drawBao)];
for (const one of layers) lanternLight(one, 170);
const cutout = (made, r) => {
  paint(grow(maskOf(made), r), INK);
  stamp(made);
};
layers[0].forEach((v, i) => {
  const y = Math.floor(i / W);
  if (v >= 0 && bayer(i % W, y) < (y - 173) / 9) layers[0][i] = INK;
});
drawSparks();
for (const one of [drawTofu, drawNoodle, drawMochi]) cutout(onLayer(one), 1);
cutout(layers[0], 1);
cutout(onLayer(drawChili), 1);
drawSwing();
drawWhirl(false);
cutout(layers[1], 1.5);
drawWhirl(true);
drawPlaque();
drawLogo();

const rows = Array.from({ length: H * 2 }, (_, y) => {
  const at = (y >> 1) * W;
  return Array.from({ length: W * 2 }, (__, x) => canvas[at + (x >> 1)]);
});
if (palette.length > 256) throw new Error(`the cover uses ${palette.length} colours; a palette PNG holds 256`);
writeIndexed(join(ROOT, "assets/cover.png"), rows, palette);

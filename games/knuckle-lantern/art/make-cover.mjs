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
const SKIN_COOL = ramp("#7a3c5c #c07468 #f4b494 #ffe0c4");
const SKIN_BOSS = ramp("#5c2c54 #9c5460 #d8947c #ffd0a0");
const RED = ramp("#5c0c28 #a01430 #e02c30 #ff6c48");
const TROUSERS = ramp("#3c0c2c #6c1430 #a81c34 #d84040");
const HAIR = ramp("#14081c #14081c #2a1838 #54407c");
const GREEN = ramp("#0c3430 #14603c #28983c #74d44c");
const APRON = ramp("#3c6c2c #74a834 #c0dc50 #f0f898");
const JACKET = ramp("#4c3c74 #8878ac #d0c0d8 #fff4e4");
const COAL = ramp("#14081c #1c1028 #30203c #5c3c50");
const SLATE = ramp("#1c102c #281a3c #34244c #644a78");
const ORANGE = ramp("#8c2c1c #cc4c18 #f88820 #ffc850");
const WHITE = ramp("#8c7c9c #c8bccc #f4ece4 #ffffff");
const PAPER = ramp("#8c1424 #d42c20 #ff6c20 #ffb030 #ffe470 #fffad8");
const MOON = ramp("#5c6ca0 #88a0c8 #b4cce4 #dcecf4");
const WOOD = ramp("#180c20 #2c1428 #48202c #6c3430 #985034 #c87840");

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

const LANTERNS = [
  [30, 9, 9], [104, 22, 16], [236, 25, 14], [288, 20, 12], [358, 22, 13], [452, 18, 17],
];
const SMALL_LANTERNS = Array.from({ length: 15 }, (_, i) => [i * 34 + 6, 84 + Math.sin(i * 1.05) * 5 + i * 0.6]);
const HIT = [374, 46];
const HORIZON = 62;
const DECK_TOP = 146;

const spread = (x, y, cx, cy, size) => Math.exp(-Math.hypot(x - cx, y - cy) / size);

function glow(x, y) {
  let v = 0;
  for (const [cx, cy, r] of LANTERNS) v += 5.2 * spread(x, y, cx, cy, r * 1.55);
  for (const [cx, cy] of SMALL_LANTERNS) v += 2.2 * spread(x, y, cx, cy, 7);
  return v + 5 * spread(x, y, HIT[0], HIT[1], 30);
}

function ray(x, y) {
  const a = Math.atan2(y - HIT[1], x - HIT[0]);
  const wave = Math.sin(a * 23 + 1.3) + Math.sin(a * 37) * 0.7;
  const far = Math.hypot(x - HIT[0], y - HIT[1]);
  return wave > 0.75 && far > 40 ? 0.9 : 0;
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
  const [cx, cy, r] = [408, 88, 60];
  eachPixel((x, y) => {
    const d = Math.hypot(x - cx, y - cy);
    if (d > r && d < r + 16 && bayer(x, y) > (d - r) / 16 + 0.3) plot(x, y, NIGHT[4]);
  });
  const disc = fill(oval(cx, cy, r));
  paint(disc, (x, y) => dither(x, y, 3.3 - Math.hypot(x - cx + 16, y - cy + 14) / 26, MOON));
  for (const [x, y, a, b] of [[396, 66, 9, 6], [436, 98, 12, 8], [404, 112, 8, 5], [440, 62, 5, 4]]) {
    paint(both(disc, fill(oval(x, y, a, b))), (px, py) => dither(px, py, 1.4, MOON));
  }
}

function drawCity() {
  const rows = [
    { top: 88, vary: 28, base: 1.9, step: 24, lit: 0.22, wins: [NIGHT[6], NIGHT[7]] },
    { top: 112, vary: 24, base: 0.7, step: 32, lit: 0.42, wins: [ORANGE[2], ORANGE[3]] },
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
  const wide = words.length * 8 + 10;
  for (let j = -7; j < 23; j++) {
    for (let i = -7; i < wide + 7; i++) {
      const d = Math.max(-i, i - wide, -j, j - 16, 0);
      if (d && bayer(x + i, y + j) > 0.25 + d / 9) plot(x + i, y + j, tube[0]);
    }
  }
  box(x, y, wide, 16, INK);
  for (const [i, j, w, h] of [[1, 1, wide - 2, 1], [1, 14, wide - 2, 1], [1, 1, 1, 14], [wide - 2, 1, 1, 14]]) {
    box(x + i, y + j, w, h, tube[2]);
  }
  for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) smallText(x + 5 + dx, y + 4 + dy, words, tube[1]);
  smallText(x + 5, y + 4, words, tube[3]);
}

function drawPagoda(cx, foot) {
  [[52, 0], [42, 17], [32, 33], [22, 47]].forEach(([half, up], n) => {
    const y = foot - up;
    box(cx - half + 12, y - 13, (half - 12) * 2, 13, NIGHT[0]);
    for (let i = -half + 16; i < half - 16; i += 6) {
      box(cx + i, y - 10, 3, 6, n === 1 && i > -4 && i < 4 ? PAPER[5] : ORANGE[3]);
    }
    paint(fill([[cx - half, y - 18], [cx - half + 8, y - 15], [cx - half + 14, y - 20], [cx + half - 14, y - 20],
      [cx + half - 8, y - 15], [cx + half, y - 18], [cx + half - 6, y - 11], [cx - half + 6, y - 11]]), NIGHT[0]);
    line([[cx - half + 14, y - 20], [cx + half - 14, y - 20]], 0.6, NIGHT[5], false);
  });
  box(cx - 1, foot - 84, 2, 20, NIGHT[0]);
}

const SHIRTS = [PINK[1], NIGHT[4], CYAN[1], PINK[0], NIGHT[5], CYAN[0]];

function drawCrowd() {
  for (const [y0, step, tone] of [[128, 12, 0], [135, 14, 1]]) {
    for (let x = 2 - tone * 5, i = 0; x < W + 8; x += step, i++) {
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

// The deck is a true ground plane: checkered panels and a painted ring, seen from the horizon line down.
function drawDeck() {
  for (let y = DECK_TOP; y < H; y++) {
    const below = y - HORIZON;
    const deep = 12600 / below;
    for (let x = 0; x < W; x++) {
      const across = ((x - 240) * 150) / below;
      const [u, v] = [across / 52, deep / 21];
      const plum = (Math.floor(u) + Math.floor(v)) & 1;
      const joint = Math.abs(u - Math.round(u)) < 0.018 || Math.abs(v - Math.round(v)) < 0.03;
      const ring = Math.abs(Math.hypot(across, (deep - 104) * 3.4) - 150);
      let light = 1.8 * Math.exp(-(((x - 250) / 170) ** 2)) + (y - DECK_TOP) / 150;
      for (const [cx, , r] of LANTERNS) light += 0.9 * Math.exp(-(((x - cx) / (r * 1.6)) ** 2));
      if (ring < 5) plot(x, y, dither(x, y, 0.6 + light * 0.8, [ORANGE[1], ORANGE[2], ORANGE[3], PAPER[4]]));
      else if (joint || ring < 7) plot(x, y, INK);
      else plot(x, y, dither(x, y, 0.7 + light, plum ? FLOOR_PLUM : FLOOR_NAVY));
    }
  }
  box(0, DECK_TOP - 7, W, 2, ORANGE[3]);
  box(0, DECK_TOP - 5, W, 3, PINK[1]);
  box(0, DECK_TOP - 2, W, 3, INK);
  for (let x = 0; x < W; x += 12) {
    const flag = [[x, DECK_TOP - 5], [x + 11, DECK_TOP - 5], [x + 5.5, DECK_TOP + 2]];
    paint(fill(flag), (x / 12) & 1 ? CYAN[2] : ORANGE[3]);
  }
}

function drawLantern(cx, cy, r) {
  const body = fill(oval(cx, cy, r, r * 0.84));
  paint(minus(grow(body, 1), body), PAPER[0]);
  paint(body, (x, y) => {
    const d = Math.hypot((x - cx) / r, (y - cy - r * 0.1) / (r * 0.84));
    const rib = Math.abs(Math.sin(((x - cx) / r) * 5.2)) > 0.93 ? 0.8 : 0;
    return dither(x, y, 5.4 - d * 3.6 - rib, PAPER);
  });
  const cap = Math.round(r * 0.45);
  const high = Math.round(r * 0.84);
  for (const y of [Math.round(cy) - high - 2, Math.round(cy) + high - 1]) {
    box(Math.round(cx) - cap, y, cap * 2, 3, INK);
    box(Math.round(cx) - cap + 1, y, cap * 2 - 2, 1, ORANGE[3]);
  }
  const foot = cy + high + 2;
  for (const dx of [-2, 0, 2]) line([[cx + dx, foot], [cx + dx * 1.6, foot + r * 0.6 + 1]], 0.7, PAPER[2], false);
}

function drawLanterns() {
  line(SMALL_LANTERNS.map(([x, y]) => [x, y - 7]), 0.6, INK);
  for (const [x, y] of SMALL_LANTERNS) drawLantern(Math.round(x), Math.round(y), 5);
  line([[-4, 0], ...LANTERNS.map(([x, y, r]) => [x, y - r * 0.84 - 3]), [W + 4, -2]], 0.8, INK);
  for (const one of LANTERNS) drawLantern(...one);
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

function drawBao() {
  const at = frame(244, 95, 1.13);
  const spot = (x, y) => at([[x, y]])[0];

  const sash = [[-20, 50], [-44, 49], [-60, 37], [-76, 36], [-64, 43], [-75, 50], [-46, 57], [-20, 56]];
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
  drawPan(...spot(57, -36), 358, 29);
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
  const [cx, cy, tilt] = [240, 128, -0.16];
  const ribbon = (rx, ry, thick, colour, from, to) => {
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
  ribbon(112, 40, 11, near ? RED[2] : RED[1], a, b);
  ribbon(112, 40, 7.5, near ? ORANGE[2] : ORANGE[1], a + 0.1, b - 0.08);
  ribbon(112, 40, 4, PAPER[4], a + 0.25, b - 0.2);
  if (near) ribbon(112, 40, 1.8, WHITE[3], a + 0.5, b - 0.5);
}

function drawSkewer() {
  const at = frame(0, 0);
  shade(tube(at([[376, 126, 9.5], [362, 126, 8.5], [354, 136, 7]])), GREEN);
  shade(tube(at([[354, 136, 5], [344, 143, 4.4]])), SKIN_COOL, { dark: 3 });
  shade(blob([[347, 136], [345, 149], [337, 152], [328, 143], [323, 132], [329, 128], [338, 136]]), COAL);
  line([[337, 153], [327, 144], [322, 132]], 1.2, WHITE[1]);
  shade(tube(at([[404, 88, 7.5], [422, 100, 7], [434, 100, 6]])), GREEN);
  shade(tube(at([[434, 100, 5], [444, 88, 4.4]])), SKIN_COOL, { dark: 3 });
  fist(frame(447, 80, 0.66, 0.35), SKIN_COOL);
  const shirt = [[384, 74], [402, 76], [412, 88], [406, 106], [394, 128], [372, 136], [362, 124], [368, 100]];
  shade(blob(shirt), GREEN, { dark: 8 });
  line([[374, 82], [378, 98]], 1.2, APRON[2], false);
  line([[398, 82], [394, 100]], 1.2, APRON[2], false);
  shade(fill([[372, 97], [397, 101], [401, 110], [388, 146], [360, 137], [364, 114]]), APRON, { dark: 5, light: 2 });
  line([[374, 118], [386, 120], [382, 130], [371, 128], [374, 118]], 0.7, APRON[0], false);
  line([[402, 108], [418, 122], [414, 132], [430, 138]], 1.9, INK);
  line([[402, 108], [418, 122], [414, 132], [430, 138]], 1, APRON[2]);
  shade(tube(at([[384, 136, 9.5], [382, 150, 9], [372, 164, 7]])), GREEN);
  shade(tube(at([[372, 164, 5], [366, 174, 4.4]])), SKIN_COOL, { dark: 3 });
  shade(blob([[372, 170], [368, 181], [356, 183], [346, 178], [350, 171], [362, 169]]), COAL);
  shade(tube(at([[386, 84, 7], [372, 84, 7], [362, 94, 5.5]])), GREEN);
  shade(tube(at([[362, 94, 4.8], [353, 104, 4.4]])), SKIN_COOL, { dark: 3 });
  fist(frame(349, 109, 0.66, -2.4), SKIN_COOL);

  const head = frame(400, 58, 1.05, 0.55, -1);
  for (const [a, long] of [[-0.95, 25], [-0.5, 30], [-0.05, 32], [0.4, 30], [0.85, 25]]) {
    const [sx, sy] = [Math.sin(a), -Math.cos(a)];
    const root = [sx * 6, -20 + sy * 2];
    const wide = [sx * (long * 0.45) + sy * 5, -20 + sy * (long * 0.45) - sx * 5];
    const other = [sx * (long * 0.45) - sy * 5, -20 + sy * (long * 0.45) + sx * 5];
    const tip = [sx * long, -20 + sy * long];
    line(head([tip, [sx * (long + 7), -20 + sy * (long + 7)]]), 1.9, INK, false);
    line(head([tip, [sx * (long + 7), -20 + sy * (long + 7)]]), 0.9, SKIN[2], false);
    shade(fill(head([root, wide, tip, other])), HAIR, { dark: 3, light: 1.6 });
  }
  shade(blob(head([[-19, -4], [-16, -18], [0, -23], [15, -17], [18, -4], [10, 6], [-14, 8]])), HAIR, { dark: 5 });
  const face = [[-12, -6], [0, -12], [16, -9], [18, 4], [16, 18], [6, 25], [-5, 21], [-13, 8]];
  shade(blob(head(face)), SKIN_COOL, { dark: 6, light: 2 });
  shade(fill(head(oval(-13, 3, 4, 6))), SKIN_COOL, { dark: 3, light: 1.2 });
  shade(tube(head([[-10, -19, 4], [0, -21, 4], [10, -19, 4]])), GREEN, { dark: 3, light: 1.4 });
  paint(fill(head(oval(0, 0, 6, 6.8))), INK);
  paint(fill(head(oval(0, 0, 5, 5.8))), WHITE[3]);
  paint(fill(head(oval(0.6, 0.6, 1.4, 1.5))), INK);
  line(head([[17, -5], [10.5, -0.5], [17, 3]]), 1.1, INK, false);
  line(head([[-6, -8], [4, -12]]), 1.3, INK, false);
  line(head([[10, -11], [17, -7]]), 1.3, INK, false);
  paint(fill(head(oval(14, 9, 3.4, 2.8))), RED[3]);
  paint(blob(head([[-1, 19], [2, 12], [8, 10], [13, 13], [14, 20], [10, 18.5], [4, 18.5]])), INK);
  paint(fill(head([[3, 12.4], [8, 11], [12, 13.4], [12, 14.6], [3, 14.4]])), WHITE[3]);
  paint(fill(head(oval(7, 17, 3.4, 1.2))), RED[2]);
}

function drawWok() {
  const cool = { lx: 0.35, ly: -0.95 };
  const at = frame(166, 0);
  const coat = [[-94, 210], [-90, 156], [-70, 132], [-34, 122], [36, 122], [72, 132], [92, 160], [96, 210]];
  shade(blob(at(coat)), JACKET, { ...cool, dark: 12, light: 3 });
  shade(fill(at([[-34, 134], [36, 134], [46, 214], [-46, 214]])), SLATE, { ...cool, dark: 0, light: 2 });
  line(at([[-34, 134], [-46, 214]]), 1.8, ORANGE[2], false);
  line(at([[36, 134], [46, 214]]), 1.8, ORANGE[2], false);
  const scarf = [[-36, 118], [0, 126], [36, 118], [40, 130], [10, 142], [0, 152], [-12, 142], [-40, 130]];
  shade(blob(at(scarf)), ORANGE, { ...cool, dark: 5 });

  const puffs = [oval(-28, 32, 19, 17), oval(-2, 26, 25, 20), oval(27, 32, 19, 17), oval(0, 40, 36, 14)];
  shade(union(...puffs.map((p) => fill(at(p)))), JACKET, { ...cool, dark: 8, light: 3 });
  line(at([[-14, 26], [-10, 36], [-12, 46]]), 0.9, JACKET[1]);
  line(at([[14, 26], [10, 36], [12, 46]]), 0.9, JACKET[1]);
  const face = [[-42, 78], [-36, 60], [36, 60], [42, 78], [46, 100], [34, 122], [0, 132], [-34, 122], [-46, 100]];
  shade(blob(at(face)), SKIN_BOSS, { ...cool, lx: 0.9, ly: -0.3, dark: 9, light: 2.5 });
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

  shade(tube(at([[-78, 160, 20], [-92, 178, 18], [-84, 160, 16]])), JACKET, { ...cool, dark: 9 });
  shade(tube(at([[-82, 162, 14], [-72, 146, 14]])), SKIN_BOSS, { ...cool, dark: 8 });
  fist(frame(...at([[-66, 130]])[0], 1.75, 0.1), SKIN_BOSS, cool);
}

function star(cx, cy, points, inner, outer, turn = 0) {
  return Array.from({ length: points * 2 }, (_, i) => {
    const a = (i / (points * 2)) * TAU + turn;
    const r = i % 2 ? inner : outer * (i % 4 ? 0.72 : 1);
    return [cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.92];
  });
}

function drawBurst() {
  const [x, y] = HIT;
  for (const [size, colour] of [[1.12, INK], [1, RED[2]], [0.84, ORANGE[2]], [0.66, PAPER[4]], [0.44, WHITE[3]]]) {
    paint(fill(star(x, y, 14, 34 * size, 74 * size, 0.12)), colour);
  }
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

function drawDebris() {
  for (const [x, y, r] of [[366, 34, 2.4], [378, 24, 1.8], [360, 46, 1.5]]) {
    shade(tube([[x, y, r], [x + 4, y - 4, r * 0.5]]), MOON, { dark: 1, light: 0 });
  }
  for (const [x, y, long, r] of [[396, 162, 46, 1.6], [404, 152, 30, 1.2], [424, 112, 34, 1.4]]) {
    paint(tube([[x, y, 0.5], [x + long * 0.8, y - long * 0.32, r]]), MOON[3]);
  }
}

drawSky();
drawMoon();
drawCity();
drawPagoda(312, 128);
drawNeonSign(70, 98, "HOT SOUP", CYAN);
drawNeonSign(392, 100, "NOODLES", PINK);
drawCrowd();
drawDeck();
drawLanterns();
const layers = [onLayer(drawWok), onLayer(drawSkewer), onLayer(drawBao)];
const cutout = (made, r) => {
  paint(grow(maskOf(made), r), INK);
  stamp(made);
};
layers[0].forEach((v, i) => {
  const y = Math.floor(i / W);
  if (v >= 0 && bayer(i % W, y) < (y - 173) / 9) layers[0][i] = INK;
});
cutout(layers[0], 1);
drawBurst();
cutout(layers[1], 1);
drawWhirl(false);
cutout(layers[2], 1.5);
drawWhirl(true);
drawDebris();
drawPlaque();
drawLogo();

const rows = Array.from({ length: H * 2 }, (_, y) => {
  const at = (y >> 1) * W;
  return Array.from({ length: W * 2 }, (__, x) => canvas[at + (x >> 1)]);
});
if (palette.length > 256) throw new Error(`the cover uses ${palette.length} colours; a palette PNG holds 256`);
writeIndexed(join(ROOT, "assets/cover.png"), rows, palette);

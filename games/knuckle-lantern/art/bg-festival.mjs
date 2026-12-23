// Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
// The lantern festival: the stage's sky and market banks redrawn, each tile number in the place it already has.

import { BANK_BASE, COLS, FrameBank, Pic, art } from "./bg-lib.mjs";
import { PEOPLE } from "./bg-crowd.mjs";
import { BOWL_ICON, BUN_ICON, MOON, PAGODA, SIGN_HANZI, neonMask, neonText } from "./bg-shapes.mjs";
import { BANNER_ROW, STAGE_COLS, STREET, towers } from "./bg-stage.mjs";

export const FEST_FRAMES = 8;
export const FEST_PALS = [
  [0x0f, 0x14, 0x28, 0x30],
  [0x0f, 0x16, 0x27, 0x38],
  [0x0f, 0x14, 0x28, 0x3c],
  [0x0f, 0x04, 0x06, 0x28],
];

const RIGHT = STAGE_COLS * 8;
const SKY_TOP = 48;
const SKY_END = 72;

const SMALL = art(`
  .22.
  2332
  2332
  .22.`);
const MIDDLE = art(`
  .222222.
  22333322
  23333332
  23333332
  22333322
  .222222.
  ..1221..
  ...22...`);
const LARGE = art(`
  ....333333....
  ..2222222222..
  .223223322322.
  22322333322322
  22323333332322
  22323333332322
  22323333332322
  22322333322322
  .223223322322.
  ..2222222222..
  ....333333....
  .....2.22.2...
  .....2.22.2...`);

// A lantern climbs by its spacing over the loop, so the last frame runs into the first.
function rise(pic, x, picture, spacing, start, f, end = SKY_END) {
  const y0 = SKY_TOP - spacing + ((((start - (f * spacing) / FEST_FRAMES) % spacing) + spacing) % spacing);
  for (let y = y0; y < end; y += spacing) {
    picture.forEach((row, j) => {
      if (y + j >= SKY_TOP && y + j < end) pic.stamp(x, y + j, [row]);
    });
  }
}

const RAYS = 16;
function firework(pic, cx, cy, step) {
  const s = step & 7;
  const dot = (a, r, v, drop = 0) => {
    const y = Math.round(cy + Math.sin(a) * r * 0.7 + drop);
    if (y >= SKY_TOP && y < SKY_TOP + 16) pic.set(Math.round(cx + Math.cos(a) * r), y, v);
  };
  if (s === 0) {
    pic.rect(cx, cy, 1, 8, 2);
    pic.rect(cx, cy - 1, 1, 3, 3);
    return;
  }
  if (s === 1) {
    pic.disc(cx + 0.5, cy + 0.5, 5, 4, 2);
    pic.disc(cx + 0.5, cy + 0.5, 3, 2.4, 3);
    return;
  }
  const [from, to] = [0, 0, [2, 8], [4, 12], [7, 15], [10, 15], [12, 15], [14, 15]][s];
  for (let k = 0; k < RAYS; k++) {
    const a = ((k + 0.5) / RAYS) * Math.PI * 2;
    const long = k & 1 ? to : to - 3;
    if (s > 5 && (k + s) & 1) continue;
    for (let r = from; r <= long; r += s > 4 ? 2 : 1) dot(a, r, r > long - 3 && s < 6 ? 3 : 2, s > 4 ? s - 4 : 0);
  }
  if (s < 5) pic.disc(cx + 0.5, cy + 0.5, 4 - s + 1.5, 3 - s + 1.5, 3);
}

function sky(pic, f) {
  pic.rect(0, SKY_TOP, RIGHT, SKY_END - SKY_TOP, 1);
  pic.stamp(168, SKY_TOP, MOON);
  [[65, 3], [82, 6], [217, 4], [235, 6]].forEach(([x, start]) => (
    rise(pic, x, SMALL, 8, start, f)));
  for (const [x, start] of [[71, 4], [87, 12], [225, 9]]) rise(pic, x, MIDDLE, 16, start, f);
  firework(pic, 47, 57, f);
  firework(pic, 271, 57, f + 4);
  lowTowers(pic, f);
  pic.stamp(141, SKY_TOP, PAGODA);
  rise(pic, 120, MIDDLE, 16, 2, f);
  for (const [x, start] of [[241, 6], [193, 22]]) rise(pic, x, LARGE, 24, start, f);
}

// The stage's own skyline with its tall roofs taken down, to leave more sky for the show.
function lowTowers(pic, f) {
  const open = pic.px.slice();
  towers(pic, f);
  for (let x = 0; x < RIGHT; x++) {
    const roof = 59 + ((((x + 3) >> 4) * 7) % 5);
    for (let y = SKY_TOP; y < roof; y++) pic.set(x, y, open[y * pic.w + x]);
  }
}

function lantern(pic, x, y, lean, hot) {
  pic.each(x, y, 16, 15, (_, __, i, j) => {
    const d = Math.hypot(i - 7.5, (j - 6) * 1.1);
    return d < 7.6 || (d < (hot ? 9.6 : 8.6) && (i + j) & 1) ? 1 : null;
  });
  pic.rect(x + 5, y, 6, 2, 3);
  ["..22222222..", ".2233333322.", "223333333322", "233333333332", "233333333332", "223333333322", ".2233333322.",
    "..22222222.."].forEach((row, j) => pic.stamp(x + 2 + Math.round((lean * j) / 8), y + 2 + j, [row]));
  pic.rect(x + 5 + lean, y + 10, 6, 1, 3);
  for (const i of [5, 7, 8, 10]) pic.rect(x + i + lean, y + 11, 1, i === 5 || i === 10 ? 2 : 4, 2);
}

function market(pic, f) {
  const lean = [0, 1, 1, 0, 0, -1, -1, 0][f];
  const beat = (f >> 1) & 1;
  [...STREET].forEach((kind, u) => {
    const x = u * 16;
    if (x >= RIGHT || kind === ".") return;
    if (kind === "L") {
      lantern(pic, x, 80, u & 1 ? lean : -lean, beat);
      return;
    }
    const units = "BSN".includes(kind) ? 4 : 1;
    pic.rect(x, 80, units * 16, 15, 1);
    if (units === 1) {
      neonMask(pic, x + 1, 82, SIGN_HANZI[{ k: "skewer", n: "noodle", b: "bun" }[kind]], 3, beat ? 2 : 1);
      return;
    }
    for (let i = 0; i < units * 16; i++) {
      const lit = ((i >> 1) + f) % 4 < 2;
      pic.set(x + i, 80, lit ? 3 : 2);
      pic.set(x + i, 94, lit ? 2 : 3);
    }
    const glow = beat ? 2 : 0;
    if (kind === "B") {
      neonText(pic, x + 1, 83, "BAO", 3, glow);
      neonText(pic, x + 33, 83, "BAO", 3, glow);
      pic.stamp(x + 56, 85, BUN_ICON);
    } else if (kind === "S") neonText(pic, x + 1, 83, "HOT SOUP", 3, glow);
    else {
      neonText(pic, x + 1, 83, "NOODLES", 3, glow);
      pic.stamp(x + 56, 85, BOWL_ICON);
    }
  });
  pic.rect(0, 95, RIGHT, 1, 0);
}

function crowd(pic, f) {
  pic.rect(0, 97, RIGHT, 15, 1);
  for (let i = 0; i < RIGHT >> 4; i++) {
    const up = (i + (f >> 1)) & 1;
    const warm = STREET[i] === "L" ? { 2: 3, 3: 2 } : {};
    // The third person's upper half is one set of tiles under a sign and under a lantern: no swap, and no higher.
    const shared = i % 5 === 2;
    const skin = shared ? 2 : (warm[2] ?? 2);
    const x = i * 16;
    const y = up ? (shared ? 99 : 98) : 100;
    pic.rect(x, up ? 97 : 102, 2, 15, 0);
    pic.rect(x + 14, up ? 97 : 102, 2, 15, 0);
    PEOPLE[i % 5].forEach((row, j) => {
      if (y + j < 112) pic.stamp(x, y + j, [row], warm);
    });
    for (const at of [x, x + 14]) pic.rect(at, up ? 97 : 103, 2, up ? 7 : 3, skin);
  }
  pic.rect(0, 112, RIGHT, 1, 3);
  pic.rect(0, 113, RIGHT, 1, 3);
  pic.rect(0, 114, RIGHT, 1, 2);
  for (let x = 0; x < RIGHT; x += 8) {
    for (let j = 0; j < 4; j++) pic.rect(x + j + 1, 115 + j, 7 - j * 2, 1, ((x >> 3) + (f >> 1)) & 1 ? 2 : 3);
  }
}

export function paintFestival(f) {
  const pic = new Pic();
  sky(pic, f);
  market(pic, f);
  crowd(pic, f);
  return pic;
}

// Columns the camera can bring on screen, with those the skill's banner leaves open first.
const SEEN = Array.from({ length: 34 }, (_, i) => i + 3);
const underBanner = (row, col) => (row === BANNER_ROW || row === BANNER_ROW + 1) && col >= 12 && col < 28;

// Takes each tile from the cell that shows its number. A number shown twice must have one picture for both.
export function festivalBank(name, stage, like, rows) {
  const pics = Array.from({ length: FEST_FRAMES }, (_, f) => paintFestival(f));
  const bank = new FrameBank(name, FEST_FRAMES);
  const cells = rows.flatMap((row) => SEEN.map((col) => ({ row, col, hidden: underBanner(row, col) })));
  cells.sort((a, b) => a.hidden - b.hidden);
  const chosen = new Map();
  bank.torn = [];
  for (const { row, col, hidden } of cells) {
    const id = stage.nt[row * COLS + col] - BANK_BASE;
    if (id < 0) continue;
    const seq = pics.map((p) => p.tile(col, row));
    if (!chosen.has(id)) chosen.set(id, seq);
    else if (seq.some((t, f) => t.join() !== chosen.get(id)[f].join())) bank.torn.push({ row, col, id, hidden });
  }
  bank.tiles = like.tiles.map((have, id) => (
    chosen.get(id) ?? Array.from({ length: FEST_FRAMES }, (_, f) => have[f % like.frames])));
  bank.wanted = like.used;
  return bank;
}

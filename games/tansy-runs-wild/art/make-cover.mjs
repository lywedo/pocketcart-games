#!/usr/bin/env node
// Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
// Draws assets/cover.png, 960 by 512: a print of 240 by 128 points, four pixels each. Usage: make-cover.mjs [file.png]

import { mkdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { ART, Pic, either, grown, rect, saveScreen } from "./bg-lib.mjs";
import { HANZI, RUNS_WILD, TANSY, letter, printWord } from "./logo.mjs";
import { paintActor } from "./make-spr.mjs";
import { stages } from "./palettes.mjs";
import { SWALLOW, earthWall } from "./scene-terraces.mjs";

const [WIDE, HIGH, SCALE] = [240, 128, 4];
const { cloth, bg, spr } = stages.terraces;
const [SKY, LEAF, EARTH, ACCENT] = bg;

const page = Array.from({ length: HIGH }, () => new Uint8Array(WIDE).fill(cloth));
const dot = (x, y, colour) => {
  if (x >= 0 && y >= 0 && x < WIDE && y < HIGH) page[y][x] = colour;
};

/** Lays a picture of colours 1 to 3 on the page. */
function lay(pic, colours, left = 0, top = 0) {
  for (let y = 0; y < pic.h; y++) for (let x = 0; x < pic.w; x++) if (pic.get(x, y)) dot(left + x, top + y, colours[pic.get(x, y) - 1]);
}

function gap(area) {
  const wide = grown(area);
  for (let y = wide.y0; y < wide.y1; y++) for (let x = wide.x0; x < wide.x1; x++) if (wide.has(x, y)) dot(x, y, cloth);
}

/* ---- The morning behind ---- */

const SUN = { x: 74, y: 100 };
const TERRACE_TOP = 96;
const WALL = 194;

function sky() {
  const pic = new Pic(WIDE, HIGH);
  for (const [y, from, to] of [[5, 0, 150], [8, 24, 190], [84, 0, 18], [89, 0, 14], [79, 118, 144], [92, 112, 140]]) pic.fill(rect(from, y, to - from, 1), 2);
  pic.stamp(108, 80, SWALLOW);
  lay(pic, SKY);
}

function sunrise() {
  const pic = new Pic(WIDE, HIGH).fill(rect(SUN.x - 36, SUN.y - 26, 72, 26), (x, y) => {
    const [dx, dy] = [x + 0.5 - SUN.x, y + 0.5 - SUN.y];
    const far = Math.hypot(dx, dy);
    const angle = Math.atan2(dy, dx);
    if (far < 14) return Math.cos(12 * angle) > 0.4 && far > 7 && far < 12 ? 3 : 2;
    if (far < 15.4) return 1;
    if (far < 17.5 || far > 25 || Math.cos(16 * angle) < 0.1) return 0;
    return far < 21 ? 3 : 2;
  });
  lay(pic, ACCENT);
}

const CROP = ["2...2...", ".2.2....", "..2....."];

function terraces() {
  for (let level = 0; level < 4; level++) {
    const [top, half] = [TERRACE_TOP + level * 8, 40 + level * 26];
    const golden = level === 1;
    const [left, right] = [SUN.x - half, Math.min(146 + level * 2, SUN.x + half)];
    const pic = new Pic(WIDE, HIGH).fill(rect(left, top, right - left, 8), (x, y) => {
      const [row, near] = [y - top, Math.min(x - left, right - 1 - x)];
      if (row < 3 && near < [4, 2, 1][row]) return 0;
      if (row === 0) return golden ? 3 : 2;
      if (row === 1 || near === 0) return 1;
      if (row === 7) return 0;
      const crop = CROP[row - 3]?.[(x + level * 3) & 7] === "2";
      return golden ? (crop ? 1 : 2) : crop ? 2 : 3;
    });
    lay(pic, golden ? EARTH : LEAF);
  }
}

/* ---- The bank and its leaves ---- */

function bank() {
  const wall = earthWall();
  const area = rect(WALL, 0, WIDE - WALL, HIGH);
  gap(area);
  lay(new Pic(WIDE, HIGH).fill(area, (x, y) => wall.get(x - WALL < 16 ? x - WALL : 16 + ((x - WALL) & 15), y & 15)), EARTH);
}

function leaf(tip, top, wide) {
  const deep = (x) => (Math.sin(Math.min(1, (x - tip) / wide) * 2.5) ** 0.8) * wide * 0.5 + 1;
  const area = { ...rect(tip, top, wide, Math.ceil(wide * 0.6)), has: (x, y) => x >= tip && x < tip + wide && y >= top && y - top <= deep(x) };
  gap(area);
  const pic = new Pic(WIDE, HIGH).fill(area, (x, y) => {
    const [across, down] = [x - tip, y - top];
    if (down === 0) return 3;
    if (down === 1 || !area.has(x, y + 1) || across === 0) return 1;
    const rib = 3 + across * 0.16;
    if (Math.abs(down - rib) < 0.8) return 3;
    return (across + (down > rib ? down : -down)) % 6 === 0 ? 3 : 2;
  });
  lay(pic, LEAF);
}

/* ---- Tansy, twice her size on the console, with her edges kept clean ---- */

function hero(left, top) {
  const [wide, high] = [48, 48];
  const cells = Array.from({ length: high }, () => new Array(wide).fill(null));
  paintActor((x, y, colour) => {
    if (cells[y]?.[x] !== undefined) cells[y][x] = colour;
  }, "tansy", { x: 24, feet: 40, pose: "jump", arm: "arm_fwd", left: false, phase: 0, palettes: spr });
  const at = (x, y) => cells[y]?.[x] ?? null;
  for (let y = 0; y < high; y++) {
    for (let x = 0; x < wide; x++) {
      const [mid, up, down, before, after] = [at(x, y), at(x, y - 1), at(x, y + 1), at(x - 1, y), at(x + 1, y)];
      const smooth = up !== down && before !== after;
      const four = [before === up, up === after, before === down, down === after].map((same, i) => (smooth && same ? [up, up, down, down][i] : mid));
      four.forEach((colour, i) => {
        if (colour !== null) dot(left + x * 2 + (i & 1), top + y * 2 + (i >> 1), colour);
      });
    }
  }
}

/* ---- The title ---- */

function title() {
  const big = TANSY.map(([char, x]) => letter(char, 14 + x * 0.93, 12, 1.02, 5));
  const small = RUNS_WILD.map(([char, x]) => letter(char, 15 + x * 0.66, 56, 0.48, 2.7));
  gap(either(...big));
  lay(printWord(new Pic(WIDE, HIGH), big, 3), ACCENT);
  gap(either(...small));
  lay(printWord(new Pic(WIDE, HIGH), small, 1), LEAF);
}

function seal(left, top) {
  const pic = new Pic(22, 76).fill(rect(0, 0, 22, 76), 1).fill(rect(0, 0, 21, 75), 2);
  HANZI.forEach((rows, i) => pic.stamp(3, 3 + i * 18, rows, { map: { "#": 3 } }));
  gap(rect(left, top, 22, 76));
  lay(pic, [ACCENT[0], ACCENT[1], cloth], left, top);
}

sky();
sunrise();
terraces();
bank();
seal(210, 26);
leaf(166, 22, 29);
leaf(157, 110, 38);
title();
paintActor(dot, "snips", { x: 24, feet: TERRACE_TOP + 16, pose: "walk", phase: 0, palettes: spr });
hero(122, 27);

const file = resolve(process.argv[2] ?? join(ART, "..", "assets", "cover.png"));
mkdirSync(dirname(file), { recursive: true });
saveScreen(file, page, SCALE);
console.log(`Wrote ${file}`);

#!/usr/bin/env node
// Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
// Refuses look-alike outlines and wide or odd sprites. --sheet <png>: outlines. --all <png>: every pose, by stage

import { mkdirSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { packPicture } from "../data/pictures.mjs";
import { bodies, parts } from "./bosses.mjs";
import { foes } from "./foes.mjs";
import { Canvas, armTiles, cast, paintActor, paintBody, shapeFrom, smallTiles, spritesOf, usage } from "./make-spr.mjs";
import { stages } from "./palettes.mjs";
import { armPages } from "./tansy.mjs";

const MOST_SHARED = 0.65;
const TILE = 8;
const NARROW = 2;
const WIDE_LINES = {
  tansy: 8, nibs: 8, rolly: 24, whirr: 8, magpie: 8, tom: 8, huff: 16, drencher: 8, clip: 16, snips: 0, edger: 0, kite: 8,
  kite_box: 24, kite_legs: 16, kite_scrap: 8, baron: 16,
};
const WIDEST = { kite: 4, kite_box: 4, kite_legs: 4 };
const ON_A_LINE = 8;

const names = ["tansy", ...Object.keys(foes)];
const compared = [...names, ...Object.keys(bodies)];
const problems = [];
const isArm = (pose) => pose.startsWith("arm_");
const arms = Object.keys(cast.tansy).filter(isArm);

const paint = (plot, name, { pose, ...at }) =>
  (bodies[name] ? paintBody(plot, name, { state: pose, ...at }) : paintActor(plot, name, { pose, ...at }));

const posesOf = (name) => (bodies[name]
  ? Object.keys(bodies[name].states).flatMap((pose) => [0, 1].map((phase) => ({ pose, phase })))
  : Object.entries(cast[name]).filter(([pose]) => !isArm(pose))
    .flatMap(([pose, sprites]) => sprites[0].cells.map((_, phase) => ({ pose, phase }))));

const frames = compared.flatMap((name) => posesOf(name).map((at) => ({
  name, ...at, shape: shapeFrom((plot) => paint(plot, name, { x: 0, feet: 0, palettes: stages.terraces.spr, ...at })),
})));

const area = (shape) => shape.flat().reduce((sum, v) => sum + v, 0);
const mirrored = (shape) => shape.map((row) => [...row].reverse());

function common(a, b, down) {
  const across = Math.round((a[0].length - b[0].length) / 2);
  return a.reduce((sum, row, y) => sum + row.reduce((n, v, x) => n + (v && b[y - down]?.[x - across] ? 1 : 0), 0), 0);
}

/** The part of the larger shape that the smaller one covers; the worst of centred, on one floor, and mirrored. */
function shared(a, b) {
  const drop = a.length - b.length;
  const covers = [b, mirrored(b)].flatMap((other) => [drop, Math.round(drop / 2)].map((down) => common(a, other, down)));
  return Math.max(...covers) / Math.max(area(a), area(b));
}

function worstPair(one, two) {
  const pairs = frames.filter((f) => f.name === one).flatMap((a) =>
    frames.filter((f) => f.name === two).map((b) => ({ value: shared(a.shape, b.shape), poses: `${a.pose} and ${b.pose}` })));
  const over = pairs.filter(({ value }) => value > MOST_SHARED);
  for (const poses of new Set(over.map((p) => p.poses))) {
    const value = Math.max(...over.filter((p) => p.poses === poses).map((p) => p.value));
    problems.push(`${one} and ${two} share ${(value * 100).toFixed(1)}% of their outline: ${poses}`);
  }
  return Math.max(...pairs.map(({ value }) => value));
}

function checkPairs() {
  console.log(`Shared outline in percent, worst frame, limit ${MOST_SHARED * 100}:`);
  console.log(`${"".padEnd(9)}${compared.map((n) => n.slice(0, 6).padStart(7)).join("")}`);
  let worst = { value: 0 };
  compared.forEach((one, i) => {
    const row = compared.slice(0, i).map((two) => {
      const value = worstPair(one, two);
      if (value > worst.value) worst = { value, one, two };
      return (value * 100).toFixed(0).padStart(7);
    });
    console.log(`${one.padEnd(9)}${row.join("")}`);
  });
  console.log(`Closest pair: ${worst.one} and ${worst.two}, ${(worst.value * 100).toFixed(1)}%.`);
}

function widthOf(name, pose, arm) {
  const sprites = spritesOf(name, { x: 0, feet: 0, pose, arm });
  const lines = new Map();
  for (const { y } of sprites) {
    if (y % 2) problems.push(`${name} ${pose}: a sprite on an odd line, ${y}`);
    for (let line = y; line < y + TILE; line++) lines.set(line, (lines.get(line) ?? 0) + 1);
  }
  const widest = Math.max(...lines.values());
  const wide = [...lines.values()].filter((n) => n > NARROW).length;
  if (widest > (WIDEST[name] ?? NARROW + 1) || wide > (WIDE_LINES[name] ?? 0)) {
    problems.push(`${name} ${pose} ${arm ?? ""}: ${widest} sprites on a line, more than ${NARROW} on ${wide} lines`);
  }
  try {
    packPicture(sprites.map((s) => ({ ...s, dx: s.x, dy: s.y })), `${name} ${pose}`);
  } catch (error) {
    problems.push(error.message);
  }
  return { count: sprites.length, widest, wide };
}

function checkWidths() {
  const all = [...names, ...Object.keys(cast).filter((name) => !names.includes(name))];
  const widest = {};
  for (const name of all) {
    for (const pose of Object.keys(cast[name]).filter((key) => !isArm(key))) {
      const seen = (name === "tansy" ? arms : [undefined]).map((arm) => widthOf(name, pose, arm));
      const most = (field) => Math.max(...seen.map((s) => s[field]));
      widest[name] = Math.max(widest[name] ?? 0, most("widest"));
      console.log(`  ${`${name} ${pose}`.padEnd(22)} ${most("count")} sprites, at most ${most("widest")} on a line, more than 2 on ${most("wide")} lines`);
    }
  }
  console.log(`With Tansy on the same line, of ${ON_A_LINE}: ${all.slice(1).map((name) => `${name} ${widest[name] + widest.tansy}`).join(", ")}.`);
}

function checkArms() {
  const loose = armPages.filter((page) => armTiles[page] !== armTiles[armPages[0]]);
  if (loose.length) problems.push(`Tansy's arms have other tile numbers on page ${loose.join(", ")}`);
}

const COLUMNS = 6;
const CELL = 34;
const CELL_HIGH = 52;
const FLOOR = 42;
const BIG = 4;
const SMALL_HIGH = 46;
const MOST_COLOURED = 7;
const INK = 0x0f;
const PAPER = 0x30;
const COLOURED = {
  terraces: [["tansy", "run_1"], ["snips"], ["nibs"], ["rolly"], ["whirr"], ["magpie"], ["flatfoot_seat"]],
  washday: [["tansy", "run_1"], ["tom"], ["tom", "bare"], ["huff"], ["huff", "open"], ["magpie"], ["bellows_kite"]],
  lawn: [["tansy", "run_1"], ["drencher"], ["drencher", "tip"], ["edger"], ["clip", "bush"], ["clip", "leap"], ["baron_baize", "stand"]],
};

function writeText(canvas, text, x, y) {
  const source = readFileSync(join(dirname(fileURLToPath(import.meta.url)), "..", "tools", "font8x8_basic.h"), "utf8");
  const glyphs = source.match(/\{\s*(?:0x[0-9A-Fa-f]{2},?\s*){8}\}/g);
  [...text].forEach((ch, i) => glyphs[ch.charCodeAt(0)].match(/0x[0-9A-Fa-f]{2}/g).forEach((bits, j) => {
    for (let b = 0; b < TILE; b++) if ((Number(bits) >> b) & 1) canvas.plot(x + i * TILE + b, y + j, INK);
  }));
}

function saveSheet(path) {
  const black = Array.from({ length: 4 }, () => [INK, INK, INK]);
  const wide = COLUMNS * CELL * BIG;
  const bigHigh = Math.ceil(compared.length / COLUMNS) * CELL_HIGH * BIG;
  const colourHigh = SMALL_HIGH * 3;
  const sets = Object.entries(stages);
  const sheet = new Canvas(wide, SMALL_HIGH + bigHigh + sets.length * colourHigh, PAPER);

  compared.forEach((name, i) =>
    paint(sheet.plot, name, { x: 30 + i * Math.floor((wide - 30) / compared.length), feet: SMALL_HIGH - 3 - below(name), palettes: black }));

  compared.forEach((name, i) => {
    const left = (i % COLUMNS) * CELL * BIG;
    const top = SMALL_HIGH + Math.floor(i / COLUMNS) * CELL_HIGH * BIG;
    const cell = new Canvas(CELL, CELL_HIGH, PAPER);
    paint(cell.plot, name, { x: CELL / 2, feet: FLOOR - below(name), palettes: black });
    sheet.copy(cell, left, top, BIG);
    writeText(sheet, name.toUpperCase().replace("_", " "), left + 28, top + (FLOOR + 4) * BIG);
  });

  sets.forEach(([stage, { cloth, spr }], s) => {
    const top = SMALL_HIGH + bigHigh + s * colourHigh;
    const strip = new Canvas(COLOURED[stage].length * CELL, SMALL_HIGH, cloth);
    COLOURED[stage].forEach(([name, pose], i) =>
      paint(strip.plot, name, { x: i * CELL + CELL / 2, feet: SMALL_HIGH - 5, pose, palettes: spr }));
    sheet.rect(0, top, wide, colourHigh, cloth);
    sheet.copy(strip, 0, top, 3);
    COLOURED[stage].slice(0, 4).forEach(([name, pose], i) =>
      paintActor(sheet.plot, name, { x: MOST_COLOURED * CELL * 3 + 28 + (i % 2) * 40, feet: top + 60 + (i >> 1) * 44, pose, left: true, palettes: spr }));
  });
  mkdirSync(dirname(path), { recursive: true });
  sheet.save(path);
}

const ALL_COLUMNS = 12;
const ALL_CELL = 34;
const ALL_HIGH = 46;
const ALL_BIG = 3;
const SMALL_PALETTES = { 5: 2, 8: 2, 10: 1, 11: 0, 16: 1, 17: 1, 20: 1, 21: 1, 22: 1, 23: 1, 24: 1, 25: 1, 26: 1, 28: 1, 30: 1 };

const below = (name) => Math.max(0, ...Object.values(cast[name] ?? {}).flat().map(({ dy }) => dy + TILE));

function saveAll(path, { cloth, spr }, number) {
  const cells = [];
  const line = () => { while (cells.length % ALL_COLUMNS) cells.push(null); };
  const add = (name, at) => cells.push((canvas) => paint(canvas.plot, name, { x: 17, feet: 40 - below(name), palettes: spr, ...at }));
  const kinds = Object.keys(foes).filter((name) => foes[name].stages[0] === number);
  const inBodies = Object.values(bodies).flatMap(({ places }) => Object.keys(places));
  const machine = Object.keys(parts).filter((name) => parts[name].stage === number && !inBodies.includes(name));
  const machines = Object.keys(bodies).filter((name) => bodies[name].stage === number);
  for (const name of [...(number === 1 ? ["tansy"] : []), ...kinds, ...machines, ...machine]) {
    if (["tansy", kinds[0], ...machines, machine[0]].includes(name)) line();
    posesOf(name).forEach((at) => add(name, at));
    if (name === "tansy") {
      line();
      arms.forEach((arm) => add(name, { pose: arm.includes("down") ? "fall" : arm.includes("diag") ? "run_1" : "stand_1", arm }));
    }
  }
  line();
  const smallRow = cells.length / ALL_COLUMNS;
  const sheet = new Canvas(ALL_COLUMNS * ALL_CELL * ALL_BIG, (smallRow * ALL_HIGH + 40) * ALL_BIG, cloth);
  cells.forEach((draw, i) => {
    if (!draw) return;
    const canvas = new Canvas(ALL_CELL, ALL_HIGH, cloth);
    draw(canvas);
    sheet.copy(canvas, (i % ALL_COLUMNS) * ALL_CELL * ALL_BIG, Math.floor(i / ALL_COLUMNS) * ALL_HIGH * ALL_BIG, ALL_BIG);
  });
  const small = new Canvas(ALL_COLUMNS * ALL_CELL, 40, cloth);
  smallTiles.forEach((tile, i) => tile.forEach((v, p) => {
    if (v) small.plot(4 + (i % 32) * 12 + (p % TILE), 6 + Math.floor(i / 32) * 14 + Math.floor(p / TILE), spr[SMALL_PALETTES[i] ?? 3][v - 1]);
  }));
  sheet.copy(small, 0, smallRow * ALL_HIGH * ALL_BIG, ALL_BIG);
  mkdirSync(dirname(path), { recursive: true });
  sheet.save(path);
}

checkPairs();
checkWidths();
checkArms();
for (const [name, { used, size }] of Object.entries(usage.banks)) if (used) console.log(`  ${name}: ${used} of ${size} tiles`);

const at = process.argv.indexOf("--sheet");
if (at > 0) saveSheet(resolve(process.argv[at + 1]));
const allAt = process.argv.indexOf("--all");
if (allAt > 0) {
  const path = resolve(process.argv[allAt + 1]);
  Object.values(stages).forEach((stage, i) => saveAll(i ? path.replace(/(\.\w+)$/, `-${i + 1}$1`) : path, stage, i + 1));
}

if (problems.length) {
  problems.forEach((p) => console.error(`check-spr: ${p}`));
  process.exit(1);
}
console.log("check-spr: passed");

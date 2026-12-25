// Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
// Shows a picture with a stage on it, from tile numbers and banks only, and checks the console's rules.

import { CELL, TILE } from "./brush.mjs";
import { COLS, FIELD, HALF, HIGH, ROWS, SEAM_ROW, SEPARATOR_ROW, WIDE } from "./plan.mjs";

export const PIXELS_WIDE = COLS * TILE;
export const PIXELS_HIGH = ROWS * TILE;
const SPLIT_FIELD = 28;
const SPLIT_SEAM = 132;
const FLAT = 24;
const LINE_SPRITES = 8;
const ALL_SPRITES = 64;
export const CELLS_NEEDED = 42;

// By ground number; wet and baked have a second look where column plus row is odd.
const GROUND_BLOCK = [0, 1, 3, 5, 6, 7, 8, 9, 10, 11, 12, 13, 16, 19, 22, 0];
const JAR = 20;
const FOOT = 23;
const GATE = 24;

/** The block of every field cell at the start of a stage read by make-levels.mjs. */
export function stageBlocks(picture, stage) {
  const blocks = [];
  let jars = 0;
  for (let row = 0; row < HIGH; row++) {
    for (let col = 0; col < WIDE; col++) {
      const cell = row * 16 + col + 1;
      const ground = stage.field[cell];
      const odd = (row + col + 1) & 1;
      if (stage.gates.includes(cell)) blocks.push(GATE);
      else if (ground === 14) blocks.push(jars++ < 3 ? JAR : FOOT);
      else if (ground === 0) blocks.push(picture.under[row * WIDE + col]);
      else blocks.push(GROUND_BLOCK[ground] + ((ground === 1 || ground === 2) && odd ? 1 : 0));
    }
  }
  return blocks;
}

/** Tile numbers and palettes of the whole screen; line: tile numbers of the message line. */
export function screenOf(picture, blocks, line = []) {
  const names = [...picture.names];
  const palettes = new Array((COLS / 2) * (ROWS / 2)).fill(0);
  line.forEach((number, i) => (names[2 * COLS + 2 + i] = number));
  blocks.forEach((block, i) => {
    const [row, col] = [Math.floor(i / WIDE), i % WIDE];
    const at = (FIELD.top + row * 2) * COLS + FIELD.left + col * 2;
    [0, 1, COLS, COLS + 1].forEach((d, k) => (names[at + d] = picture.blockTile[block * 4 + k]));
    palettes[(FIELD.top / 2 + row) * (COLS / 2) + FIELD.left / 2 + col] = picture.blockPal[block];
  });
  return { names, palettes };
}

function tileAt(picture, number, y, phase) {
  if (number < HALF) return picture.solid.tiles.get(number)?.[0];
  if (y < SPLIT_FIELD) return picture.hud.get(number);
  const bank = y < SPLIT_SEAM ? picture.upper : picture.lower;
  return bank.tiles.get(number)?.[phase % bank.frames];
}

/** Console colour numbers of the picture. */
export function pixelsOf(picture, { names, palettes }, colours, phase = 0) {
  const out = new Uint8Array(PIXELS_WIDE * PIXELS_HIGH);
  for (let y = 0; y < PIXELS_HIGH; y++) {
    for (let x = 0; x < PIXELS_WIDE; x++) {
      const tile = tileAt(picture, names[(y >> 3) * COLS + (x >> 3)], y, phase);
      const v = tile ? tile[(y & 7) * TILE + (x & 7)] : 0;
      out[y * PIXELS_WIDE + x] = v ? colours.back[palettes[(y >> 4) * (COLS / 2) + (x >> 4)]][v - 1] : colours.floor;
    }
  }
  return out;
}

export function drawSprites(pixels, sprites) {
  for (const { x, y, tile, colours } of [...sprites].reverse()) {
    for (let i = 0; i < TILE * TILE; i++) {
      const [px, py] = [x + (i % TILE), y + (i >> 3)];
      if (tile[i] && px >= 0 && px < PIXELS_WIDE && py > 0 && py < PIXELS_HIGH) pixels[py * PIXELS_WIDE + px] = colours[tile[i] - 1];
    }
  }
}

// A cell counts when at least two of its tiles are in no other place on the screen and the rest are empty.
export function uniqueCells({ names }, blocks) {
  const seen = new Map();
  const sheet = (row) => (row >= SEAM_ROW ? "low" : row > SEPARATOR_ROW ? "up" : "line");
  const name = (number, row) => (number < HALF ? `${number}` : `${sheet(row)}${number}`);
  names.forEach((number, i) => {
    const n = name(number, Math.floor(i / COLS));
    seen.set(n, (seen.get(n) ?? 0) + 1);
  });
  return blocks.filter((_, i) => {
    const [row, col] = [FIELD.top + Math.floor(i / WIDE) * 2, FIELD.left + (i % WIDE) * 2];
    const four = [[row, col], [row, col + 1], [row + 1, col], [row + 1, col + 1]].map(([y, x]) => ({ number: names[y * COLS + x], y }));
    const once = four.filter(({ number, y }) => seen.get(name(number, y)) === 1);
    return once.length >= 2 && four.every(({ number, y }) => number === 0 || seen.get(name(number, y)) === 1);
  }).length;
}

/** The level checker's count: floor blocks that the picture uses once and that nothing covers. */
export function paintedCells({ under }, blocks) {
  const uses = new Map();
  for (const block of under) uses.set(block, (uses.get(block) ?? 0) + 1);
  return blocks.filter((block, i) => block === under[i] && uses.get(block) === 1).length;
}

function flatSquare(pixels) {
  const [x0, y0] = [FIELD.left * TILE, FIELD.top * TILE];
  const run = new Uint16Array(pixels.length);
  let most = 0;
  for (let y = y0; y < y0 + HIGH * CELL; y++) {
    for (let x = x0; x < x0 + WIDE * CELL; x++) {
      const i = y * PIXELS_WIDE + x;
      const joined = x > x0 && y > y0 && [1, PIXELS_WIDE, PIXELS_WIDE + 1].every((d) => pixels[i - d] === pixels[i]);
      run[i] = joined ? 1 + Math.min(run[i - 1], run[i - PIXELS_WIDE], run[i - PIXELS_WIDE - 1]) : 1;
      most = Math.max(most, run[i]);
    }
  }
  return most;
}

function screenProblems(picture, { names, palettes }) {
  const out = [];
  const line = names.slice(SEPARATOR_ROW * COLS, (SEPARATOR_ROW + 1) * COLS);
  if (new Set(line).size > 1 || line[0] >= HALF) out.push("row 3 is not one slot 0 tile");
  if (palettes.slice(COLS / 2, COLS).some(Boolean)) out.push("the message line or row 3 has another palette than 0");
  names.forEach((number, i) => {
    const row = Math.floor(i / COLS);
    const y = row * TILE + TILE - 1;
    if (row !== SEAM_ROW && !tileAt(picture, number, y, 0)) out.push(`row ${row} column ${i % COLS}: no tile ${number}`);
    if (row !== SEAM_ROW || number < HALF) return;
    for (let phase = 0; phase < 4; phase++) {
      const [a, b] = [picture.upper, picture.lower].map((bank) => bank.tiles.get(number)?.[phase % bank.frames].join(""));
      if (!a || a !== b) out.push(`seam, column ${i % COLS}: tile ${number} differs between the halves`);
    }
  });
  return out;
}

/** The colour rules of SPEC.md 5.4 for one set of sixteen background colours and the sprites on it. */
export function colourProblems({ floor, back }, sprites) {
  const out = [];
  if ([floor, ...back.flat()].some((c) => c < 0 || c > 0x3f || c === 0x0d)) out.push("a colour the console does not have");
  const taken = new Set([floor, ...back.slice(1).flat()]);
  for (const p of [1, 2]) {
    for (const c of sprites[p].slice(0, 2)) if (taken.has(c)) out.push(`enemy palette ${p} uses colour ${c.toString(16)} of the dish`);
  }
  return out;
}

export function spriteProblems(sprites) {
  const lines = new Array(PIXELS_HIGH).fill(0);
  for (const { y } of sprites) for (let i = 0; i < TILE; i++) if (y + i >= 0 && y + i < lines.length) lines[y + i]++;
  const most = Math.max(...lines);
  const problems = [];
  if (most > LINE_SPRITES) problems.push(`${most} sprites on line ${lines.indexOf(most)}`);
  if (sprites.length > ALL_SPRITES) problems.push(`${sprites.length} sprites`);
  return { most, problems };
}

/** Everything about a picture under one stage: { problems, unique, flat }. */
export function checkStage(picture, blocks, colours, sprites) {
  const screen = screenOf(picture, blocks);
  const pot = 1;
  const unique = Math.min(uniqueCells(screen, blocks), paintedCells(picture, blocks) - pot);
  const flat = flatSquare(pixelsOf(picture, screen, colours));
  const problems = [...screenProblems(picture, screen), ...colourProblems(colours, sprites)];
  if (unique < CELLS_NEEDED) problems.push(`only ${unique} unique cells, at least ${CELLS_NEEDED} are needed`);
  if (flat > FLAT) problems.push(`a flat square of ${flat} pixels, at most ${FLAT}`);
  return { problems, unique, flat };
}

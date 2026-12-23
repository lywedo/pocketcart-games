// Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
// Turns a story card into one packed screen and its strips' tile banks, checks it and draws its preview.

import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { Canvas, key } from "./lib.mjs";
import { BANK_BASE, BANK_TILES, FrameBank, Pic, ROWS, attributes } from "./bg-lib.mjs";
import { BLANK } from "./bg-common.mjs";

export const CARD_ORDER = [
  "intro-1", "intro-2", "intro-3", "stage-1", "stage-2", "stage-3", "stage-4",
  "beat-chili", "beat-mochi", "beat-noodle", "end-1", "end-2",
];
export const CARD = {
  bytes: 88, strips: 4, steps: 8, cycleBytes: 27, boxCols: 28, boxRows: 9, maxBoxRow: 19, sprites: 64,
};
const WIDTH = 32;

// Stands in for a card that is not drawn yet, so the table is always whole.
const empty = (name) => ({
  name, missing: true, strips: [{ line: 0 }], text: { col: 2, row: 19 },
  pals: Array.from({ length: 4 }, () => [0x0f, 0x00, 0x10, 0x30]), big: [{ col: 12, row: 8, text: "KNUCKLE" }],
  paint() {},
});

export function orderCards(cards) {
  const odd = cards.find((c) => !CARD_ORDER.includes(c.name));
  if (odd) throw new Error(`no card is called ${odd.name}: ${CARD_ORDER.join(", ")}`);
  const double = cards.find((c, i) => cards.findIndex((o) => o.name === c.name) !== i);
  if (double) throw new Error(`two cards are called ${double.name}`);
  return CARD_ORDER.map((name) => cards.find((c) => c.name === name) ?? empty(name));
}

const lastLine = (seq) => {
  const lines = new Set(seq.map((t) => t.slice(56).join("")));
  return lines.size === 1 ? [...lines][0] : null;
};

// Numbers a strip's tiles so that the line above it looks the same with its bank as with the bank before.
function settle(bank, needs) {
  const slots = new Array(BANK_TILES).fill(null);
  const from = new Map();
  const left = new Set(bank.tiles.keys());
  const copies = [];
  for (const [at, { seq, line }] of needs) {
    const fits = [...left].find((i) => lastLine(bank.tiles[i]) === line);
    if (fits === undefined) copies.push([at, seq]);
    else {
      slots[at] = bank.tiles[fits];
      from.set(fits, at);
      left.delete(fits);
    }
  }
  for (const [at, seq] of copies) slots[at] = Array.from({ length: bank.frames }, () => seq[0]);
  const free = slots.flatMap((s, i) => (s ? [] : [i]));
  for (const i of left) {
    const at = free.shift() ?? slots.length;
    slots[at] = bank.tiles[i];
    from.set(i, at);
  }
  return { slots, from, used: bank.used + copies.length, copies: copies.length };
}

export function buildCard(card, common) {
  const problems = [];
  const fail = (text) => problems.push(`card ${card.name}: ${text}`);
  const strips = card.strips.map((s) => ({ frames: 1, rate: 1, near: 0, ...s }));
  const pics = Array.from({ length: Math.max(...strips.map((s) => s.frames)) }, (_, f) => {
    const pic = new Pic(WIDTH * 8, ROWS * 8);
    card.paint(pic, f);
    return pic;
  });
  const nt = new Array(WIDTH * ROWS).fill(BLANK);
  const fixed = new Set();
  const write = (col, row, ids) => ids.forEach((id, i) => {
    nt[row * WIDTH + col + i] = id;
    fixed.add(row * WIDTH + col + i);
  });
  for (const { col, row, text } of card.texts ?? []) write(col, row, [...text].map((ch) => ch.charCodeAt(0)));
  for (const { col, row, text } of card.big ?? []) {
    write(col, row, [...text].map((ch) => common.bigTop[ch.charCodeAt(0) - 32]));
    write(col, row + 1, [...text].map((ch) => common.bigBot[ch.charCodeAt(0) - 32]));
    const lost = [...text].find((ch) => ch !== " " && !common.bigTop[ch.charCodeAt(0) - 32]);
    if (lost) fail(`the big letters have no ${lost}`);
  }

  let needs = new Map();
  strips.forEach((s, n) => {
    const end = (strips[n + 1]?.line ?? ROWS * 8) >> 3;
    const bank = new FrameBank(`card ${card.name} strip ${n + 1}`, s.frames, s.near);
    for (let at = (s.line >> 3) * WIDTH; at < end * WIDTH; at++) {
      if (fixed.has(at)) continue;
      const seq = pics.slice(0, s.frames).map((p) => p.tile(at % WIDTH, Math.floor(at / WIDTH)));
      const still = seq.every((t) => key(t) === key(seq[0]));
      if (still && seq[0].every((v) => v === 0)) continue;
      nt[at] = (still ? common.bank.map.get(key(seq[0])) : undefined) ?? bank.add(seq);
    }
    const { slots, from, used, copies } = settle(bank, needs);
    Object.assign(s, { slots, used, copies, end });
    for (let at = (s.line >> 3) * WIDTH; at < end * WIDTH; at++) {
      if (nt[at] >= BANK_BASE) nt[at] = BANK_BASE + from.get(nt[at] - BANK_BASE);
    }
    needs = new Map();
    if (n === strips.length - 1) return;
    for (let at = (end - 1) * WIDTH; at < end * WIDTH; at++) {
      if (nt[at] < BANK_BASE) continue;
      const seq = slots[nt[at] - BANK_BASE];
      const line = lastLine(seq);
      const where = `line ${end * 8 - 1} is animated at column ${at % WIDTH}`;
      if (line === null) fail(`${where}: keep the line above a strip still`);
      else needs.set(nt[at] - BANK_BASE, { seq, line });
    }
  });

  const pal = pics[0].pal;
  const sprites = card.sprites ?? { banks: [], list: [] };
  const built = { card, strips, pics, nt, pal, sprites, bytes: [...nt, ...attributes(pal, 0)], problems };
  checkCard(built, fail);
  return built;
}

function checkCard({ card, strips, pics, nt, pal, sprites }, fail) {
  if (strips.length > CARD.strips) fail(`${strips.length} strips, at most ${CARD.strips}`);
  if (strips[0].line !== 0) fail("the first strip must start at line 0");
  strips.forEach((s, i) => {
    if (s.line % 8 || s.end * 8 - s.line < 16) fail(`strip ${i + 1} must start on a row and be 16 lines or taller`);
    if (s.used > BANK_TILES) fail(`strip ${i + 1}: ${s.used} of ${BANK_TILES} tiles`);
    const steady = s.frames >= 1 && s.frames <= 8 && s.rate >= 1 && s.rate <= 255;
    if (!steady) fail(`strip ${i + 1}: 1 to 8 frames, a rate of 1 to 255`);
  });
  const { col, row } = card.text;
  if (col < 0 || col + CARD.boxCols > WIDTH || row < 0 || row > CARD.maxBoxRow) {
    fail(`the text box must fit: column 0 to ${WIDTH - CARD.boxCols}, row 0 to ${CARD.maxBoxRow}`);
    return;
  }
  const inks = new Set();
  for (let r = row; r < row + CARD.boxRows; r++) {
    for (let c = col; c < col + CARD.boxCols; c++) {
      inks.add(pal[r >> 1][c >> 1]);
      if (nt[r * WIDTH + c] === BLANK && pics.every((p) => p.tile(c, r).every((v) => v === 0))) continue;
      fail(`the text box is not clear at column ${c}, row ${r}`);
      return;
    }
  }
  if (card.pals.length !== 4 || card.pals.some((p) => p.length !== 4 || p[0] !== card.pals[0][0])) {
    fail("needs four palettes of four colours with the same first colour");
    return;
  }
  for (const v of [...card.pals, ...(card.sprPals ?? [])].flat()) {
    if (v > 0x3f || (v & 15) > 13 && v !== 0x0f || v === 0x0d) fail(`${v.toString(16)} is not a safe colour`);
  }
  for (const p of inks) {
    if (card.pals[p][3] !== 0x30) fail(`palette ${p} is under the text: its third colour must be 30`);
  }
  const { cycle } = card;
  if (cycle) {
    const steps = cycle.colours.length;
    if (steps < 1 || steps > CARD.steps) fail(`the cycle needs 1 to ${CARD.steps} steps`);
    if (cycle.rate < 1 || cycle.colours.some((s) => s.length !== 3)) {
      fail("the cycle needs a rate and three colours a step");
    }
    if (inks.has(cycle.pal) && cycle.colours.some((s) => s[2] !== 0x30)) fail("the cycle changes the text's white");
  }
  if (sprites.list.length > CARD.sprites) fail(`${sprites.list.length} sprites, at most ${CARD.sprites}`);
}

const SAMPLE = ["THE LANTERN IS GONE. THE", "HOOK SWINGS IN THE WIND.", "WHO TOOK IT, AND WHICH", "WAY DID THEY RUN?"];

function draw(built, common, clock, text) {
  const { card, strips, pal } = built;
  const nt = [...built.nt];
  const put = (row, str) => [...str].forEach((ch, i) => (nt[row * WIDTH + card.text.col + i] = ch.charCodeAt(0)));
  if (text) {
    SAMPLE.forEach((line, i) => put(card.text.row + i * 2, line));
    put(card.text.row + 8, "A:NEXT  START:SKIP");
  }
  const now = card.pals.map((p) => [...p]);
  const { cycle } = card;
  if (cycle) now[cycle.pal].splice(1, 3, ...cycle.colours[Math.floor(clock / cycle.rate) % cycle.colours.length]);
  const c = new Canvas(256, 240, card.pals[0][0]);
  for (let y = 0; y < 240; y++) {
    const s = strips.findLast((one) => one.line <= y);
    const f = Math.floor(clock / s.rate) % s.frames;
    for (let x = 0; x < 256; x++) {
      const id = nt[(y >> 3) * WIDTH + (x >> 3)];
      const t = id >= BANK_BASE ? s.slots[id - BANK_BASE]?.[f] : common.bank.slots[id];
      const v = t ? t[(y & 7) * 8 + (x & 7)] : 0;
      if (v) c.px[y * 256 + x] = now[pal[y >> 4][x >> 4]][v];
    }
  }
  return c;
}

export function writeCards(out, builtCards, common, sheetOf) {
  mkdirSync(out, { recursive: true });
  const drawn = builtCards.filter((b) => !b.card.missing);
  for (const b of drawn) {
    draw(b, common, 0, true).scaled(3).write(join(out, `card-${b.card.name}.png`));
    const { cycle } = b.card;
    const turn = Math.max(...b.strips.map((s) => s.frames * s.rate), cycle ? cycle.rate * cycle.colours.length : 1);
    const times = Array.from({ length: 6 }, (_, i) => draw(b, common, Math.floor((i * turn) / 6), false));
    sheetOf(times, 3).scaled(2).write(join(out, `card-${b.card.name}-times.png`));
  }
  if (drawn.length > 1) sheetOf(drawn.map((b) => draw(b, common, 0, true)), 4).write(join(out, "cards-all.png"));
}

// Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
// Paints the title: a still logo, the night market scrolling past in layers, and a still panel with Bao.

import { Pic, WIDE } from "./bg-lib.mjs";
import { logoBoard, logoLetter } from "./bg-logo.mjs";
import { portrait } from "./bg-portrait.mjs";
import { scene as roofs } from "./scene-roofs.mjs";

export const TITLE_FRAMES = 8;
export const TITLE_PALS = [...roofs.pals.slice(0, 3), [0x0f, 0x16, 0x27, 0x37]];
export const TITLE_CYCLES = roofs.cycles;
export const PROMPT = { col: 15, row: 22, linkCol: 2, linkRow: 28, link: "RUMBLE WITH POCKETCART LINK" };
const CONTROLS = [[24, "B PUNCH  A KICK"], [25, "A+B JUMP, B: WHIRL"], [26, "CHAIN HITS = SKILLS"]];

const stageBand = (bank) => {
  const { frames, rate } = roofs.bands.find((b) => b.bank === bank);
  return { bank, frames, rate };
};
const still = { bank: null, frames: 1, rate: 1 };
export const TITLE_BANDS = [
  { line: 0, move: 0, bank: "logo", frames: 8, rate: 7, name: "logo" },
  { line: 56, move: 3, ...stageBand("sky"), name: "sky and skyline" },
  { line: 88, move: 9, ...stageBand("market"), name: "neon signs and lanterns" },
  { line: 112, move: 16, ...still, name: "crowd and railing" },
  { line: 136, move: 24, bank: "title", frames: 8, rate: 10, name: "deck, far" },
  { line: 152, move: 40, ...still, name: "deck, near" },
  { line: 168, move: 0, ...still, name: "panel" },
];
const DOWN = 2;
const PANEL_TOP = 21;
const SEPS = {
  ...Object.fromEntries(Object.entries(roofs.separators).map(([r, v]) => [Number(r) + DOWN, v])),
  [PANEL_TOP]: "00211000",
};
export const titleCommon = (row) => row in SEPS;

// The signs mirrored in a wet floor: broken dashes that ripple, longer and further apart nearer the viewer.
function reflections(pic, y0, high, period, long, f) {
  pic.rect(0, y0, WIDE, high, 1);
  const sway = [0, 1, 2, 1][f & 3];
  for (let x = 0; x < WIDE; x += period) {
    for (let j = 1; j < high - 1; j += 2) {
      const n = (j >> 1) * 5;
      const from = x + ((n * 7 + sway * ((j >> 1) & 1 ? 1 : -1)) % (period >> 2)) + (period >> 3);
      const size = long - ((n * 3) % (long >> 1));
      for (let i = 0; i < size; i++) pic.set((from + i) % WIDE, y0 + j, 2);
      for (let i = 0; i < long * 1.5 - size; i++) pic.set((from + (period >> 1) + i) % WIDE, y0 + j, 3);
    }
  }
}

// The first 256 px of the rooftop's backdrop, twice, so that every layer wraps round. The title's fourth palette is
// the panel's, so the street glow and the parapet take the warm and the neon one.
function backdrop(f) {
  const pic = new Pic();
  roofs.paint(pic, f);
  pic.each(256, 48, 256, 72, (x, y) => pic.get(x - 256, y));
  for (let r = 3; r < 8; r++) {
    for (let c = 0; c < 32; c++) pic.pal[r][c] = [0, 1, 2, r === 4 ? 1 : 2][pic.pal[r][c & 15]];
  }
  for (const [row, lines] of Object.entries(roofs.separators)) {
    [...lines].forEach((v, y) => pic.rect(0, row * 8 + y, WIDE, 1, Number(v)));
  }
  return pic;
}

export function paintTitle(f) {
  const pic = new Pic();
  const drop = backdrop(f);
  for (let y = 40; y < 128; y++) for (let x = 0; x < WIDE; x++) pic.set(x, y + DOWN * 8, drop.get(x, y));
  for (let r = 3; r < 8; r++) pic.pal[r + 1].set(drop.pal[r]);

  pic.palette(0, 0, 63, 7, 3);
  ["KNUCKLE", "LANTERN"].forEach((word, line) => {
    [...word].forEach((ch, i) => logoLetter(pic, 16 + i * 24, 8 + line * 24, ch, f, TITLE_FRAMES));
  });
  logoBoard(pic, 192, 8);

  pic.palette(0, 18, 63, 21, 2);
  reflections(pic, 144, 8, 32, 8, f);
  reflections(pic, 152, 16, 64, 20, f);
  for (const y of [151, 152, 167]) pic.rect(0, y, WIDE, 1, 0);
  [...SEPS[PANEL_TOP]].forEach((v, y) => pic.rect(0, PANEL_TOP * 8 + y, WIDE, 1, Number(v)));

  pic.palette(0, 22, 9, 27, 3);
  const face = portrait(f === 6);
  pic.each(8, 176, 72, 48, (_, __, i, j) => face.get(i, j));
  return pic;
}

export function titleText() {
  return CONTROLS.map(([row, text]) => ({ row, col: 10 + ((22 - text.length) >> 1), text }));
}

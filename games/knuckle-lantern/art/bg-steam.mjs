// Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
// Billows of steam for the whole backdrop, laid out for the market and crowd rows, which show every tile number.
// The stage repeats its tile numbers mostly four columns apart, so a pattern four tiles wide joins up in them.

import { BANK_BASE, BANK_TILES, COLS, FrameBank } from "./bg-lib.mjs";

export const STEAM_FRAMES = 2;
export const STEAM_PALS = [
  [0x0f, 0x13, 0x32, 0x30],
  [0x0f, 0x13, 0x32, 0x30],
  [0x0f, 0x13, 0x32, 0x30],
  [0x0f, 0x0c, 0x03, 0x32],
];

const WIDE = 32;
const TOP = 80;
const RAIL = 112;

// Clouds from the back to the front; each is a few round billows, given by middle and radius, that run together.
const CLOUDS = [
  [[21, 87, 5], [27, 85, 6], [33, 89, 5]],
  [[5, 92, 6], [12, 89, 7], [18, 94, 5]],
  [[22, 101, 6], [29, 98, 8], [37, 103, 5]],
  [[3, 110, 6], [11, 106, 8], [19, 110, 6]],
  [[23, 117, 7], [31, 115, 7], [39, 119, 6]],
];
const RAIL_CLOUDS = [[[5, 118, 5], [11, 120, 5]]];

// Inside a cloud: lit from the upper left. Just outside it: its shadow on what lies behind.
function cloud(x, y, puffs) {
  let best = null;
  for (const [cx, cy, r] of puffs) {
    const [dx, dy] = [x + 0.5 - cx, y + 0.5 - cy];
    const far = Math.hypot(dx, dy) - r;
    if (!best || far < best.far) best = { far, low: (dy + dx * 0.7) / r };
  }
  const check = (x + y) & 1;
  if (best.far > 3) return null;
  if (best.far > 1) return check ? 2 : null;
  if (best.far > 0) return best.low < 0.5 ? 1 : 2;
  if (best.low > 0.55) return 2;
  if (best.low > 0.15) return check ? 2 : 3;
  return 3;
}

function picture(f) {
  const rows = Array.from({ length: 40 }, () => new Uint8Array(WIDE).fill(2));
  const draw = (list, from, to, width) => {
    for (const puffs of list) {
      for (let lap = -width * 2; lap <= WIDE; lap += width) {
        const moved = puffs.map(([cx, cy, r], i) => [cx + lap + f * 2, cy - f * 4, r + (i & 1 ? f : 0)]);
        for (let y = from; y < to; y++) {
          for (let x = 0; x < WIDE; x++) {
            const v = cloud(x, y, moved);
            if (v !== null) rows[y - TOP][x] = v;
          }
        }
      }
    }
  };
  draw(CLOUDS, TOP, RAIL, WIDE);
  draw(RAIL_CLOUDS, RAIL, RAIL + 8, 16);
  return rows;
}

/** `spare`: cells with numbers that the stage itself may not show. */
export function steamBank(stage, spare = []) {
  const pics = Array.from({ length: STEAM_FRAMES }, (_, f) => picture(f));
  const plain = Array.from({ length: STEAM_FRAMES }, () => new Uint8Array(64).fill(3));
  const bank = new FrameBank("steam", STEAM_FRAMES);
  bank.tiles = Array.from({ length: BANK_TILES }, () => plain);
  const [, , second] = stage.bands;
  const lower = second.strip ? stage.bands[1] : second;
  const first = (lower.line >> 3) + (lower.bank && !lower.joint ? 1 : 0);
  // The sky's rows go first, so that where bands share a number the lower rows, which show more of it, win.
  const shown = new Set();
  const fill = (id, row, col) => {
    const part = row === 14 ? 4 : (row - first + 40) % 4;
    bank.tiles[id] = pics.map((p) => (
      Uint8Array.from({ length: 64 }, (_, i) => p[part * 8 + (i >> 3)][(col & 3) * 8 + (i & 7)])));
  };
  for (let row = stage.bands[1].joint ? 5 : 6; row < 15; row++) {
    for (let col = COLS - 1; col >= 0; col--) {
      const id = stage.nt[row * COLS + col] - BANK_BASE;
      if (id < 0 || id >= BANK_TILES) continue;
      shown.add(id);
      fill(id, row, col);
    }
  }
  for (const { id, row, col } of spare) if (!shown.has(id)) fill(id, row, col);
  bank.wanted = BANK_TILES;
  return bank;
}

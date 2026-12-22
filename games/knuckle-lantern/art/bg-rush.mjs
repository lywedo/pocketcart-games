// Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
// Speed lines for the whole backdrop. All tiles share one lattice of diagonals, so any tile joins any other.

import { BANK_TILES, FrameBank } from "./bg-lib.mjs";

export const RUSH_FRAMES = 2;

// Colours across one diagonal bar, by how hot the tile is.
const BARS = ["13321000", "02310000", "13332100", "01210000", "02331000", "00100000", "13321000", "01310000"];
const HEAT = [0, 0, 1, 2, 2, 3, 4, 4, 0, 6, 5, 7, 2, 0, 1, 3];

function rushTile(n, f) {
  const bar = BARS[HEAT[(n + f * 5) & 15]];
  return Uint8Array.from({ length: 64 }, (_, i) => Number(bar[((i & 7) + (i >> 3) + f * 3) & 7]));
}

export function rushBank() {
  const bank = new FrameBank("rush", RUSH_FRAMES);
  for (let n = 0; n < BANK_TILES; n++) bank.tiles.push(Array.from({ length: RUSH_FRAMES }, (_, f) => rushTile(n, f)));
  bank.wanted = BANK_TILES;
  return bank;
}

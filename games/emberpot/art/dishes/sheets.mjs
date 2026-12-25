// Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
// Tile sheets: 128 pixels wide, 16 tiles in a row, 64 tiles for each kilobyte.

import { join } from "node:path";
import { writeIndexed } from "../../tools/pngio.mjs";
import { TILE } from "./brush.mjs";

const WIDTH = 128;
const LINES_PER_KB = 32;
export const TILES_PER_KB = 64;
const GREYS = [[0, 0, 0], [85, 85, 85], [170, 170, 170], [255, 255, 255]];

/** tiles: Map from place in the sheet to 64 pixels. Places without a tile stay empty. */
export function writeSheet(folder, name, kilobytes, tiles) {
  const rows = Array.from({ length: kilobytes * LINES_PER_KB }, () => new Uint8Array(WIDTH));
  for (const [place, tile] of tiles) {
    if (place < 0 || place >= kilobytes * TILES_PER_KB) throw new Error(`${name}: no place ${place}`);
    const [left, top] = [(place % (WIDTH / TILE)) * TILE, Math.floor(place / (WIDTH / TILE)) * TILE];
    tile.forEach((v, i) => (rows[top + (i >> 3)][left + (i & 7)] = v));
  }
  writeIndexed(join(folder, `${name}.png`), rows, GREYS);
}

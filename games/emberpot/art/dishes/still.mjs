// Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
// Who stands where in the stills: the last wave of 1-5, and for every stage its pot and one of each enemy of the stage.

import { FOE_NAMES, sprite } from "../spr/index.mjs";
import { colOf, rowOf } from "../make-levels.mjs";

// Kinds in the order of make-levels: A B C O M S F K. FOE_NAMES has the same order.
const WIDE = 14;
const [WET, BAKED, BAKED_2, CRACKED, SHARDS, WARM, STAND] = [2, 3, 4, 5, 19, 17, 22];
const NOW = {
  [2 * WIDE + 10]: WARM, [8 * WIDE + 4]: BAKED, [8 * WIDE + 5]: CRACKED, [8 * WIDE + 6]: BAKED_2, [8 * WIDE + 7]: WET,
  [8 * WIDE + 8]: WET, [9 * WIDE + 7]: STAND, [9 * WIDE + 10]: BAKED, [10 * WIDE + 3]: CRACKED, [10 * WIDE + 9]: SHARDS,
};
export const STILL_MAP = (cell) => NOW[cell] ?? null;

// Earlier entries stand in front. The jar is two halves, one above the other.
const CAST = [
  ["one", "EMBER", 119, 128, true],
  ["effect", "SPARK", 47, 126],
  ["one", "JAR_TOP", 36, 106],
  ["one", "JAR_FOOT", 36, 114],
  ["pot", "SIDE", 128, 124, true],
  ["beetle", "SIDE", 32, 122, true],
  ["beetle", "SIDE", 191, 192, true],
  ["cricket", "SIDE", 208, 160, true],
  ["one", "SEED", 180, 164],
  ["moth", "SIDE", 136, 52],
  ["ant", "SIDE", 72, 54],
  ["ant", "SIDE", 90, 55],
  ["ant", "SIDE", 108, 54],
];

function place(name, frame, left, top, flipped, colours) {
  const { px, palette } = sprite(name, frame, flipped);
  const out = [];
  for (let y = 0; y < px.length; y += 8) {
    for (let x = 0; x < px[0].length; x += 8) {
      const tile = Array.from({ length: 64 }, (_, i) => px[y + (i >> 3)]?.[x + (i & 7)] ?? 0);
      if (tile.some(Boolean)) out.push({ x: left + x, y: top + y, tile, colours: colours[palette] });
    }
  }
  return out;
}

export const stillSprites = (colours) => CAST.flatMap(([name, frame, x, y, left = false]) => place(name, frame, x, y, left, colours));

const FACES = [["SIDE", false], ["DOWN", false], ["SIDE", true], ["UP", false]];

export function stageSprites(stage, colours) {
  const spot = (cell) => [16 + colOf(cell) * 16, 32 + rowOf(cell) * 16];
  const [frame, left] = FACES[stage.face];
  const out = place("pot", frame, ...spot(stage.pot), left, colours);
  const gates = stage.gates.filter((cell) => cell !== undefined);
  [...new Set(stage.waves.map(({ kind }) => kind))].forEach((kind, i) => {
    const [x, y] = spot(gates[i % gates.length]);
    const inward = x > 120 ? -20 : 20;
    const step = i < gates.length ? 1 : 2.4;
    out.push(...place(FOE_NAMES[kind], "SIDE", x + inward * step, y + (y < 48 ? 20 : y > 200 ? -20 : 0), inward < 0, colours));
  });
  return out;
}

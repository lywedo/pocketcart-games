// Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
// The posts that pass between the player and the street on the walk from one fight to the next, one kind a stage.
// The camera goes past them, so a head shows its right side, then its front, then its left, and the post leans.

import { grid } from "./lib.mjs";
import { SlideBank } from "./spr-lib.mjs";
import { drawSolid } from "../tools/stack-draw.mjs";
import { solid } from "../tools/stack-shapes.mjs";

const inks = (table) => new Map(Object.entries(table).map(([ink, tones]) => (
  [ink.charCodeAt(0), { tones: Array.isArray(tones) ? tones : [tones, tones, tones], round: false }])));
const LOOK = { tilt: 0.25, rise: 1, light: "front", outline: 1, seams: true, shadows: false, hang: false };

// Colour 1 is the dark edge, 2 the stage's own, 3 its light.
const PAPER = { k: 1, r: [1, 2, 3], w: 2, p: 3 };

const street = solid(24, 24, 26)
  .box(0, 2, 8, 8, "w")
  .box(2, 2, 16, 16, "r")
  .box(4, 13, 14, 14, "p")
  .box(9, 1, 14, 14, "k");
for (const [x, y] of [[-6.5, -6.5], [6.5, -6.5], [-6.5, 6.5], [6.5, 6.5]]) street.box(4, 13, 1, 1, "k", { x, y });
for (const [x, y] of [[0, -6.5], [0, 6.5]]) street.box(4, 13, 2, 1, "k", { x, y });
for (const [x, y] of [[-6.5, 0], [6.5, 0]]) street.box(4, 13, 1, 2, "k", { x, y });
street.taper(17, 7, [22, 22], [6, 6], "r").box(24, 2, 4, 4, "w");

const SKEWER_SIGN = `
  kkkkkkkkkkkkkkkk
  kwwwwwwppwwwwwwk
  kwwppppppppppwwk
  kwwppwwppwwppwwk
  kwwppwwppwwppwwk
  kwwppppppppppwwk
  kwwwwwwppwwwwwwk
  kwppppppppppppwk
  kwppwwwppwwwppwk
  kwppwwwppwwwppwk
  kwppppppppppppwk
  kwwwwwwppwwwwwwk
  kwwwwwwppwwwwwwk
  kwwwwwwppwwwwwwk
  kkkkkkkkkkkkkkkk
`;
const roofs = solid(24, 24, 22)
  .box(0, 3, 4, 4, "w")
  .box(3, 15, 16, 6, "w")
  .front(3, SKEWER_SIGN, 1, { y: 3 })
  .box(18, 2, 20, 10, "r");

const bridge = solid(24, 24, 24)
  .taper(0, 3, [8, 8], [16, 16], "r")
  .box(3, 9, 14, 14, "w")
  .box(4, 7, 14, 8, "p")
  .box(4, 7, 8, 14, "p")
  .box(4, 7, 14, 1, "k")
  .box(4, 7, 1, 14, "k")
  .box(12, 2, 20, 20, "w")
  .taper(14, 5, [18, 18], [7, 7], "r")
  .lathe(19, [5, 6, 5, 3], "p");

const gate = solid(32, 24, 28)
  .box(0, 3, 6, 6, "w")
  .lathe(3, [8, 13, 16, 18, 20, 21, 22, 22], "w")
  .box(9, 2, 31, 6, "p")
  .box(9, 2, 27, 2, "k")
  .lathe(9, [24, 24], "p")
  .lathe(10, [20], "k");
for (const [x, y, high] of [[0, 0, 16], [-6, 2, 9], [6, -2, 11], [1, 6, 8]]) {
  gate.taper(10, high, [7, 7], [1, 1], "p", { x, y, round: true });
}

export const POSTS = [
  { name: "street", head: street, colours: [0x0f, 0x16, 0x28] },
  { name: "roofs", head: roofs, colours: [0x0f, 0x1c, 0x3c] },
  { name: "bridge", head: bridge, colours: [0x0f, 0x00, 0x38] },
  { name: "gate", head: gate, colours: [0x0f, 0x00, 0x31] },
];
// An angle is in 64ths of a turn. The front is view 0; the other views show more and more of the right side.
const ANGLES = [0, 3, 6, 8];

export function postHead(index) {
  const look = { ...LOOK, inks: inks(PAPER) };
  return ANGLES.map((turn) => drawSolid(POSTS[index].head, look, { turn }));
}

// Eight lines of the post: upright, then with its upper half a pixel further right.
const POST_TILES = [
  grid(`
    1223221.
    1223221.
    1223221.
    1223221.
    1223221.
    1223221.
    1223221.
    1223221.
  `),
  grid(`
    .1223221
    .1223221
    .1223221
    .1223221
    1223221.
    1223221.
    1223221.
    1223221.
  `),
];

/** One stage's tiles, the two pieces of its post, and the head's sprites in every view, from the post's top. */
export function postSheet(index) {
  const bank = new SlideBank();
  const pole = POST_TILES.map((rows) => bank.add(Uint8Array.from(rows.flatMap((row) => [...row].map((ch) => Number(ch) || 0)))));
  const pictures = postHead(index);
  const foot = 2 * Math.ceil(Math.max(...pictures.map((p) => p.top + p.high)) / 2);
  const views = pictures.map((p) => {
    const at = (x, y) => p.rows[y - p.top]?.[x - p.left] ?? 0;
    const parts = [];
    for (let y = foot - 8; y + 8 > p.top; y -= 8) {
      const used = Array.from({ length: p.wide }, (_, i) => p.left + i)
        .filter((x) => Array.from({ length: 8 }, (_, j) => at(x, y + j)).some(Boolean));
      if (!used.length) continue;
      const [from, to] = [used[0], used.at(-1) + 1];
      const count = Math.ceil((to - from) / 8);
      const start = Math.floor((from + to) / 2) - count * 4;
      for (let i = 0; i < count; i++) {
        const x = start + i * 8;
        const t = bank.add(Uint8Array.from({ length: 64 }, (_, k) => at(x + (k & 7), y + (k >> 3))));
        parts.push({ dx: x + t.sx, dy: y, tile: t.tile, attr: t.flip });
      }
    }
    return parts;
  });
  return { tiles: bank.tiles, pole, views };
}

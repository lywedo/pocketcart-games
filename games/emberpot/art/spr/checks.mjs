// Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
// The machine checks of SPEC.md sections 5.4 and 5.5. Each returns what it measured and what is wrong.

import { DISHES, DISH_NAMES, PAL_BRASS, PAL_RED, spriteColours } from "./colours.mjs";
import { TileBank, mirrored, mostOnLine, parts } from "./lib.mjs";

const MOST_SHARED = 0.65;
const OUTLINE = 3;
const LEAST_OUTLINED = 0.95;

// Tiles of all frames of one kind together, from the table of section 5.5; the pot's are 8 frames of 4.
const TILES = { ant: 6, beetle: 20, cricket: 24, moth: 14, mouse: 20, snail: 24, frog: 20, pincer: 18, pot: 32 };
const SIZES = { ant: [8, 8], pincer: [24, 16] };
const SIZE = [16, 16];
const percent = (v) => `${(v * 100).toFixed(1)}%`;

function box(px) {
  const rows = px.map((row, y) => (row.some(Boolean) ? y : -1)).filter((y) => y >= 0);
  const cols = px[0].map((_, x) => (px.some((row) => row[x]) ? x : -1)).filter((x) => x >= 0);
  return { x: cols[0], y: rows[0], w: cols.at(-1) - cols[0] + 1, h: rows.at(-1) - rows[0] + 1 };
}

const solid = (px) => {
  const b = box(px);
  const cells = new Set();
  px.forEach((row, y) => row.forEach((v, x) => v && cells.add(`${x - b.x},${y - b.y}`)));
  return { ...b, cells };
};

/** The shared part of two filled shapes, as a share of the larger one; an odd half pixel is tried both ways. */
function shared(a, b) {
  let most = 0;
  for (const dx of new Set([Math.floor((a.w - b.w) / 2), Math.ceil((a.w - b.w) / 2)])) {
    for (const dy of new Set([Math.floor((a.h - b.h) / 2), Math.ceil((a.h - b.h) / 2)])) {
      let both = 0;
      for (const cell of b.cells) {
        const [x, y] = cell.split(",").map(Number);
        if (a.cells.has(`${x + dx},${y + dy}`)) both++;
      }
      most = Math.max(most, both);
    }
  }
  return most / Math.max(a.cells.size, b.cells.size);
}

/** Compares every frame of every enemy, also seen from the other side, with every frame of every other enemy. */
export function overlaps(foes) {
  const shapes = foes.map((s) => ({ ...s, right: solid(s.px), left: solid(mirrored(s.px)) }));
  const worst = new Map();
  shapes.forEach((a, i) => shapes.slice(i + 1).forEach((b) => {
    if (a.name === b.name) return;
    const value = Math.max(shared(a.right, b.right), shared(a.right, b.left));
    const pair = `${a.name}/${b.name}`;
    if (value > (worst.get(pair)?.value ?? -1)) worst.set(pair, { pair, value, frames: `${a.frame}/${b.frame}` });
  }));
  const pairs = [...worst.values()].sort((a, b) => b.value - a.value);
  const problems = pairs.filter((p) => p.value > MOST_SHARED)
    .map((p) => `${p.pair} (${p.frames}) share ${percent(p.value)} of their area; at most ${percent(MOST_SHARED)}`);
  return { pairs, problems };
}

/** The share of a drawing's edge pixels that have the outline colour. */
export function outlined(s) {
  const at = (x, y) => s.px[y]?.[x] ?? 0;
  let edge = 0;
  let dark = 0;
  s.px.forEach((row, y) => row.forEach((v, x) => {
    if (!v || (at(x - 1, y) && at(x + 1, y) && at(x, y - 1) && at(x, y + 1))) return;
    edge++;
    if (v === OUTLINE) dark++;
  }));
  return dark / edge;
}

export function measure(sprites) {
  const problems = [];
  const banks = new Map();
  const rows = sprites.map((s) => {
    const what = `${s.name} ${s.frame}`;
    const [w, h] = SIZES[s.name] ?? SIZE;
    if (s.w !== w || s.h !== h) problems.push(`${what} is ${s.w} by ${s.h}, not ${w} by ${h}`);
    const own = new TileBank();
    const list = parts(s.px, s.palette, own);
    const line = mostOnLine(list);
    if (line > w / 8) problems.push(`${what} puts ${line} sprites on a line; at most ${w / 8}`);
    if (!banks.has(s.name)) banks.set(s.name, new TileBank());
    parts(s.px, s.palette, banks.get(s.name));
    const edge = outlined(s);
    if (edge < LEAST_OUTLINED) problems.push(`${what} has a dark edge on ${percent(edge)} of its outline; at least ${percent(LEAST_OUTLINED)}`);
    const count = [1, 2, 3].map((c) => s.px.flat().filter((v) => v === c).length);
    return { what, tiles: own.tiles.length, sprites: list.length, line, edge, count, area: count.reduce((a, b) => a + b) };
  });
  const sums = [...banks].map(([name, bank]) => ({ name, tiles: bank.tiles.length, allowed: TILES[name] }));
  for (const s of sums) if (s.tiles > s.allowed) problems.push(`${s.name} uses ${s.tiles} tiles; at most ${s.allowed}`);
  return { rows, sums, problems };
}

/** Section 5.4: an enemy's light and middle colour appear nowhere in the dish's floor, painting or walls. */
export function colourProblems() {
  return DISH_NAMES.flatMap((dish) => {
    const { floor, painting, clay, porcelain } = DISHES[dish];
    const taken = new Set([floor, ...painting, ...clay, ...porcelain]);
    return [PAL_RED, PAL_BRASS].flatMap((palette) => spriteColours(dish)[palette].slice(0, 2)
      .filter((c) => taken.has(c))
      .map((c) => `dish ${dish}: sprite palette ${palette} has colour ${c.toString(16)}, which the ground uses too`));
  });
}

export { percent };

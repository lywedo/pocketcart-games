// Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
// Room for a stage's live solids: tile numbers that only PocketCart shows, and the cells it turns to them.

import { BANK_BASE, BANK_TILES, COLS, Pic, attributes, screensOf, uniform } from "./bg-lib.mjs";
import { BLANK } from "./bg-common.mjs";
import { STAGE_BOXES } from "./live-places.mjs";

const FLOOR_ROW = 15;
const PAL_ROWS = (FLOOR_ROW >> 1) + 1;
const RESTORE_ROW = 6;
const SCREEN = 32;
const NUMBERS = Array.from({ length: BANK_TILES }, (_, i) => i);

const same = (a, b) => a.every((tile, f) => tile.every((v, i) => v === b[f][i]));

function runs(cells) {
  const out = [];
  for (const { at, id } of cells.sort((a, b) => a.at - b.at)) {
    const last = out.at(-1);
    if (last && last.at + last.ids.length === at) last.ids.push(id);
    else out.push({ at, ids: [id] });
  }
  return out;
}

/** `also`: other places that show the same picture. */
function cellsOf({ col, row, box: [wide], also = [] }, k) {
  return [[col, row], ...also].map(([c, r]) => (r + Math.floor(k / wide)) * COLS + c + (k % wide));
}

/** A box that may `take` keeps the flat tiles that show nowhere but in it, and is drawn over them. */
function orderBank({ name, stage, screen, bank, lit, boxes, rows }) {
  const uses = new Map(NUMBERS.map((id) => [id, []]));
  for (const row of rows) {
    for (let cell = row * COLS; cell < (row + 1) * COLS; cell++) uses.get(screen.nt[cell] - BANK_BASE)?.push(cell);
  }
  const from = new Array(BANK_TILES);
  const kept = new Set();
  const taken = new Set();
  for (const box of boxes) {
    for (let k = 0; k < box.box[0] * box.box[1]; k++) {
      const at = box.first + k;
      if (kept.has(at) || at >= BANK_TILES) throw new Error(`${stage}: ${box.name} cannot have number ${at} of ${name}`);
      kept.add(at);
      const cells = cellsOf(box, k);
      const id = screen.nt[cells[0]] - BANK_BASE;
      const only = id >= 0 && uses.get(id).length === cells.length && uses.get(id).every((cell) => cells.includes(cell));
      if (!box.take || !only) continue;
      from[at] = id;
      taken.add(at);
    }
  }
  const others = bank.tiles.map((_, i) => i).filter((i) => !from.includes(i));
  for (const i of others.filter((n) => !kept.has(n))) from[i] = i;
  for (const i of others.filter((n) => kept.has(n))) {
    // The last four bits choose a tile's speed line, so the picture of a rush stays the same where they do.
    const free = NUMBERS.filter((n) => from[n] === undefined && !kept.has(n));
    const at = free.find((n) => (n & 15) === (i & 15)) ?? free[0];
    if (at === undefined) throw new Error(`${stage}: the live solids do not fit in ${name}`);
    from[at] = i;
  }
  const to = new Map(from.flatMap((i, at) => (i === undefined ? [] : [[i, at]])));
  for (const b of [bank, lit]) b.tiles = NUMBERS.map((at) => b.tiles[from[at]]);
  bank.lit = NUMBERS.map((at) => bank.lit[from[at]] ?? null);
  for (const [k, i] of bank.map) bank.map.set(k, to.get(i));
  for (const row of rows) {
    for (let cell = row * COLS; cell < (row + 1) * COLS; cell++) {
      if (screen.nt[cell] >= BANK_BASE) screen.nt[cell] = BANK_BASE + to.get(screen.nt[cell] - BANK_BASE);
    }
  }
  return taken;
}

/** Gives the boxes their numbers in the banks. Returns what to write into the picture memory. */
export function addBoxes({ scene, screen, pics, litPics, banks, lit }) {
  const boxes = STAGE_BOXES[scene.name];
  if (!boxes) return null;
  const top = scene.bands[0].line >> 3;
  const bankAt = (row) => scene.bands.findLast((b) => b.bank && b.line <= row * 8).bank;
  const names = [...new Set(scene.bands.flatMap((b) => b.bank ?? []))];
  const painted = (count, draw) => Array.from({ length: count }, (_, f) => {
    const pic = new Pic();
    draw(pic, f);
    for (const [row, lines] of Object.entries(scene.separators)) uniform(pic, Number(row), lines);
    return pic;
  });
  const { paint, festival } = scene.live ?? { paint: scene.paint, festival: scene.festival.paint };
  const bare = painted(pics.length, paint);
  const bareLit = painted(litPics.length, festival);
  const seqs = (cell, from, fromLit) => [from, fromLit].map((list) => list.map((p) => p.tile(cell % COLS, Math.floor(cell / COLS))));
  const taken = {};
  const flat = {};
  for (const name of names) {
    const rows = Array.from({ length: FLOOR_ROW - top }, (_, i) => top + i).filter((row) => bankAt(row) === name);
    taken[name] = orderBank({
      name, stage: scene.name, screen, bank: banks[name], lit: lit[name], boxes: boxes.filter((b) => b.bank === name), rows,
    });
    flat[name] = NUMBERS.filter((i) => banks[name].tiles[i] && !taken[name].has(i));
  }
  const put = (name, id, [seq, seqLit]) => {
    if (id >= BANK_TILES || banks[name].tiles[id]) throw new Error(`${scene.name}: tile ${id} of ${name} is not free for a live solid`);
    banks[name].tiles[id] = seq.slice(0, banks[name].frames);
    lit[name].tiles[id] = seqLit;
  };

  const boxed = new Set();
  const cells = new Map();
  for (const box of boxes) {
    for (let k = 0; k < box.box[0] * box.box[1]; k++) {
      const all = cellsOf(box, k);
      if (!box.seam) for (const cell of all) boxed.add(cell);
      if (taken[box.bank].has(box.first + k)) continue;
      const wanted = seqs(all[0], bare, bareLit);
      if (all.some((cell) => !seqs(cell, bare, bareLit).every((seq, i) => same(seq, wanted[i])))) {
        throw new Error(`${scene.name}: ${box.name} stands before different pictures`);
      }
      put(box.bank, box.first + k, wanted);
      if (!box.seam) for (const cell of all) cells.set(cell, box.first + k);
    }
  }
  for (let cell = top * COLS; cell < FLOOR_ROW * COLS; cell++) {
    const row = Math.floor(cell / COLS);
    const name = bankAt(row);
    const wanted = seqs(cell, bare, bareLit);
    if (boxed.has(cell) || row in scene.separators ||wanted.every((w, i) => same(w, seqs(cell, pics, litPics)[i]))) continue;
    if (wanted.every((seq) => seq.every((tile) => tile.every((v) => v === 0)))) {
      cells.set(cell, BLANK - BANK_BASE);
      continue;
    }
    const { frames, tiles } = banks[name];
    const have = flat[name].find((i) => same(wanted[0].slice(0, frames), tiles[i]) && same(wanted[1], lit[name].tiles[i]));
    const id = have ?? NUMBERS.find((i) => !tiles[i]) ?? BANK_TILES;
    if (have === undefined) put(name, id, wanted);
    cells.set(cell, id);
  }
  const room = Object.fromEntries(names.map((name) => [name, NUMBERS.filter((i) => !banks[name].tiles[i]).length]));
  const blank = new Uint8Array(64);
  for (const bank of names.flatMap((name) => [banks[name], lit[name]])) {
    bank.tiles = NUMBERS.map((i) => bank.tiles[i] ?? new Array(bank.frames).fill(blank));
    bank.wanted = BANK_TILES;
  }
  screen.bytes = screensOf(screen.nt, screen.pal);

  const address = (cell) => {
    const [row, col] = [Math.floor(cell / COLS), cell % COLS];
    return (col < SCREEN ? 0x2000 : 0x2400) + row * SCREEN + (col & (SCREEN - 1));
  };
  const all = [...cells].map(([cell, id]) => ({ cell, id: BANK_BASE + id }));
  const pal = screen.pal.map((r, y) => r.map((v, x) => (
    y >= PAL_ROWS || bare[0].pal[y][x] === pics[0].pal[y][x] ? v : bare[0].pal[y][x])));
  const colours = [0, 1].flatMap((s) => {
    const was = attributes(screen.pal, s);
    return attributes(pal, s).map((v, i) => ({ at: 0x23c0 + s * 0x400 + i, id: v, was: was[i] })).filter(({ id, was: old }) => id !== old);
  });
  return {
    room,
    cells: all.map(({ cell, id }) => ({ id: id - BANK_BASE, row: Math.floor(cell / COLS), col: cell % COLS })),
    video: runs([...all.map(({ cell, id }) => ({ at: address(cell), id })), ...colours]),
    restore: runs(all.map(({ cell, id }) => ({ at: cell - RESTORE_ROW * COLS, id })).filter(({ at }) => at >= 0 && at < 2 * COLS && at % COLS < SCREEN)
      .map(({ at, id }) => ({ at: (at >> 6) * SCREEN + (at % COLS), id }))),
    taken: Object.values(taken).reduce((n, numbers) => n + numbers.size, 0),
  };
}

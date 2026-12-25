// Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
// Turns one painted picture into what the console holds: tiles by number, blocks, floor and the screen around it.

import { CELL, Paper, TILE, paperOf } from "./brush.mjs";
import { makeHud } from "./hud.mjs";
import { layMotifs, makeMotifs } from "./motifs.mjs";
import { paintRim, separator } from "./rim.mjs";
import { CLAY, PORCELAIN, READY_FRAMES, THINGS } from "./things.mjs";

export const COLS = 32;
export const ROWS = 30;
export const WIDE = 14;
export const HIGH = 12;
export const FIELD = { left: 2, top: 4 };
export const SEPARATOR_ROW = 3;
export const SEAM_ROW = 16;
export const HALF = 128;
export const BLOCKS = 104;
const PAINTING = 1;
const NO_ART = -1;

const BLOCK = {
  floor: 0, wet: 1, wet2: 2, baked: 3, baked2: 4, cracked: 5, brick: 6, slantA: 7, slantB: 8,
  right: 9, down: 10, left: 11, up: 12, vent: 13, ventWarn: 14, ventSteam: 15,
  rawPot: 16, warmPot: 17, ready: 18, shards: 19, jar: 20, awake: 21, stand: 22, foot: 23, gate: 24,
};
const FIRST_ART = 32;
const FIRST_CAT = 32;
const FIRST_CAT_ART = 48;
const CAT_EYES = 12;

const FIRST_TILE = {
  wet: 0x02, wet2: 0x06, baked: 0x0a, baked2: 0x0e, cracked: 0x12, brick: 0x16, shards: 0x1a,
  jar: 0x1e, awake: 0x22, stand: 0x26, foot: 0x2a, gate: 0x2e, rawPot: 0x4e, warmPot: 0x52, slantA: 0x56, slantB: 0x5a,
};
const RIM = [0x32, 0x3d];
const SEAM = [0x3e, 0x4d];
const MOTIFS = [0x5e, 0x7d];
const PLAIN = 0x7e;
const LIVE_RIM = [0x80, 0x8f];
const READY = 0x90;
export const FIRST_CAT_TILE = 0x88;
const SPARE = [0x4e, 0x5d];
const NOT_WITH_CAT = ["rawPot", "warmPot", "slantA", "slantB"];
const MOVING = 0x94;
const LAST = 0xff;

const SPECKLED = ["00000000", "00010000", "00000000", "00000010", "01000000", "00000000", "00001000", "00000000"];

const same = (frames) => frames.every((tile) => tile.join("") === frames[0].join(""));
const keyOf = (frames) => frames.map((tile) => tile.join("")).join("|");

/** Tiles by number; each is a list with one drawing for every frame. */
class Bank {
  constructor(name, frames, shared = null) {
    this.name = name;
    this.frames = frames;
    this.shared = shared;
    this.tiles = new Map();
    this.known = new Map();
    this.ranges = [];
    this.spare = null;
  }

  range(name, [first, last]) {
    const range = { name, next: first, first, last, wanted: 0 };
    this.ranges.push(range);
    return range;
  }

  find(frames) {
    if (this.shared && same(frames)) {
      const number = this.shared.known.get(frames[0].join(""));
      if (number !== undefined) return number;
    }
    return this.known.get(same(frames) && this.frames === 1 ? frames[0].join("") : keyOf(frames));
  }

  at(number, frames) {
    if (frames.length !== this.frames) throw new Error(`${this.name}: ${frames.length} frames, not ${this.frames}`);
    this.tiles.set(number, frames);
    const key = this.frames === 1 ? frames[0].join("") : keyOf(frames);
    if (!this.known.has(key)) this.known.set(key, number);
    return number;
  }

  /** A tile that nothing else may share: a solid takes its place. */
  own(number, frames) {
    this.tiles.set(number, frames);
  }

  add(range, frames) {
    const known = this.find(frames);
    if (known !== undefined) return known;
    if (this.spare && same(frames) && this.spare.next <= this.spare.last) {
      return this.shared.add(this.spare, [frames[0]]);
    }
    range.wanted++;
    return this.at(range.next++, frames);
  }

  problems() {
    return this.ranges.filter((r) => r.next - 1 > r.last)
      .map((r) => `${this.name}: ${r.wanted} tiles in "${r.name}", room for ${r.last - r.first + 1}`);
  }

  report() {
    return `${this.name} ${this.tiles.size} of ${HALF}: ${this.ranges.map((r) => `${r.name} ${r.wanted}/${r.last - r.first + 1}`).join(", ")}`;
  }
}

const quarters = (paper, x = 0, y = 0) => [[0, 0], [TILE, 0], [0, TILE], [TILE, TILE]].map(([i, j]) => paper.tile(x + i, y + j));

// spec.cat: one paper for each pose, 16 blocks side by side. spec.paint gives the field, 224 by 192, for a frame.
// spec.box: the blocks of the paw or the tail, whose tiles lie row by row so that one solid can take their place.
export function makePicture(spec) {
  const [above, below] = spec.frames;
  const solid = new Bank("slot 0", 1);
  const upper = new Bank("above", above, solid);
  const lower = new Bank("below", below, solid);
  const turn = (papers, count) => Array.from({ length: count }, (_, f) => papers[f % papers.length]);
  const liveBoth = (number, tiles) => {
    upper.at(number, turn(tiles, above));
    lower.at(number, turn(tiles, below));
  };

  solid.at(0, [new Uint8Array(TILE * TILE)]);
  solid.at(1, [paperOf(separator(spec.band)).tile(0, 0)]);
  const blockTile = new Uint8Array(BLOCKS * 4);
  const blockPal = new Uint8Array(BLOCKS).fill(PAINTING);
  const block = (number, tiles, palette) => {
    tiles.forEach((tile, i) => (blockTile[number * 4 + i] = tile));
    blockPal[number] = palette;
  };
  for (const [name, first] of Object.entries(FIRST_TILE)) {
    if (spec.cat && NOT_WITH_CAT.includes(name)) continue;
    const { rows, palette } = THINGS[name];
    block(BLOCK[name], quarters(paperOf(rows)).map((tile, i) => solid.at(first + i, [tile])), palette);
  }
  solid.at(PLAIN, [paperOf(SPECKLED).tile(0, 0)]);
  solid.at(PLAIN + 1, [paperOf([...SPECKLED].reverse()).tile(0, 0)]);
  const plain = [PLAIN, PLAIN + 1, PLAIN + 1, PLAIN];
  for (const name of ["floor", "right", "down", "left", "up", "vent", "ventWarn", "ventSteam"]) block(BLOCK[name], plain, PAINTING);
  if (spec.cat) for (const name of [...NOT_WITH_CAT, "ready"]) block(BLOCK[name], plain, PAINTING);
  const readyTiles = READY_FRAMES.map((paper) => quarters(paper));
  if (!spec.cat) block(BLOCK.ready, [0, 1, 2, 3].map((i) => {
    liveBoth(READY + i, readyTiles.map((tiles) => tiles[i]));
    return READY + i;
  }), PORCELAIN);

  let next = spec.cat ? FIRST_CAT_TILE : MOVING;
  const moved = new Map();
  for (const [name, { palette, frames }] of Object.entries(spec.moving ?? {})) {
    const cut = frames.map((paper) => quarters(paper));
    block(BLOCK[name], [0, 1, 2, 3].map((i) => {
      const tiles = cut.map((four) => four[i]);
      const key = keyOf(tiles);
      if (!moved.has(key)) {
        liveBoth(next, tiles);
        moved.set(key, next++);
      }
      return moved.get(key);
    }), palette);
  }
  // The eyes stand in field row 1 only, so the lower half keeps their room for its painting.
  let eyeTiles = 0;
  const box = { first: next, count: 0 };
  if (spec.cat) {
    const known = new Map();
    const { from, columns, rows } = spec.box;
    box.count = columns * rows * 4;
    next += box.count;
    for (let n = 0; n < 16; n++) {
      const cut = spec.cat.map((paper) => quarters(paper, n * CELL, 0));
      block(FIRST_CAT + n, [0, 1, 2, 3].map((i) => {
        const tiles = cut.map((four) => four[i]);
        const [row, column] = [Math.floor((n - from) / columns), (n - from) % columns];
        if (row >= 0 && row < rows && n >= from) {
          const number = box.first + (row * 2 + (i >> 1)) * columns * 2 + column * 2 + (i & 1);
          upper.own(number, turn(tiles, above));
          lower.own(number, turn(tiles, below));
          return number;
        }
        const found = solid.find([tiles[0]]);
        if (same(tiles) && found !== undefined) return found;
        const key = keyOf(tiles);
        if (!known.has(key)) {
          if (n < CAT_EYES) liveBoth(next, tiles);
          else {
            upper.at(next, turn(tiles, above));
            eyeTiles++;
          }
          known.set(key, next++);
        }
        return known.get(key);
      }), CLAY);
    }
  }
  const painting = [upper.range("painting", [next, LAST]), lower.range("painting", [next - eyeTiles, LAST])];

  const motifRange = solid.range("motifs", MOTIFS);
  const seamRange = solid.range("seam", SEAM);
  if (spec.cat) upper.spare = lower.spare = solid.range("spare", SPARE);
  const motifs = makeMotifs(...spec.motifs);
  const motifTiles = motifs.map(({ paper }) => quarters(paper).map((tile) => solid.add(motifRange, [tile])));

  const papers = Array.from({ length: Math.max(above, below) }, (_, f) => spec.paint(f));
  const cut = (row, col) => papers.map((paper) => quarters(paper, col * CELL, row * CELL));
  const ink = (row, col) => cut(row, col)[0].reduce((n, t) => n + t.filter(Boolean).length, 0);
  const isPainted = (row, col) => (spec.keep ? spec.keep(row, col) : true) && ink(row, col) >= spec.least;
  const laid = layMotifs(motifs, (row, col) => !isPainted(row, col), WIDE, HIGH, spec.seed);

  const firstArt = spec.cat ? FIRST_CAT_ART : FIRST_ART;
  const blockOf = new Map();
  const under = [];
  for (let row = 0; row < HIGH; row++) {
    for (let col = 0; col < WIDE; col++) {
      const motif = laid[row][col];
      let tiles;
      if (motif !== NO_ART) tiles = motifTiles[motif];
      else {
        const phases = cut(row, col);
        tiles = [0, 1, 2, 3].map((i) => {
          const line = FIELD.top + row * 2 + (i >> 1);
          if (line === SEAM_ROW) return solid.add(seamRange, [phases[0][i]]);
          const [bank, range] = line < SEAM_ROW ? [upper, painting[0]] : [lower, painting[1]];
          return bank.add(range, phases.slice(0, bank.frames).map((four) => four[i]));
        });
      }
      // One block could serve both halves, but the level checker takes a block used twice for a repeated drawing.
      const key = `${motif === NO_ART && FIELD.top + row * 2 >= SEAM_ROW ? "low" : ""}${tiles}`;
      if (!blockOf.has(key)) {
        const number = firstArt + blockOf.size;
        if (number < BLOCKS) block(number, tiles, PAINTING);
        blockOf.set(key, number);
      }
      under.push(blockOf.get(key));
    }
  }

  const rims = [0, 1].map((phase) => paintRim(COLS * TILE, ROWS * TILE, spec.band, phase));
  const rimRange = solid.range("rim", RIM);
  const liveRim = upper.range("rim", LIVE_RIM);
  const hud = makeHud();
  const names = [...hud.names, ...new Array(COLS).fill(1), ...new Array(COLS * (ROWS - SEPARATOR_ROW - 1)).fill(0)];
  const rimKnown = new Map();
  for (let row = SEPARATOR_ROW + 1; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) {
      if (col >= 2 && col < COLS - 2 && row < ROWS - 2) continue;
      const tiles = rims.map((paper) => paper.tile(col * TILE, row * TILE));
      const key = keyOf(tiles);
      if (same(tiles)) rimKnown.set(key, solid.add(rimRange, [tiles[0]]));
      else if (!rimKnown.has(key)) {
        liveRim.wanted++;
        liveBoth(liveRim.next, tiles);
        rimKnown.set(key, liveRim.next++);
      }
      names[row * COLS + col] = rimKnown.get(key);
    }
  }
  const attributes = new Array(64).fill(0);

  const problems = [...solid.problems(), ...upper.problems(), ...lower.problems()];
  if (firstArt + blockOf.size > BLOCKS) problems.push(`${blockOf.size} floor blocks, room for ${BLOCKS - firstArt}`);
  return {
    id: spec.id, frames: spec.frames, hold: spec.hold ?? 12, solid, upper, lower, hud: hud.tiles, names, attributes,
    blockTile, blockPal, under, box, cat: Boolean(spec.cat), problems: problems.map((p) => `${spec.id}: ${p}`),
    report: [solid.report(), upper.report(), lower.report(), `${blockOf.size} floor blocks`],
  };
}

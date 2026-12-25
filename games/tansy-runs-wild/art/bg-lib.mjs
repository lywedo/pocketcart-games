// Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.

import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { writeIndexed } from "../tools/pngio.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const SHEETS = join(HERE, "..", "assets", "chr");
const TILE = 8;
const WIDE = 16;
const LINES_PER_KB = 32;
const BANK_TILES = 128;
const GREYS = [
  [0, 0, 0],
  [85, 85, 85],
  [170, 170, 170],
  [255, 255, 255],
];

export const NOTICE = "Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.";
export const ART = HERE;
export const SRC = join(HERE, "..", "src");

/** An empty tile sheet: rows of colour numbers 0 to 3, 64 tiles for each KB. */
export function blankSheet(kb) {
  return Array.from({ length: kb * LINES_PER_KB }, () => new Uint8Array(WIDE * TILE));
}

export function putTile(rows, tile, pixels) {
  const left = (tile % WIDE) * TILE;
  const top = Math.floor(tile / WIDE) * TILE;
  for (let y = 0; y < TILE; y++) rows[top + y].set(pixels.subarray(y * TILE, y * TILE + TILE), left);
}

export function getTile(rows, tile) {
  const left = (tile % WIDE) * TILE;
  const top = Math.floor(tile / WIDE) * TILE;
  return Uint8Array.from({ length: TILE * TILE }, (_, i) => rows[top + (i >> 3)][left + (i & 7)]);
}

/** Draws the small font's characters from space to underscore, the first one at the given tile of the sheet. */
export function drawFont(rows, firstTile, colour) {
  const text = readFileSync(join(HERE, "..", "tools", "font8x8_basic.h"), "utf8");
  const glyphs = text.match(/\{\s*(?:0x[0-9A-Fa-f]{2},?\s*){8}\}/g).slice(0x20, 0x60);
  glyphs.forEach((glyph, i) => {
    const bits = glyph.match(/0x[0-9A-Fa-f]{2}/g).map(Number);
    putTile(rows, firstTile + i, Uint8Array.from({ length: 64 }, (_, at) => ((bits[at >> 3] >> (at & 7)) & 1 ? colour : 0)));
  });
}

/** Writes each sheet to assets/chr/<name>.png. */
export function writeSheets(sheets, folder = SHEETS) {
  for (const [name, rows] of Object.entries(sheets)) writeIndexed(join(folder, `${name}.png`), rows, GREYS);
}

export function byteLines(bytes) {
  const lines = [];
  for (let at = 0; at < bytes.length; at += 16) {
    lines.push(`    .byte ${bytes.slice(at, at + 16).map((b) => `$${b.toString(16).padStart(2, "0")}`).join(",")}`);
  }
  return lines.join("\n");
}

const shape = (x0, y0, x1, y1, has) => ({
  x0: Math.floor(x0),
  y0: Math.floor(y0),
  x1: Math.ceil(x1),
  y1: Math.ceil(y1),
  has,
});

export const rect = (x, y, w, h) => shape(x, y, x + w, y + h, (px, py) => px >= x && px < x + w && py >= y && py < y + h);

export const disc = (cx, cy, rx, ry = rx) =>
  shape(cx - rx, cy - ry, cx + rx + 1, cy + ry + 1, (x, y) => ((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2 <= 1);

export function poly(points) {
  const xs = points.map(([x]) => x);
  const ys = points.map(([, y]) => y);
  return shape(Math.min(...xs), Math.min(...ys), Math.max(...xs) + 1, Math.max(...ys) + 1, (px, py) => {
    const [x, y] = [px + 0.5, py + 0.5];
    let inside = false;
    for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
      const [xi, yi] = points[i];
      const [xj, yj] = points[j];
      if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  });
}

export const either = (...s) =>
  shape(
    Math.min(...s.map((a) => a.x0)),
    Math.min(...s.map((a) => a.y0)),
    Math.max(...s.map((a) => a.x1)),
    Math.max(...s.map((a) => a.y1)),
    (x, y) => s.some((a) => a.has(x, y)),
  );
export const both = (a, b) => ({ ...a, has: (x, y) => a.has(x, y) && b.has(x, y) });
export const minus = (a, b) => ({ ...a, has: (x, y) => a.has(x, y) && !b.has(x, y) });
export const moved = (a, dx, dy) =>
  shape(a.x0 + dx, a.y0 + dy, a.x1 + dx, a.y1 + dy, (x, y) => a.has(x - dx, y - dy));
export const grown = (a, n = 1) =>
  shape(a.x0 - n, a.y0 - n, a.x1 + n, a.y1 + n, (x, y) => {
    for (let j = -n; j <= n; j++) {
      for (let i = Math.abs(j) - n; i <= n - Math.abs(j); i++) if (a.has(x + i, y + j)) return true;
    }
    return false;
  });

export function grid(text) {
  const lines = text.split("\n");
  while (lines.length && !lines[0].trim()) lines.shift();
  while (lines.length && !lines.at(-1).trim()) lines.pop();
  const indent = Math.min(...lines.filter((l) => l.trim()).map((l) => l.match(/^ */)[0].length));
  return lines.map((l) => l.slice(indent).trimEnd());
}

export class Pic {
  constructor(w, h) {
    this.w = w;
    this.h = h;
    this.px = new Uint8Array(w * h);
  }

  get(x, y) {
    return x >= 0 && y >= 0 && x < this.w && y < this.h ? this.px[y * this.w + x] : 0;
  }

  set(x, y, v) {
    if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.px[y * this.w + x] = v;
    return this;
  }

  fill(area, colour) {
    const of = typeof colour === "function" ? colour : () => colour;
    for (let y = Math.max(0, area.y0); y < Math.min(this.h, area.y1); y++) {
      for (let x = Math.max(0, area.x0); x < Math.min(this.w, area.x1); x++) {
        if (!area.has(x, y)) continue;
        const v = of(x, y);
        if (v !== undefined && v !== null) this.px[y * this.w + x] = v;
      }
    }
    return this;
  }

  /** lit and under are rims [colour, dx, dy]: pixels whose neighbour at dx, dy is outside the shape. */
  press(area, colour, { gap = 1, under = null, lit = null, cut = null } = {}) {
    if (gap) this.fill(grown(area, gap), 0);
    this.fill(area, colour);
    for (const rim of [lit, under]) {
      if (rim) this.fill(area, (x, y) => (area.has(x + rim[1], y + rim[2]) ? null : rim[0]));
    }
    if (cut) this.fill(area, cut);
    return this;
  }

  line(x0, y0, x1, y1, v) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) this.set(Math.round(x0 + ((x1 - x0) * i) / n), Math.round(y0 + ((y1 - y0) * i) / n), v);
    return this;
  }

  /** '.' leaves the picture alone, '0' to '3' are colours, '_' is cloth; map gives other letters a colour. */
  stamp(x, y, rows, { map = {}, flip = false } = {}) {
    const w = Math.max(...rows.map((r) => r.length));
    rows.forEach((row, j) =>
      [...row].forEach((ch, i) => {
        const v = ch in map ? map[ch] : ch === "_" ? 0 : "0123".includes(ch) ? Number(ch) : null;
        if (v !== null) this.set(x + (flip ? w - 1 - i : i), y + j, v);
      }),
    );
    return this;
  }

  tile(col, row) {
    return Uint8Array.from({ length: 64 }, (_, i) => this.get(col * TILE + (i & 7), row * TILE + (i >> 3)));
  }
}

export const tileKey = (t) => t.join("");
export const isBlank = (t) => t.every((v) => v === 0);

export class ArtError extends Error {}

/** A group that is too full keeps counting, so that over() can say by how much. */
export class Bank {
  constructor(name, base, frames, groups) {
    this.name = name;
    this.base = base;
    this.frames = frames;
    this.groups = Object.fromEntries(Object.entries(groups).map(([k, [first, most]]) => [k, { first, most, used: 0 }]));
    this.slots = new Array(BANK_TILES).fill(null);
    this.byKey = new Map();
  }

  add(group, seq) {
    const id = seq.map(tileKey).join("|");
    if (this.byKey.has(id)) return this.byKey.get(id);
    const g = this.groups[group];
    if (!g) throw new ArtError(`${this.name}: there is no group "${group}"`);
    const tile = g.first + g.used;
    g.used++;
    if (g.used <= g.most && tile - this.base < BANK_TILES) this.slots[tile - this.base] = seq;
    this.byKey.set(id, tile);
    return tile;
  }

  get used() {
    return this.slots.filter(Boolean).length;
  }

  counts() {
    return Object.entries(this.groups).map(([name, g]) => ({ name, first: g.first, used: g.used, most: g.most }));
  }

  over() {
    const end = Math.max(...this.counts().map(({ first, most }) => first + most)) - this.base;
    return [
      ...this.counts().filter((g) => g.used > g.most).map((g) => `${this.name}: ${g.name} has ${g.used} tiles, its range holds ${g.most}`),
      ...(end > BANK_TILES ? [`${this.name}: its ranges need ${end} tiles`] : []),
    ];
  }

  sheet() {
    const rows = blankSheet((BANK_TILES * this.frames) / 64);
    this.slots.forEach((seq, i) => seq?.forEach((t, f) => putTile(rows, f * BANK_TILES + i, t)));
    return rows;
  }

  /** The bytes the cartridge holds. Asked for only when every tile is in. */
  chr() {
    this.bytes ??= toChr(this.sheet());
    return this.bytes;
  }
}

function toChr(rows) {
  const count = (rows.length / TILE) * WIDE;
  const bytes = new Uint8Array(count * 16);
  for (let n = 0; n < count; n++) {
    getTile(rows, n).forEach((v, i) => {
      bytes[n * 16 + (i >> 3)] |= (v & 1) << (7 - (i & 7));
      bytes[n * 16 + 8 + (i >> 3)] |= (v >> 1) << (7 - (i & 7));
    });
  }
  return bytes;
}

// Preview colours only; they match PocketCart's own picture.
export const SCREEN_RGB = [
  [82, 82, 82], [0, 0, 180], [0, 0, 160], [61, 0, 177], [105, 0, 116], [91, 0, 0], [95, 0, 0], [64, 24, 0],
  [16, 47, 0], [8, 74, 8], [0, 103, 0], [0, 66, 18], [0, 40, 109], [0, 0, 0], [0, 0, 0], [0, 0, 0],
  [231, 213, 196], [0, 64, 255], [34, 14, 220], [107, 71, 255], [159, 0, 215], [215, 10, 104], [188, 25, 0],
  [177, 84, 0], [91, 106, 0], [3, 140, 0], [0, 171, 0], [0, 136, 44], [0, 114, 164], [0, 0, 0], [0, 0, 0],
  [0, 0, 0], [248, 248, 248], [60, 171, 255], [129, 121, 255], [197, 91, 255], [242, 72, 255], [255, 73, 223],
  [255, 109, 71], [247, 180, 0], [255, 224, 0], [117, 227, 0], [43, 244, 3], [46, 184, 120], [24, 226, 229],
  [120, 120, 120], [0, 0, 0], [0, 0, 0], [255, 255, 255], [190, 242, 255], [184, 184, 248], [216, 184, 248],
  [255, 182, 255], [255, 195, 255], [255, 209, 199], [255, 218, 154], [248, 237, 136], [221, 255, 131],
  [184, 248, 184], [172, 248, 245], [176, 255, 255], [248, 216, 248], [0, 0, 0], [0, 0, 0],
];

export const BLOCK = 16;
const QUADS = [[0, 0], [TILE, 0], [0, TILE], [TILE, TILE]];

/** Characters of the map and how each looks: a palette and four tiles. */
export class BlockSet {
  constructor(still, moving) {
    this.still = still;
    this.moving = moving;
    this.blocks = new Map([[".", { palette: 1, tiles: [0, 0, 0, 0] }]]);
  }

  bankOf(group) {
    return group in this.still.groups ? this.still : this.moving;
  }

  tile(group, frames, x, y) {
    const bank = this.bankOf(group);
    const seq = Array.from({ length: bank.frames }, (_, f) => {
      const pic = frames[f % frames.length];
      return Uint8Array.from({ length: 64 }, (__, i) => pic.get(x + (i & 7), y + (i >> 3)));
    });
    return seq.every(isBlank) ? 0 : bank.add(group, seq);
  }

  /** group is one name, or four when the quarters live in different ranges. */
  add(char, palette, group, art, x = 0, y = 0) {
    if (this.blocks.has(char)) throw new ArtError(`the character ${char} is used twice`);
    const frames = [art].flat();
    const groups = Array.isArray(group) ? group : [group, group, group, group];
    const tiles = QUADS.map(([dx, dy], i) => this.tile(groups[i], frames, x + dx, y + dy));
    this.blocks.set(char, { palette, tiles });
    return this;
  }

  /** A block made of quarters that others already have: "s0" is the first quarter of the block s. */
  mix(char, palette, parts) {
    if (this.blocks.has(char)) throw new ArtError(`the character ${char} is used twice`);
    const tiles = parts.split(" ").map((part) => this.get(part[0]).tiles[Number(part[1])]);
    this.blocks.set(char, { palette, tiles });
    return this;
  }

  /** Whole pictures: one line of characters or a list of names for each row of blocks, a space skips a block. */
  addAll(palette, group, art, lines) {
    lines.forEach((line, j) =>
      [...line].forEach((char, i) => {
        if (char !== " ") this.add(char, palette, group, art, i * BLOCK, j * BLOCK);
      }),
    );
    return this;
  }

  get(char) {
    const block = this.blocks.get(char);
    if (!block) throw new ArtError(`the map uses "${char}", which has no picture`);
    return block;
  }
}

const ROWS = 30;
const COLS = 64;

/** The console's picture memory: 64 by 30 tile numbers and one palette for every 2 by 2 tiles. */
export class Screen {
  constructor() {
    this.names = new Uint8Array(ROWS * COLS);
    this.attrs = new Uint8Array((ROWS / 2) * (COLS / 2));
  }

  put(col, row, tile) {
    this.names[row * COLS + (col & 63)] = tile;
  }

  colour(col, row, palette) {
    this.attrs[(row >> 1) * (COLS / 2) + ((col & 63) >> 1)] = palette;
  }

  block(col, row, { palette, tiles }) {
    tiles.forEach((tile, i) => this.put(col + (i & 1), row + (i >> 1), tile));
    this.colour(col, row, palette);
  }

  map(lines, row, blocks, col = 0) {
    lines.forEach((line, j) => [...line].forEach((char, i) => this.block(col + i * 2, row + j * 2, blocks.get(char))));
  }

  scan(bands) {
    return Array.from({ length: ROWS * TILE }, (_, y) => {
      const band = bands.findLast((b) => b.line <= y);
      return Array.from({ length: 256 }, (__, sx) => {
        const x = (sx + band.scroll) & 511;
        const tile = this.names[(y >> 3) * COLS + (x >> 3)];
        const [bank, frame] = tile < BANK_TILES ? [band.chr0, 0] : [band.chr1, band.frame ?? 0];
        const chr = bank.chr();
        const at = (frame * BANK_TILES + (tile & 127)) * 16 + (y & 7);
        const bit = 7 - (x & 7);
        return {
          value: ((chr[at] >> bit) & 1) | (((chr[at + 8] >> bit) & 1) << 1),
          palette: this.attrs[(y >> 4) * (COLS / 2) + (x >> 4)],
          tile,
        };
      });
    });
  }
}

/* ---- The status strip ---- */

const STRIP_BASE = 0x80;
const FONT = 0xa0;
const ICONS = {
  heart: grid(`
    .11.11..
    1321221.
    1222221.
    1222221.
    .12221..
    ..121...
    ...1....
    ........
  `),
  noHeart: grid(`
    .11.11..
    1..1..1.
    1.....1.
    1.....1.
    .1...1..
    ..1.1...
    ...1....
    ........
  `),
  seeds: grid(`
    ....1111....
    ...133331...
    ....1221....
    ..11222211..
    .1322112221.
    .1221331221.
    .1222112221.
    ..11111111..
  `),
  bed: grid(`
    ..222...
    .22222..
    2223222.
    2233322.
    2223222.
    .22222..
    ..222...
    ........
  `),
  hat: grid(`
    ...11111....
    ..1333321...
    ..1333221...
    ..1111111...
    111111111111
    133333333321
    .1111111111.
    ............
  `),
  barFull: ["11111111", "33333333", "22222222", "22222222", "22222222", "22222222", "11111111", "........"],
  barHalf: ["11111111", "3333....", "2222....", "2222....", "2222....", "2222....", "11111111", "........"],
  barNone: ["11111111", "........", "........", "........", "........", "........", "11111111", "........"],
  barLeft: [".......1", "......11", "......11", "......11", "......11", "......11", ".......1", "........"],
  barRight: ["1.......", "11......", "11......", "11......", "11......", "11......", "1.......", "........"],
};
const TINS = {
  mustard: grid(`
    ..11....11..
    .1331..1331.
    .1322112231.
    ..12222221..
    .1233223321.
    .1232222321.
    .1222222221.
    ..11111111..
  `),
  gourd: grid(`
    ....11......
    ...1331.....
    ...1321.111.
    ..122221.1..
    .132222211..
    .1322222221.
    .1222222221.
    ..11111111..
  `),
  dandelion: grid(`
    ..1.11.1....
    .1.1331.1...
    ..133331....
    .11333311...
    ..133331....
    .1.1221.1...
    ....22......
    .....222....
  `),
};
export const TRIM = grid(`
  1111111111111111
  3333333333333333
  1111111111111111
  2222222332222222
  2322223113222232
  3132231221322313
  1213312332133121
  2121123333211212
  1213312332133121
  3132231221322313
  2322223113222232
  2222222332222222
  1111111111111111
  3333333333333333
  1111111111111111
  0000000000000000
`);

const iconAt = {};
const stripRows = blankSheet(2);
drawFont(stripRows, FONT - STRIP_BASE, 1);
let nextIcon = 1;
for (const [name, art] of Object.entries({ ...ICONS, trimTop: TRIM.slice(0, 8), trimLow: TRIM.slice(8), ...TINS })) {
  const wide = Math.ceil(Math.max(...art.map((row) => row.length)) / TILE);
  const pic = new Pic(wide * TILE, TILE).stamp(wide === 2 && art[0].length < 16 ? 2 : 0, 0, art);
  iconAt[name] = Array.from({ length: wide }, (_, i) => {
    putTile(stripRows, nextIcon, pic.tile(i, 0));
    return STRIP_BASE + nextIcon++;
  });
}

const stripChr = toChr(stripRows);
export const STRIP_BANK = { name: "bg-c-strip", base: STRIP_BASE, chr: () => stripChr, sheet: () => stripRows };

/** The strip's own tiles by name, each a list from left to right. */
export const STRIP = iconAt;

export const writeText = (screen, col, row, words) =>
  [...words].forEach((char, i) => screen.put(col + i, row, FONT + char.charCodeAt(0) - 0x20));

/** Hearts, seed and count, score or the boss's bar, beds, tries: columns 2 to 29 of row 2. */
export function writeStrip(screen, { hearts, seeds, score, beds, ofBeds = 40, tries, boss, seed = "seeds" }) {
  const ROW = 2;
  const icon = (col, name, palette) => {
    iconAt[name].forEach((tile, i) => screen.put(col + i, ROW, tile));
    screen.colour(col, ROW, palette);
  };
  const text = (col, words) => writeText(screen, col, ROW, words);
  for (let col = 0; col < COLS; col++) {
    screen.put(col, 0, iconAt.trimTop[col & 1]);
    screen.put(col, 1, iconAt.trimLow[col & 1]);
    screen.colour(col, 0, 3);
    screen.colour(col, ROW, 0);
  }
  for (let i = 0; i < 4; i++) icon(2 + i, i < hearts ? "heart" : "noHeart", 3);
  icon(6, seed, 2);
  text(8, String(seeds).padStart(2, "0"));
  if (boss) {
    icon(11, "barLeft", 3);
    for (let i = 0; i < 6; i++) icon(12 + i, boss >= i * 2 + 2 ? "barFull" : boss > i * 2 ? "barHalf" : "barNone", 3);
    icon(18, "barRight", 3);
    icon(19, "bed", 3);
  } else {
    text(11, String(score).padStart(6, "0"));
    icon(19, "bed", 3);
  }
  text(20, `${String(beds).padStart(2, "0")}/${ofBeds}`);
  icon(26, "hat", 2);
  text(28, String(tries));
}

/* ---- What all screens of one stage share ---- */

/** Groups of a bank one after the other, from their sizes. */
export function ranges(first, sizes) {
  let next = first;
  return Object.fromEntries(Object.entries(sizes).map(([name, most]) => {
    next += most;
    return [name, [next - most, most]];
  }));
}

const [SEAM_ROW, FAR_ROW, BORDER_ROW, EDGE_ROW, PLAY_ROW, HEM_ROW] = [3, 4, 10, 11, 12, 28];

/** Tile numbers of the two slow strips, row by row; frames are the strip's pictures. */
export const stripCells = (bank, group, frames) =>
  Array.from({ length: frames[0].h / TILE }, (_, row) =>
    Array.from({ length: frames[0].w / TILE }, (__, col) => bank.add(group, frames.map((pic) => pic.tile(col, row)))));

/** strip.colours[pair of rows][pair of columns]; border.edge and border.colours repeat along rows 10 and 11. */
export function sceneMaker({ far, strip, separator, border }) {
  const drawFixed = (screen) => {
    for (let col = 0; col < COLS; col++) {
      strip.cells.forEach((cells, row) => {
        screen.put(col, FAR_ROW + row, cells[col % cells.length]);
        const colours = strip.colours[row >> 1];
        screen.colour(col, FAR_ROW + row, colours[(col >> 1) % colours.length]);
      });
      screen.put(col, SEAM_ROW, separator);
      screen.put(col, BORDER_ROW, border.tile);
      screen.put(col, EDGE_ROW, border.edge[col % border.edge.length]);
      screen.colour(col, BORDER_ROW, border.colours[(col >> 1) % border.colours.length]);
    }
  };
  return ({ map, set, hemRow, status, scroll, actors, name, split = [], banks }) => {
    const screen = new Screen();
    writeStrip(screen, status);
    drawFixed(screen);
    screen.map(map.map((row) => new Array(COLS / 2 / row.length).fill([...row]).flat()), PLAY_ROW, set);
    screen.map([hemRow.repeat(COLS / 2 / hemRow.length)], HEM_ROW, set);
    const band = (line, chr1, x, frame = 0) => ({ line, scroll: x, chr0: banks[0], chr1, frame });
    return {
      name,
      map,
      set,
      screen,
      actors,
      bands: [
        band(0, STRIP_BANK, 0), band(28, far, scroll.clouds), band(56, far, scroll.hills),
        band(84, banks[1], scroll.play, scroll.frame), ...split.map(([line, x]) => band(line, banks[1], x, scroll.frame)),
        band(224, banks[1], scroll.hem, scroll.frame),
      ],
    };
  };
}

/* ---- One picture as the console shows it ---- */

const LINE_LIMIT = 8;

export function show({ screen, bands, actors }, { cloth, bg, spr }, cast) {
  const under = screen.scan(bands);
  const rows = under.map((row) => Uint8Array.from(row, ({ value, palette }) => (value ? bg[palette][value - 1] : cloth)));
  const plot = (x, y, colour) => {
    if (x >= 0 && x < 256 && y >= 0 && y < 240) rows[y][x] = colour;
  };
  const lines = new Uint8Array(240);
  for (const { name, ...at } of [...actors].reverse()) {
    cast.paintActor(plot, name, { ...at, palettes: spr });
    for (const { y } of cast.spritesOf(name, at)) for (let i = 0; i < TILE; i++) if (y + i >= 0 && y + i < 240) lines[y + i]++;
  }
  const crowded = Math.max(...lines);
  return { rows, under, crowded, crowdedAt: lines.indexOf(crowded), tooMany: crowded > LINE_LIMIT };
}

export function saveScreen(path, rows, scale = 1) {
  const big = rows.flatMap((row) => {
    const line = Uint8Array.from({ length: row.length * scale }, (_, x) => row[Math.floor(x / scale)]);
    return Array.from({ length: scale }, () => line);
  });
  writeIndexed(path, big, SCREEN_RGB);
}

#!/usr/bin/env node
// Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
// Writes assets/chr/spr-*.png and src/gen_spr.*. Options: --no-write, --preview <folder> [--close tansy:run_1,snips]

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { packPicture } from "../data/pictures.mjs";
import { writeIndexed } from "../tools/pngio.mjs";
import { bodies as bossBodies, parts as bossParts } from "./bosses.mjs";
import { foes, palettes as foePalettes } from "./foes.mjs";
import { stages } from "./palettes.mjs";
import { small } from "./small.mjs";
import { armPages, armed, pictures as herPictures } from "./tansy.mjs";

const NOTICE = "Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.";
const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const TILE = 8;
const PAGE = 64;
const FLIP = 0x40;
const FLIP_OVER = 0x80;
const COMMON_FIRST = 0x40;
const CAST_FIRST = 0x80;
const CAST_TILES = 128;
const HER_PAGES = 6;
const HER_PALETTE = 0;
const CODES = { ".": 0, "#": 1, o: 2, y: 2, w: 3, s: 3 };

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

/** Colour numbers 0 to 3 of a drawing: `.` see-through, `#` ink, `o` or `y` the second colour, `w` or `s` the third. */
export function pixels(art, name = "drawing") {
  const rows = art.trim().split("\n").map((line) => line.trim());
  const wide = rows[0].length;
  rows.forEach((row, y) => {
    if (row.length !== wide) throw new Error(`${name}, row ${y}: ${row.length} wide, not ${wide}: ${row}`);
    for (const ch of row) if (!(ch in CODES)) throw new Error(`${name}, row ${y}: unknown pixel "${ch}"`);
  });
  return rows.map((row) => [...row].map((ch) => CODES[ch]));
}

const across = (tile) => tile.map((_, i) => tile[i - (i % TILE) + TILE - 1 - (i % TILE)]);
const over = (tile) => tile.map((_, i) => tile[TILE * (TILE - 1 - Math.floor(i / TILE)) + (i % TILE)]);
const TURNS = [[0, (tile) => tile], [FLIP, across], [FLIP_OVER, over], [FLIP | FLIP_OVER, (tile) => over(across(tile))]];

/** Tiles of one bank. An entry holds one drawing for each phase; a copy mirrored or upside down costs nothing. */
class Bank {
  constructor(name, first, size, phases = 1) {
    Object.assign(this, { name, first, size, phases, tiles: [], known: new Map() });
  }

  add(drawings) {
    const key = drawings.map((t) => t.join("")).join("|");
    if (!this.known.has(key)) {
      const tile = this.tiles.length;
      if (tile === this.size) throw new Error(`${this.name} is full: ${this.size} tiles`);
      this.tiles.push(drawings);
      for (const [flip, turn] of TURNS) {
        const turned = drawings.map((t) => turn(t).join("")).join("|");
        if (!this.known.has(turned)) this.known.set(turned, { tile, flip });
      }
    }
    return this.known.get(key);
  }
}

function columns(filled, wide) {
  const close = [];
  for (let x = 0; x < wide; ) {
    if (filled(x)) {
      close.push(x);
      x += TILE;
    } else x++;
  }
  const even = [];
  for (let x = 0; x < wide; x += TILE) {
    if (Array.from({ length: TILE }, (_, i) => filled(x + i)).some(Boolean)) even.push(x);
  }
  return even.length <= close.length ? even : close;
}

/** Cuts one layer into sprites. x, y: its left edge from the actor's middle, its top from the line of the feet. */
function cutLayer(bank, { art, x, y, palette }, name) {
  const drawings = [art].flat().map((a) => pixels(a, name));
  while (drawings.length < bank.phases) drawings.push(drawings[0]);
  const [first] = drawings;
  const sprites = [];
  for (let top = 0; top < first.length; top += TILE) {
    const at = (rows, px, py) => rows[top + py]?.[px] ?? 0;
    const filled = (px) => drawings.some((rows) => Array.from({ length: TILE }, (_, i) => at(rows, px, i)).some(Boolean));
    for (const left of columns(filled, first[0].length)) {
      const cells = drawings.map((rows) =>
        Array.from({ length: TILE * TILE }, (_, i) => at(rows, left + (i % TILE), Math.floor(i / TILE))));
      const { tile, flip } = bank.add(cells);
      sprites.push({ dx: x + left, dy: y + top, tile: bank.first + tile, flip, palette, cells });
    }
  }
  return sprites;
}

/** A drawing that stands on the line of the feet, its middle over the actor's middle. */
function standing(art, palette) {
  const rows = pixels([art].flat()[0]);
  return { art, palette, x: -rows[0].length / 2, y: -rows.length };
}

/** A picture is one drawing, two for its phases, or `{ layers }` with their own places, the nearest first. */
function cutPicture(bank, picture, palette, name) {
  const layers = picture.layers?.map((layer) => ({ palette, ...layer })) ?? [standing(picture, palette)];
  return layers.flatMap((layer) => cutLayer(bank, layer, name));
}

const cutAll = (bank, poses, palette, name) =>
  Object.fromEntries(Object.entries(poses).map(([pose, art]) => [pose, cutPicture(bank, art, palette, `${name} ${pose}`)]));

const STAGE_NAMES = Object.keys(stages);
const herBanks = Array.from({ length: HER_PAGES }, (_, i) => new Bank(`spr-a-tansy, page ${i}`, 0, PAGE));
const common = new Bank("spr-b-common", COMMON_FIRST, PAGE);
const castBanks = STAGE_NAMES.map((_, i) => new Bank(`spr-s${i + 1}-cast`, CAST_FIRST, CAST_TILES, 2));
const bossBanks = STAGE_NAMES.map((_, i) => new Bank(`spr-s${i + 1}-xboss`, CAST_FIRST, CAST_TILES, 2));

const actors = { tansy: {} };
/** The enemies and boss parts of stage 1, 2 and 3, each with the tile numbers of its own stage's sheet. */
export const stageCasts = STAGE_NAMES.map(() => ({}));
const tilesOf = {};
const isArm = ({ name }) => name.startsWith("ARM_");
const cutHers = (page, { name, art, layers }) => {
  actors.tansy[name.toLowerCase()] = cutPicture(herBanks[page], layers ? { layers } : art, HER_PALETTE, `Tansy ${name}`);
};
/** For each page the tile numbers of all arms; they must agree. */
export const armTiles = {};
for (const page of armPages) {
  herPictures.filter(isArm).forEach((picture) => cutHers(page, picture));
  armTiles[page] = herPictures.filter(isArm).flatMap(({ name }) => actors.tansy[name.toLowerCase()].map((s) => `${s.tile}:${s.flip}`)).join();
}
for (const picture of herPictures.filter((p) => !isArm(p))) cutHers(picture.page, picture);
const armedPoses = new Set(armed.map((name) => name.toLowerCase()));

small.forEach((art, i) => {
  const rows = pixels(art, `small sprite ${i}`);
  if (rows.length !== TILE || rows[0].length !== TILE) throw new Error(`small sprite ${i} is not 8 by 8`);
  common.tiles.push([rows.flat()]);
});
STAGE_NAMES.forEach((_, i) => {
  for (const [kind, { poses, stages: where }] of Object.entries(foes)) {
    if (!where.includes(i + 1)) continue;
    const before = castBanks[i].tiles.length;
    const cut = cutAll(castBanks[i], poses, foePalettes[kind], kind);
    actors[kind] ??= cut;
    stageCasts[i][kind] = cut;
    tilesOf[kind] ??= castBanks[i].tiles.length - before;
  }
  for (const [part, { stage, palette, poses }] of Object.entries(bossParts)) {
    if (stage === i + 1) stageCasts[i][part] = actors[part] = cutAll(bossBanks[i], poses, palette, part);
  }
});

/** The small sprites from tile $40 on, in the order of draw.s's and fx.s's numbers: 64 colour numbers each. */
export const smallTiles = common.tiles.map(([tile]) => tile);

/** Every actor and its poses, as the game's own sprites: { dx, dy, tile, flip, palette, cells }. */
export const cast = actors;

/** Tiles used in every bank, and by each enemy in the first stage that has it. */
export const usage = {
  banks: Object.fromEntries(
    [...herBanks, common, ...castBanks, ...bossBanks].map(({ name, tiles, size }) => [name, { used: tiles.length, size }]),
  ),
  foes: tilesOf,
};

/** One actor's sprites on the screen, the nearest first. arm: Tansy's, "arm_fwd" if left out, null for none. */
export function spritesOf(name, { x, feet, pose, arm, left = false }) {
  const poses = actors[name];
  if (!poses) throw new Error(`no actor "${name}"; there are ${Object.keys(actors).join(", ")}`);
  const shown = pose ?? Object.keys(poses).find((key) => !key.startsWith("arm_"));
  const sprites = poses[shown];
  if (!sprites) throw new Error(`${name} has no pose "${pose}"; there are ${Object.keys(poses).join(", ")}`);
  const held = name === "tansy" && armedPoses.has(shown) && arm !== null ? poses[arm ?? "arm_fwd"] : [];
  return [...held, ...sprites].map((s) => ({ ...s, x: left ? x - s.dx - TILE : x + s.dx, y: feet + s.dy, left }));
}

// x: the actor's middle; feet: the line of the surface it stands on. plot(x, y, colour) gets a console colour number.
export function paintActor(plot, name, { palettes, phase = 0, ...at }) {
  for (const s of spritesOf(name, at).reverse()) {
    s.cells[phase % s.cells.length].forEach((value, i) => {
      const px = i % TILE;
      if (value) plot(s.x + (s.left ? TILE - 1 - px : px), s.y + Math.floor(i / TILE), palettes[s.palette][value - 1]);
    });
  }
}

/** The plain shape of whatever paint(plot) draws: rows of 0 and 1. */
export function shapeFrom(paint) {
  const drawn = [];
  paint((x, y) => drawn.push([x, y]));
  const left = Math.min(...drawn.map(([x]) => x));
  const top = Math.min(...drawn.map(([, y]) => y));
  const wide = Math.max(...drawn.map(([x]) => x)) - left + 1;
  const rows = Array.from({ length: Math.max(...drawn.map(([, y]) => y)) - top + 1 }, () => new Array(wide).fill(0));
  for (const [x, y] of drawn) rows[y - top][x - left] = 1;
  return rows;
}

/** The plain shape of an actor, the line of the feet under the last row. */
export const shapeOf = (name, pose, phase = 0) =>
  shapeFrom((plot) => paintActor(plot, name, { x: 0, feet: 0, pose, phase, palettes: stages.terraces.spr }));

/** A machine made of parts, in one of its states. x: its middle; feet: the lowest part's line. */
export function paintBody(plot, name, { state, x, feet, left, ...look }) {
  const { places, states } = bossBodies[name];
  for (const [part, pose] of Object.entries(states[state ?? Object.keys(states)[0]]).reverse()) {
    const [aside, above] = places[part];
    paintActor(plot, part, { ...look, x: left ? x - aside : x + aside, feet: feet - above, pose, left });
  }
}

export class Canvas {
  constructor(wide, high, colour) {
    this.wide = wide;
    this.high = high;
    this.rows = Array.from({ length: high }, () => new Uint8Array(wide).fill(colour));
    this.plot = (x, y, c) => {
      if (this.rows[y] && x >= 0 && x < wide) this.rows[y][x] = c;
    };
  }

  rect(x, y, wide, high, colour) {
    for (let j = 0; j < high; j++) for (let i = 0; i < wide; i++) this.plot(x + i, y + j, colour);
  }

  copy(from, x, y, scale = 1) {
    from.rows.forEach((row, j) => row.forEach((c, i) => this.rect(x + i * scale, y + j * scale, scale, scale, c)));
  }

  save(path) {
    writeIndexed(path, this.rows, SCREEN_RGB);
  }
}

const GREYS = [[0, 0, 0], [85, 85, 85], [170, 170, 170], [255, 255, 255]];
const WIDE = 16;

function saveSheet(name, tiles, kb) {
  const rows = Array.from({ length: (kb * PAGE * TILE) / WIDE }, () => new Uint8Array(WIDE * TILE));
  tiles.forEach((tile, n) => tile.forEach((v, i) => {
    rows[Math.floor(n / WIDE) * TILE + Math.floor(i / TILE)][(n % WIDE) * TILE + (i % TILE)] = v;
  }));
  writeIndexed(join(ROOT, "assets", "chr", `${name}.png`), rows, GREYS);
}

function saveSheets() {
  const her = [];
  herBanks.forEach((bank, page) => bank.tiles.forEach(([tile], i) => { her[page * PAGE + i] = tile; }));
  saveSheet("spr-a-tansy", her, HER_PAGES);
  saveSheet("spr-b-common", common.tiles.map(([tile]) => tile), 1);
  for (const { name, tiles } of [...castBanks, ...bossBanks]) {
    const both = [];
    tiles.forEach((drawings, i) => drawings.forEach((tile, phase) => { both[phase * CAST_TILES + i] = tile; }));
    saveSheet(name, both, 4);
  }
}

const hex = (v) => `$${(v & 0xff).toString(16).padStart(2, "0")}`;
const byteLines = (bytes) => {
  const lines = [];
  for (let at = 0; at < bytes.length; at += 16) lines.push(`    .byte ${bytes.slice(at, at + 16).map(hex).join(",")}`);
  return lines.join("\n");
};

function saveTables() {
  const shared = [{ name: "NONE", page: 0 }, ...herPictures];
  const drawn = (name) => actors.tansy[name.toLowerCase()];
  const label = (name) => (drawn(name) ? `pic_${name.toLowerCase()}` : "pic_none");
  const tables = shared.filter(({ name }) => drawn(name))
    .map(({ name }) => `${label(name)}:\n${byteLines(packPicture(drawn(name), `Tansy ${name}`))}`);
  writeFileSync(
    join(ROOT, "src", "gen_spr.s"),
    `; ${NOTICE}
; Generated by art/make-spr.mjs.
; data/pictures.mjs describes a picture.

.export _pic_shared, _pic_page, _foe_pal

.segment "RODATA"

pic_none:
    .byte 0
${tables.join("\n")}

_pic_shared:
${shared.map(({ name }) => `    .addr ${label(name)}`).join("\n")}

_pic_page:
${byteLines(shared.map(({ page }) => page))}

_foe_pal:
${byteLines(Object.values(foePalettes))}
`,
  );
  writeFileSync(
    join(ROOT, "src", "gen_spr.h"),
    `/* ${NOTICE} */
/* Generated by art/make-spr.mjs. */

#ifndef GEN_SPR_H
#define GEN_SPR_H

${shared.map(({ name }, i) => `#define PIC_${name} ${i}\n`).join("")}
extern const unsigned char *const pic_shared[${shared.length}];
extern const unsigned char pic_page[${shared.length}];
extern const unsigned char foe_pal[${Object.keys(foePalettes).length}];

#endif
`,
  );
}

const LINE_UP = [["tansy", "stand_1"], ["tansy", "run_1"], ["tansy", "run_2"], ["snips"], ["whirr"], ["rolly"]];
const STEP = 32;
const STRIP_HIGH = 44;
const BIG = 5;

function lineUp({ cloth, spr }, list, left = false) {
  const strip = new Canvas(list.length * STEP + 8, STRIP_HIGH, cloth);
  list.forEach(([name, pose], i) => {
    if (cast[name]) paintActor(strip.plot, name, { x: i * STEP + STEP / 2 + 2, feet: STRIP_HIGH - 4, pose, left, palettes: spr });
  });
  return strip;
}

/** Each stage's cloth: the line-up five times larger, and under it at real size, facing right and left. */
function saveLineUp(path, list, sets) {
  const strips = sets.map((stage) => lineUp(stage, list));
  const block = STRIP_HIGH * (BIG + 1);
  const sheet = new Canvas(strips[0].wide * BIG, sets.length * block, 0x30);
  strips.forEach((strip, i) => {
    sheet.rect(0, i * block, sheet.wide, block, sets[i].cloth);
    sheet.copy(strip, 0, i * block, BIG);
    sheet.copy(strip, 0, i * block + STRIP_HIGH * BIG);
    sheet.copy(lineUp(sets[i], list, true), strip.wide, i * block + STRIP_HIGH * BIG);
  });
  sheet.save(path);
}

const CLOSE = 12;

function saveClose(path, names, stage) {
  const strip = lineUp(stage, names.split(",").map((name) => name.split(":")));
  const sheet = new Canvas(strip.wide * CLOSE, strip.high * CLOSE, stage.cloth);
  sheet.copy(strip, 0, 0, CLOSE);
  sheet.save(path);
}

function savePreviews(folder, close) {
  mkdirSync(folder, { recursive: true });
  if (close) saveClose(join(folder, "close.png"), close, stages.terraces);
  saveLineUp(join(folder, "line-up.png"), LINE_UP, Object.values(stages));
  const list = Object.entries(bossParts).flatMap(([name, { poses }]) => Object.keys(poses).map((pose) => [name, pose]));
  if (list.length) saveLineUp(join(folder, "boss-parts.png"), list, [stages.terraces]);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const option = (name) => (args.includes(name) ? args[args.indexOf(name) + 1] : null);
  if (option("--preview")) savePreviews(resolve(option("--preview")), option("--close"));
  if (!args.includes("--no-write")) {
    saveSheets();
    saveTables();
  }
  for (const [name, { used, size }] of Object.entries(usage.banks)) if (used) console.log(`${name}: ${used} of ${size} tiles`);
  for (const [kind, tiles] of Object.entries(usage.foes)) console.log(`  ${kind}: ${tiles} tiles`);
  console.log(args.includes("--no-write") ? "Drew the sprites; no game file written." : "Wrote the sprite sheets, gen_spr.s and gen_spr.h.");
}

#!/usr/bin/env node
// Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
// Writes src/gen_data.s, gen_data.h, gen_data.inc, tune.inc and engine.inc. --check only says whether they are current.

import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { packScreen } from "../tools/pack-screen.mjs";
import { lookOf } from "./looks.mjs";
import { packPicture } from "./pictures.mjs";
import {
  BOSSES, DataError, FIRST_OWN, FOES as FOE_NAMES, MOST_BLOCKS, NAMED, ROWS, SEEDS as SEED_NAMES, checkFirstStage, lastStage, readStage, stageNames,
} from "./stage-file.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const SRC = join(HERE, "..", "src");
const NOTICE = "Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.";
const DEFINE = /^#define[ \t]+(\w+)[ \t]+(0x[0-9a-fA-F]+|\d+)(?:[ \t]*$|[ \t]+\/\*)/gm;

const FLAGS = {
  "-": 0, edges: 0x01, falls: 0x02, armour: 0x20, safe: 0x40, flies: 0x80,
  cuts: 0x04, eats: 0x08, flattens: 0x0c, perches: 0x10, waters: 0x14,
};
const HABITS = ["cuts", "eats", "flattens", "perches", "waters"];
const SHOT_KINDS = { "-": 0, hat: 1, drop: 2, peg: 3, flag: 4, knocked: 5 };
const GROWS = { none: 0, leaf: 1, gourd: 2 };

/* ---- Where each part of a stage lies in work RAM, from stage_block ---- */

const STAGE_BLOCK = 3072;
const HEAD_BYTES = 32;
const PALETTE_BYTES = 32;
const CYCLE_BYTES = 16;
const CYCLE_STEPS = 4;
const BLOCK_TABLES = 6;
const MOST_COLUMNS = 208;
const KIND_SLOTS = 16;
const MOST_PICTURES = 40;
const MOST_PATTERNS = 128;
const MOST_THINGS = 72;
const THING_BYTES = 4;
const THINGS_END = 0xff;
const LEFT_BIT = 0x80;
const HAS_BAND = 1;
const FIRST_PART = FOE_NAMES.length;

const at = { SB_PAL: HEAD_BYTES, SB_CYCLES: HEAD_BYTES + PALETTE_BYTES };
at.SB_TL = at.SB_CYCLES + 2 * CYCLE_BYTES;
["SB_TR", "SB_BL", "SB_BR", "SB_PROP", "SB_ACT", "SB_COLS"].forEach((name, i) => {
  at[name] = at.SB_TL + (i + 1) * MOST_BLOCKS;
});
at.SB_KINDS = at.SB_COLS + MOST_COLUMNS;
at.SB_PIC_LO = at.SB_KINDS + KIND_SLOTS;
at.SB_PIC_HI = at.SB_PIC_LO + MOST_PICTURES;
at.SB_PATTERNS = at.SB_PIC_HI + MOST_PICTURES;

const LAYOUT = {
  ...at,
  SB_BLOCKS: MOST_BLOCKS, SB_TABLES: BLOCK_TABLES, SB_CYCLE: CYCLE_BYTES,
  SH_BLOCKS: 20, SH_NAMED: 21, SH_FLAGS: 25, SH_THINGS: 26, SH_BAND: 28, SH_END: 30, SHF_BAND: HAS_BAND,
  FOE_PART: FIRST_PART,
  ...Object.fromEntries(NAMED.map((name, i) => [`NB_${name.toUpperCase()}`, i])),
};

const fail = (message) => {
  throw new DataError(message);
};

/* ---- The tables of enemies, seeds and bosses ---- */

function limited(value, most, where) {
  if (!Number.isInteger(value) || value < 0 || value > most) fail(`${where}: ${value} is not a whole number from 0 to ${most}`);
  return value;
}

function number(text, where) {
  if (!/^\d+(\.\d+)?$/.test(text)) fail(`${where}: "${text}" is not a number`);
  return Number(text);
}

function named(table) {
  return (text, where) => {
    if (!Object.hasOwn(table, text)) fail(`${where}: "${text}" is not one of ${Object.keys(table).join(" ")}`);
    return [table[text]];
  };
}

function flags(text, where) {
  const words = text.split(",");
  if (words.filter((word) => HABITS.includes(word)).length > 1) fail(`${where}: "${text}" has more than one habit`);
  return [words.reduce((sum, word) => sum | named(FLAGS)(word, where)[0], 0)];
}

const scaled = (factor) => (text, where) => [limited(Math.round(number(text, where) * factor), 255, where)];
const signed = (text, where) => [limited(Math.round(number(text, where) * 16), 127, where)];
const byte = scaled(1);
const exact = (factor) => (text, where) => {
  const value = number(text, where) / factor;
  if (!Number.isInteger(value)) fail(`${where}: ${text} is not a multiple of ${factor}`);
  return [limited(value, 255, where)];
};
const pair = (value, where) => [limited(value, 0xffff, where) & 0xff, value >> 8];
const word = (text, where) => pair(number(text, where), where);
const speed = (text, where) => pair(Math.round(number(text, where) * 256), where);
const tens = (text, where) => pair(number(text, where) / 10, where);

const FOES = [byte, byte, byte, speed, exact(10), exact(8), flags, byte, byte, named(SHOT_KINDS), signed];
const SEEDS = [byte, signed, signed, scaled(256), byte, byte, byte, named(GROWS), word, speed];
const BOSS_FIELDS = [byte, byte, byte, speed, speed, byte, byte, byte, byte, byte, byte, byte, byte, signed, tens];

/** Reads a table file and turns it on its side: every row's first byte, then every row's second, and so on. */
function sideways(file, layout, rows) {
  const lines = readFileSync(join(HERE, file), "utf8")
    .split("\n")
    .map((line, i) => ({ text: line.replace(/#.*/, "").trim(), where: `${file} line ${i + 1}` }))
    .filter(({ text }) => text);
  if (lines.length !== rows.length) fail(`${file} has ${lines.length} rows; engine.h numbers ${rows.length}`);
  const table = lines.map(({ text, where }, i) => {
    const [name, ...fields] = text.split(/\s+/);
    if (name !== rows[i]) fail(`${where}: this row is ${name}; engine.h has ${rows[i]} there`);
    if (fields.length !== layout.length) fail(`${where}: ${name} has ${fields.length} values, not ${layout.length}`);
    return fields.flatMap((field, n) => layout[n](field, `${where}: ${name}`));
  });
  return table[0].flatMap((_, n) => table.map((row) => row[n]));
}

/* ---- Text for the assembler ---- */

const hex = (b) => (typeof b === "number" ? `$${(b & 0xff).toString(16).padStart(2, "0")}` : b);

function bytes(list, wide = 16) {
  const lines = [];
  for (let from = 0; from < list.length; from += wide) lines.push(`    .byte ${list.slice(from, from + wide).map(hex).join(",")}`);
  return lines.join("\n");
}

function constants(...headers) {
  const seen = new Set();
  const lines = headers.flatMap((header) =>
    [...readFileSync(join(SRC, header), "utf8").matchAll(DEFINE)].map(([, name, value]) => {
      if (seen.has(name)) fail(`${name} is defined twice in ${headers.join(" and ")}`);
      seen.add(name);
      return `${name} = ${value.replace(/^0x/, "$")}\n`;
    }),
  );
  return `; ${NOTICE}\n; Generated by data/make-data.mjs from ${headers.join(" and ")}.\n\n${lines.join("")}`;
}

/* ---- One stage or arena as the bytes stage_load() copies ---- */

function columnList({ grid, long }, where) {
  const patterns = [];
  const known = new Map();
  const list = Array.from({ length: long }, (_, col) => {
    const pattern = grid.map((row) => row[col].number);
    const key = pattern.join(",");
    if (!known.has(key)) {
      known.set(key, patterns.length);
      patterns.push(pattern);
    }
    return known.get(key);
  });
  if (patterns.length > MOST_PATTERNS) fail(`${where} has ${patterns.length} different columns; ${MOST_PATTERNS} fit. Repeat some`);
  return { list, patterns };
}

function castPictures(drawings, slots, where) {
  const first = new Array(KIND_SLOTS).fill(0);
  const pictures = [];
  for (const [name, slot] of slots) {
    if (!drawings[name]) fail(`${where}: ${name} is used here, but it has no drawing`);
    first[slot] = pictures.length;
    for (const [pose, parts] of Object.entries(drawings[name])) pictures.push(packPicture(parts, `${name} ${pose}`));
  }
  if (pictures.length > MOST_PICTURES) fail(`${where}: ${pictures.length} pictures; ${MOST_PICTURES} fit`);
  return { first, pictures };
}

function cycleBytes(cycle) {
  if (!cycle) return new Array(CYCLE_BYTES).fill(0);
  if (cycle.steps.length !== CYCLE_STEPS) fail(`a palette cycle has ${CYCLE_STEPS} steps`);
  return [cycle.at, CYCLE_STEPS, cycle.rate, cycle.on ? 1 : 0, ...cycle.steps.flat()];
}

function ramBlock({ stage, blocks, map, things, song, band, palette, cycles, chr, drawings, slots, what }) {
  const { file, head } = stage;
  const where = `${file}: [${what}]`;
  if (things.length > MOST_THINGS) fail(`${where} has ${things.length} things; ${MOST_THINGS} fit`);
  const { list, patterns } = columnList(map, where);
  const { first, pictures } = castPictures(drawings, slots, where);

  const thingsAt = LAYOUT.SB_PATTERNS + patterns.length * ROWS;
  const bandAt = thingsAt + things.length * THING_BYTES + 1;
  const picturesAt = bandAt + (band?.length ?? 0);
  const places = [];
  let end = picturesAt;
  for (const picture of pictures) {
    places.push(end);
    end += picture.length;
  }
  if (end > STAGE_BLOCK) {
    fail(`${where} needs ${end} bytes of work RAM; there are ${STAGE_BLOCK}. Its ${patterns.length} different columns take ${patterns.length * ROWS}, its pictures ${end - picturesAt}`);
  }
  const pointers = (part) => Array.from({ length: MOST_PICTURES }, (_, i) => (i < places.length ? `${part}(_stage_block+${places[i]})` : 0));

  const [push, blowing, calm] = head.wind;
  const header = [
    map.long, head.gate, head.checkpoints[0] ?? 0, head.checkpoints[1] ?? 0,
    `SONG_${song}`, BOSSES.indexOf(head.arena), stage.beds, head.roof.roof ? 1 : 0,
    ...pair(head.par, where), ...pair(push & 0xffff, where), ...pair(blowing, where), ...pair(calm, where),
    ...chr,
    blocks.length, ...NAMED.map((alias) => blocks.find((block) => block.alias === alias)?.number ?? 0), band ? HAS_BAND : 0,
    ...[thingsAt, bandAt, end].flatMap((place) => pair(place, where)),
  ];
  if (header.length !== HEAD_BYTES) fail(`the header came out as ${header.length} bytes`);

  const sections = [
    ["header", header],
    ["palettes", palette],
    ["palette cycles", cycles.flatMap(cycleBytes)],
    ...["left top", "right top", "left bottom", "right bottom"].map((corner, i) => [`tiles, ${corner}`, blocks.map(({ tiles }) => tiles[i])]),
    ["properties", blocks.map(({ property }) => property)],
    ["what the blocks do", blocks.map(({ act }) => act)],
    ["columns", list],
    ["first picture of each kind", first],
    ["pictures, low", pointers("<")],
    ["pictures, high", pointers(">")],
    ["different columns", patterns.flat()],
    ["things", [...things.flatMap((t) => [t.col, t.row | (t.left ? LEFT_BIT : 0), t.kind, t.option]), THINGS_END]],
    ["band", band ?? []],
    ["pictures", pictures.flat()],
  ].filter(([, part]) => part.length);
  const size = sections.reduce((sum, [, part]) => sum + part.length, 0);
  return { sections, size, end, patterns: patterns.length, pictures: end - picturesAt };
}

/* ---- Everything a stage puts into the data banks ---- */

const COLS = 64;
const HALF = COLS / 2;
const SQUARE_ROWS = 15;

function packHalf({ names, attrs }, right) {
  const left = right ? HALF : 0;
  const tiles = Array.from({ length: 30 }, (_, row) => [...names.slice(row * COLS + left, row * COLS + left + HALF)]).flat();
  const colour = (row, col) => (row < SQUARE_ROWS ? attrs[row * HALF + left / 2 + col] : 0);
  const colours = Array.from({ length: 64 }, (_, i) => {
    const [row, col] = [(i >> 3) * 2, (i & 7) * 2];
    return colour(row, col) | (colour(row, col + 1) << 2) | (colour(row + 1, col) << 4) | (colour(row + 1, col + 1) << 6);
  });
  return packScreen([...tiles, ...colours]);
}

function screens(label, base) {
  const [left, right] = [packHalf(base, false), packHalf(base, true)];
  const same = left.join() === right.join();
  const item = (name, packed) => ({ label: name, size: packed.length, sections: [["packed screen", packed]] });
  return {
    labels: [`${label}_left`, `${label}_${same ? "left" : "right"}`],
    items: [item(`${label}_left`, left), ...(same ? [] : [item(`${label}_right`, right)])],
  };
}

const slotsOf = (things) => [...new Set(things.filter(({ foe }) => foe).map(({ kind }) => kind))].map((kind) => [FOE_NAMES[kind], kind]);

function convert(stage, look) {
  const { id, head } = stage;
  const { chr, cycles } = look;
  const parts = Object.keys(look.parts);
  if (parts.length > KIND_SLOTS - FIRST_PART) fail(`${stage.file}: the boss has ${parts.length} kinds of parts; ${KIND_SLOTS - FIRST_PART} fit`);
  const play = ramBlock({
    stage, blocks: stage.blocks, cycles, what: "map", map: stage.map, things: stage.things, song: head.song, palette: look.palette,
    chr: [chr.still, chr.far, chr.play, chr.cast], drawings: look.cast, slots: slotsOf(stage.things),
  });
  const room = ramBlock({
    stage, blocks: stage.roomBlocks, cycles, what: "arena", map: stage.room, things: stage.roomThings, song: head.arena === "carriage" ? "BARON" : "BOSS",
    palette: look.roomPalette, chr: [chr.room, chr.far, chr.xboss, chr.parts], drawings: { ...look.cast, ...look.parts },
    slots: [...slotsOf(stage.roomThings), ...parts.map((name, i) => [name, FIRST_PART + i])],
    band: stage.band?.grid.flat().map((block) => block.number),
  });
  const base = screens(`${id}_base`, look.base);
  const roomBase = look.roomBase === look.base ? { labels: base.labels, items: [] } : screens(`${id}_room_base`, look.roomBase);
  return {
    stage, look, play, room,
    items: [{ label: `${id}_play`, ...play }, { label: `${id}_room`, ...room }, ...base.items, ...roomBase.items],
    entries: [[`${id}_play`, ...base.labels], [`${id}_room`, ...roomBase.labels]],
  };
}

// The rooms beside the songs, the cards' pictures and the code that waits for work RAM, by the sizes in the map file.
// Bank 1 keeps 7,168 bytes for the pieces of stages 2 and 3. Bank 4 is at home and is used when the others are full.
const BANKS = [{ bank: 0, room: 8192 }, { bank: 3, room: 3328 }, { bank: 1, room: 1024 }, { bank: 2, room: 440 }, { bank: 4, room: 1024 }];
const HOME = 4;

function pack(items) {
  const banks = BANKS.map((bank) => ({ ...bank, items: [], used: 0 }));
  const bankOf = new Map();
  for (const item of [...items].sort((a, b) => b.size - a.size)) {
    const bank = banks.find(({ used, room }) => used + item.size <= room);
    if (!bank) fail(`the data banks are full: ${item.label} needs ${item.size} bytes`);
    bank.items.push(item);
    bank.used += item.size;
    bankOf.set(item.label, bank.bank);
  }
  return { banks: banks.filter(({ used }) => used), bankOf };
}

function dataSource(stages, { banks, bankOf }) {
  const segments = banks.map(({ bank, items }) => {
    const text = items.map(({ label, sections }) => `${label}:\n${sections.map(([what, part]) => `    ; ${what}\n${bytes(part)}`).join("\n")}`);
    return `.segment "${bank === HOME ? "RODATA" : `FAR${bank}`}"\n\n${text.join("\n\n")}\n`;
  });
  const entries = stages.flatMap(({ look, entries: list }) => list.map((labels) => `    .addr ${labels.join(", ")}
    .byte ${labels.map((label) => bankOf.get(label)).join(", ")}, ${look.chr.common}`));
  return `; ${NOTICE}
; Generated by data/make-data.mjs.

.include "engine.inc"
.include "chr.inc"

.export _foe_tab, _seed_tab, _boss_tab, _load_tab
.import _stage_block

.segment "RODATA"

_load_tab:
${entries.join("\n")}

.segment "XDATA"

_foe_tab:
${bytes(sideways("foes.txt", FOES, FOE_NAMES), FOE_NAMES.length)}
_seed_tab:
${bytes(sideways("seeds.txt", SEEDS, SEED_NAMES), SEED_NAMES.length)}
_boss_tab:
${bytes(sideways("bosses.txt", BOSS_FIELDS, BOSSES), BOSSES.length)}

${segments.join("\n")}`;
}

function poseNumbers(stages) {
  const poses = new Map();
  for (const { look } of stages) {
    for (const [kind, list] of Object.entries({ ...look.cast, ...look.parts })) {
      Object.keys(list).forEach((pose, i) => {
        const name = `POSE_${kind}_${pose}`.toUpperCase().replaceAll("-", "_");
        if ((poses.get(name) ?? i) !== i) fail(`${name} has another number in another stage`);
        poses.set(name, i);
      });
    }
  }
  return [...poses];
}

function dataHeader(names, stages) {
  const define = ([name, value]) => `#define ${name} ${value}\n`;
  return `/* ${NOTICE} */
/* Generated by data/make-data.mjs. */

#ifndef GEN_DATA_H
#define GEN_DATA_H

#define STAGES ${names.length}
#define LAST_STAGE ${names.indexOf(lastStage())}
${names.map((name, i) => define([`STAGE_${name.toUpperCase()}`, i])).join("")}
/* Where the parts of stage_block lie, and the engine's part of its header */
${Object.entries(LAYOUT).map(define).join("")}
/* foe_kind of the parts of a boss, and foe_pic: the pose, counted within the kind */
${stages.flatMap(({ look }) => Object.keys(look.parts).map((name, i) => define([`PART_${name.toUpperCase()}`, FIRST_PART + i]))).join("")}
${poseNumbers(stages).map(define).join("")}
/* For each stage, how to load it and how to load its arena */
struct load_entry {
    const unsigned char *block, *left, *right;
    unsigned char block_bank, left_bank, right_bank, chr_common;
};
extern const struct load_entry load_tab[2 * STAGES];

#endif
`;
}

const layoutInclude = () =>
  `; ${NOTICE}\n; Generated by data/make-data.mjs.\n\n${Object.entries(LAYOUT).map(([name, value]) => `${name} = ${value}\n`).join("")}`;

async function main() {
  const args = process.argv.slice(2);
  if (args.length > 1 || (args.length === 1 && args[0] !== "--check")) fail("usage: make-data.mjs [--check]");
  const names = stageNames();
  const stages = [];
  for (const name of names) {
    const stage = readStage(name);
    const look = await lookOf(name);
    if (stages.length === 0) checkFirstStage(stage, look.foePalettes);
    stages.push(convert(stage, look));
  }
  const packed = pack(stages.flatMap(({ items }) => items));
  const outputs = {
    "gen_data.h": dataHeader(names, stages),
    "gen_data.inc": layoutInclude(),
    "gen_data.s": dataSource(stages, packed),
    "tune.inc": constants("tune.h"),
    "engine.inc": constants("engine.h", "sound.h"),
  };
  for (const { stage, play, room } of stages) {
    const own = stage.blocks.length - FIRST_OWN;
    console.log(`${stage.id}: ${stage.map.long} columns, ${play.patterns} different; ${own} blocks, ${stage.things.length} things, ${stage.beds} beds`);
    console.log(`  work RAM ${play.end} of ${STAGE_BLOCK} bytes (pictures ${play.pictures}), arena ${room.end}; cartridge ${play.size} and ${room.size}`);
    for (const note of stage.notes) console.log(`  note: ${note}`);
  }
  console.log(`Data banks: ${packed.banks.map(({ bank, used, room }) => `${bank === HOME ? "home" : `FAR${bank}`} ${used} of ${room}`).join(", ")}`);
  const beds = stages.reduce((sum, { stage }) => sum + stage.beds, 0);
  const wanted = Number(/^#define BEDS_IN_ALL +(\d+)/m.exec(readFileSync(join(SRC, "tune.h"), "utf8"))?.[1]);
  if (beds !== wanted) console.log(`Note: the stages have ${beds} beds in all, and BEDS_IN_ALL in src/tune.h says ${wanted}`);

  const old = Object.keys(outputs).filter((file) => !existsSync(join(SRC, file)) || readFileSync(join(SRC, file), "utf8") !== outputs[file]);
  if (args.length) {
    if (old.length) fail(`out of date: ${old.join(", ")}. Run data/make-data.mjs`);
    console.log("The generated data files are up to date.");
    return;
  }
  for (const file of old) writeFileSync(join(SRC, file), outputs[file]);
  console.log(old.length ? `Wrote ${old.join(", ")}.` : "Nothing changed.");
}

try {
  await main();
} catch (e) {
  if (!(e instanceof DataError)) throw e;
  console.error(`make-data: ${e.message}`);
  process.exit(1);
}

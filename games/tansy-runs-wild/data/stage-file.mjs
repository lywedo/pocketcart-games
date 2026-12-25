// Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
// Reads and checks a stage file for make-data.mjs and reach.mjs. Every error names the file and the line.

import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));

export class DataError extends Error {}

export const ROWS = 8;
export const TOP_LINE = 96;
export const BLOCK = 16;
export const FIRST_OWN = 16;
export const MOST_BLOCKS = 96;
const LONGEST = 208;
const SHORTEST = 32;
const ROOM_WIDE = 16;
const BAND = { wide: 8, high: 5 };
const LOWEST_SOFT_ROW = 4;

export const KINDS = { air: 0, solid: 1, oneway: 2, hurts: 3, water: 4, bed: 5, plant: 6, line: 7, sheet: 7, crack: 7, check: 7, gate: 7, sag: 7 };
const SUBS = { line: 0, sheet: 1, crack: 2, check: 3, gate: 4, sag: 5 };
const SOFT = 0x20;
const BREAKS = 0x80;

// The two low bits are how far the block's top lies below the row's, in steps of 4 lines.
export const ACT = { solid: 0x80, oneway: 0x40, soft: 0x20, hurts: 0x10, water: 0x08, mark: 0x04, sag: 1, bud: 2 };

// The order is the BL_ numbers of engine.h. Tile files use the long name or the short character.
export const COMMON = [
  ["air", "air", "."],
  ["leaf-l-opening", "plant"], ["leaf-l", "plant", "("], ["leaf-l-droop", "plant"],
  ["leaf-r-opening", "plant"], ["leaf-r", "plant", ")"], ["leaf-r-droop", "plant"],
  ["bud-opening", "plant"], ["bud", "plant"], ["bud-droop", "plant"],
  ["gourd-l", "plant"], ["gourd-r", "plant"],
  ["bed", "bed", "o"], ["bloom", "bed", "O"],
  ["check", "check"], ["check-on", "check"],
];
const BUDS = ["bud-opening", "bud", "bud-droop"];
const CHECKPOINT = COMMON.findIndex(([name]) => name === "check");

// The order is the NB_ numbers that make-data.mjs writes to gen_data.h.
export const NAMED = ["crate", "crack", "sag", "awake"];

export const FOES = "none snips nibs rolly whirr magpie tom huff drencher edger clip kite".split(" ");
export const SEEDS = "millet mustard gourd dandelion".split(" ");
export const BOSSES = "flatfoot kite carriage baron".split(" ");
const MACHINES = ["flatfoot", "carriage"];
const OBJECTS = { crate: 16, berry: 17, cup: 18, ribbon: 19, tin: 20, statue: 21, quilt: 22, bud: 23, leaf: 24, gust: 25 };
const SIDES = { right: 0, left: 1 };
const TINS = { mustard: 1, gourd: 2, dandelion: 3 };
const CRATES = { ...TINS, berry: 4 };
const PLATFORM = "kite";

const MOST_AWAKE = 5;
const AWAKE_SPAN = 20;
const CLOSE_BLOCKS = 5;
const MOST_ON_A_LINE = 5;
const NARROW = ["snips", "edger"];

const lines = (path) => readFileSync(path, "utf8").replace(/\r/g, "").split("\n");
const shown = (path) => path.slice(path.lastIndexOf("/", path.lastIndexOf("/") - 1) + 1);

function readParts(path) {
  if (!existsSync(path)) throw new DataError(`${shown(path)} is missing`);
  const file = shown(path);
  const top = [];
  const parts = new Map();
  let here = top;
  lines(path).forEach((text, i) => {
    const line = i + 1;
    const name = /^\[([a-z-]+)\]\s*$/.exec(text)?.[1];
    if (name) {
      if (parts.has(name)) throw new DataError(`${file} line ${line}: there is a second [${name}]`);
      here = [];
      parts.set(name, here);
    } else if (here !== top || (text.trim() && !text.startsWith("#"))) here.push({ text: text.trimEnd(), line });
  });
  for (const part of parts.values()) while (part.length && !part.at(-1).text) part.pop();
  return { file, top, parts };
}

const filled = (part = []) => part.filter(({ text }) => text.trim());

function propertyOf(kind, { soft = false, breaks = false }, palette) {
  const base = palette | (KINDS[kind] << 2);
  if (kind in SUBS) return base | (SUBS[kind] << 5);
  return base | (soft ? SOFT : 0) | (breaks ? BREAKS : 0);
}

function actOf(name, kind, { soft = false, breaks = false }) {
  if (kind === "solid" || kind === "crack") return ACT.solid | (soft || kind === "crack" ? ACT.soft : 0) | (breaks ? ACT.mark : 0);
  if (kind === "oneway" || kind === "line") return ACT.oneway;
  if (kind === "sag") return ACT.oneway | ACT.sag;
  if (kind === "plant") return ACT.oneway | (BUDS.includes(name) ? ACT.bud : 0);
  if (kind === "hurts") return ACT.hurts;
  if (kind === "water") return ACT.water;
  if (kind === "bed" && soft) return ACT.mark;
  return 0;
}

function readBlockLines(part, file, into) {
  for (const { text, line } of filled(part)) {
    const [char, kind, flags = "-"] = text.trim().split(/\s+/);
    const where = `${file} line ${line}`;
    if ([...char].length !== 1) throw new DataError(`${where}: a block is one character, not "${char}"`);
    if (COMMON.some(([, , short]) => short === char)) throw new DataError(`${where}: ${char} is the same in every stage; it cannot be changed`);
    if (into.has(char)) throw new DataError(`${where}: the block ${char} is already described at ${into.get(char).where}`);
    if (!Object.hasOwn(KINDS, kind) || kind === "plant") throw new DataError(`${where}: "${kind}" is not a kind of block`);
    const block = { char, name: char, kind, soft: false, breaks: false, alias: null, where };
    for (const flag of flags === "-" ? [] : flags.split(",")) {
      const alias = /^name:([a-z]+)$/.exec(flag)?.[1];
      if (flag === "soft") block.soft = true;
      else if (flag === "break") block.breaks = true;
      else if (alias && NAMED.includes(alias)) block.alias = alias;
      else throw new DataError(`${where}: "${flag}" is not a flag; there are soft, break and ${NAMED.map((n) => `name:${n}`).join(", ")}`);
    }
    into.set(char, block);
  }
}

const tileParts = (stage) => readParts(join(HERE, "..", "art", `tiles-${stage}.txt`));

function readLooks(stage, name) {
  const { file, parts } = tileParts(stage);
  const looks = new Map();
  if (!parts.has(name)) throw new DataError(`${file}: there is no part [${name}]`);
  for (const { text, line } of filled(parts.get(name))) {
    const [name, palette, ...tiles] = text.trim().split(/\s+/);
    const where = `${file} line ${line}`;
    if (looks.has(name)) throw new DataError(`${where}: ${name} already has a picture at ${looks.get(name).where}`);
    if (!/^[0-3]$/.test(palette ?? "")) throw new DataError(`${where}: the palette is "${palette}", not 0 to 3`);
    if (tiles.length !== 4 || !tiles.every((t) => /^[0-9A-Fa-f]{2}$/.test(t))) throw new DataError(`${where}: ${name} needs four tiles of two hexadecimal digits`);
    looks.set(name, { palette: Number(palette), tiles: tiles.map((t) => parseInt(t, 16)), where });
  }
  return { looks, file };
}

function blocksOf(stage, own, notes, arena = false) {
  const part = arena ? `${stage}-arena` : stage;
  const shared = readParts(join(HERE, "blocks.txt"));
  const described = new Map();
  readBlockLines(shared.parts.get(part), shared.file, described);
  readBlockLines(own.parts.get(arena ? "arena-blocks" : "blocks"), own.file, described);
  const { looks, file } = readLooks(stage, part);

  const blocks = COMMON.map(([name, kind, char], number) => {
    const look = looks.get(name) ?? looks.get(char);
    const like = { opening: name.replace("-opening", ""), droop: name.replace("-droop", "") };
    const near = Object.values(like).filter((n) => n !== name).map((n) => looks.get(n) ?? looks.get(COMMON.find(([c]) => c === n)?.[2])).find(Boolean);
    if (!look && number) notes.push(`[${part}] of ${file} has no picture for ${name}; ${near ? "it looks like the open one" : "it is invisible"}`);
    const { palette, tiles } = look ?? near ?? { palette: 1, tiles: [0, 0, 0, 0] };
    const flags = { soft: name === "bed" };
    return { number, char, name, kind, ...flags, palette, tiles, property: propertyOf(kind, flags, palette), act: actOf(name, kind, flags) };
  });
  const isCommon = (name) => COMMON.some(([long, , short]) => long === name || short === name);
  for (const [name, { where }] of looks) {
    if (!isCommon(name) && !described.has(name)) throw new DataError(`${where}: ${name} has a picture, but neither data/blocks.txt nor ${own.file} says what it is`);
  }
  for (const block of described.values()) {
    const look = looks.get(block.char);
    if (!look) throw new DataError(`${block.where}: ${block.char} has no picture in ${file}`);
    blocks.push({
      number: blocks.length, ...block, palette: look.palette, tiles: look.tiles,
      property: propertyOf(block.kind, block, look.palette), act: actOf(block.char, block.kind, block),
    });
  }
  if (blocks.length > MOST_BLOCKS) throw new DataError(`${file}: ${blocks.length - FIRST_OWN} blocks; a stage holds ${MOST_BLOCKS - FIRST_OWN}`);
  return blocks;
}

function readMap(part, name, file, blocks, { high, wide }) {
  const rows = part ?? [];
  if (rows.length !== high) throw new DataError(`${file} line ${rows.at(-1)?.line ?? 0}: [${name}] has ${rows.length} lines, not ${high}`);
  const long = wide ?? rows[0].text.length;
  const byChar = new Map(blocks.filter(({ char }) => char).map((block) => [block.char, block]));
  const grid = rows.map(({ text, line }) => {
    if (text.length !== long) throw new DataError(`${file} line ${line}: this line of [${name}] has ${text.length} characters, not ${long}`);
    return [...text].map((char, col) => {
      const block = byChar.get(char);
      if (!block) throw new DataError(`${file} line ${line}, column ${col}: the block "${char}" is not known`);
      return block;
    });
  });
  return { grid, long, lineOf: (row) => rows[row].line };
}

export const isSolid = (block) => (block.act & ACT.solid) !== 0;
const holdsFeet = (block) => (block.act & (ACT.solid | ACT.oneway)) !== 0;

export function surface(grid, col) {
  return grid.findIndex((row) => isSolid(row[col]));
}

function checkSurfaces({ grid, long, lineOf }, file, { arena = false } = {}) {
  for (let row = 0; row < grid.length; row++) {
    for (let col = 0; col < long; col++) {
      const block = grid[row][col];
      if (row === 0 && !arena && holdsFeet(block)) throw new DataError(`${file} line ${lineOf(row)}, column ${col}: a surface above line 112. Nobody may stand on r1`);
      if (!isSolid(block) || !block.soft || block.breaks || row >= LOWEST_SOFT_ROW || row === 0) continue;
      if (!isSolid(grid[row - 1][col])) {
        throw new DataError(`${file} line ${lineOf(row)}, column ${col}: soft ground that faces up in r${row + 1}. It must be in r5 or lower, or a bud throws her out of the picture; put a hard block on top`);
      }
    }
  }
}

function placeCrates(things, { grid }, blocks) {
  const crate = blocks.find(({ alias }) => alias === "crate");
  for (const { name, where, row, col } of things) {
    if (name !== "crate") continue;
    if (!crate) throw new DataError(`${where}: a crate needs a block with the flag name:crate`);
    grid[row][col] = crate;
  }
}

function readThings(part, file, map, { arena = false } = {}) {
  const things = filled(part).map(({ text, line }) => {
    const where = `${file} line ${line}`;
    const [colText, rowText, kind, option = null, ...rest] = text.trim().split(/\s+/);
    const [col, row] = [Number(colText), Number(rowText)];
    if (!Number.isInteger(col) || col < 0 || col >= map.long) throw new DataError(`${where}: column "${colText}" is outside the map, 0 to ${map.long - 1}`);
    if (!Number.isInteger(row) || row < 1 || row > ROWS) throw new DataError(`${where}: row "${rowText}" is not 1 to 8`);
    if (rest.length) throw new DataError(`${where}: "${rest.join(" ")}" is too much; a thing has a column, a row, a kind and one option`);
    const foe = FOES.indexOf(kind);
    const oneOf = (table, what) => {
      if (!Object.hasOwn(table, option ?? "")) throw new DataError(`${where}: ${kind} needs ${what}: ${Object.keys(table).join(", ")}`);
      return table[option];
    };
    const thing = { col, row: row - 1, name: kind, where, left: false, option: 0, foe: foe > 0 };
    if (foe > 0) {
      thing.kind = foe;
      if (kind === "magpie") Object.assign(thing, { left: true, option: option === null ? 0 : oneOf(TINS, "the tin it carries") });
      else if (kind === PLATFORM) {
        if (!/^\d+$/.test(option ?? "") || Number(option) > 15) throw new DataError(`${where}: kite needs its travel in blocks, 0 to 15`);
        thing.option = Number(option);
      } else thing.left = option === null ? true : oneOf(SIDES, "a side") === SIDES.left;
    } else if (Object.hasOwn(OBJECTS, kind ?? "")) {
      thing.kind = OBJECTS[kind];
      if (kind === "crate") thing.option = oneOf(CRATES, "what is in it");
      else if (kind === "tin") thing.option = oneOf(TINS, "a seed");
      else if (kind === "leaf") thing.option = oneOf({ left: 0, right: 1 }, "the side its wall is on");
      else if (kind === "gust") thing.option = oneOf({ off: 0, right: 1, left: 2 }, "the way it blows from here on");
      else if (option !== null) throw new DataError(`${where}: ${kind} takes no option`);
    } else throw new DataError(`${where}: "${kind}" is not a thing. There are ${[...FOES.slice(1), ...Object.keys(OBJECTS)].join(", ")}`);
    if (isSolid(map.grid[row - 1][col])) throw new DataError(`${where}: ${kind} stands inside the block ${map.grid[row - 1][col].char}`);
    return thing;
  });
  things.sort((a, b) => a.col - b.col);
  if (!arena) checkCrowds(things);
  return things;
}

function checkCrowds(things) {
  const foes = things.filter(({ foe, name }) => foe && name !== PLATFORM);
  foes.forEach((one, i) => {
    const near = foes.slice(i).filter(({ col }) => col < one.col + AWAKE_SPAN);
    if (near.length > MOST_AWAKE) throw new DataError(`${near[MOST_AWAKE].where}: the enemy number ${MOST_AWAKE + 1} within ${AWAKE_SPAN} blocks; ${MOST_AWAKE} can be awake`);
    const wide = ({ name }) => (NARROW.includes(name) ? 2 : 3);
    const beside = foes.slice(i + 1).find((other) => other.row === one.row && other.col - one.col < CLOSE_BLOCKS && wide(one) + wide(other) > MOST_ON_A_LINE);
    if (beside) throw new DataError(`${beside.where}: ${beside.name} starts less than 80 pixels from ${one.name} on the same row, and together they are ${wide(one) + wide(beside)} sprites wide; ${MOST_ON_A_LINE} is the most`);
  });
}

export function checkFirstStage(stage, paletteOf) {
  const seen = new Set(stage.things.filter(({ foe, col, name }) => foe && col < 60 && name !== PLATFORM).map(({ kind }) => paletteOf[kind]));
  if (seen.size < 2) throw new DataError(`${stage.file}: the first stage needs enemies of two palettes in its first 60 columns`);
}

const HEAD = {
  name: (v) => /^[A-Z0-9 ]{1,20}$/.test(v) && v,
  par: (v) => /^\d+$/.test(v) && Number(v) < 1000 && Number(v),
  song: (v) => /^[A-Z]+$/.test(v) && v,
  wind: (v) => /^-?\d+ +\d+ +\d+$/.test(v) && v.split(/ +/).map(Number),
  roof: (v) => ["yes", "no"].includes(v) && { roof: v === "yes" },
  checkpoints: (v) => /^(\d+( +\d+)?)?$/.test(v) && v.split(/ +/).filter(Boolean).map(Number),
  gate: (v) => /^\d+$/.test(v) && Number(v),
  arena: (v) => BOSSES.includes(v) && v,
};

function readHead(top, file) {
  const head = {};
  for (const { text, line } of top) {
    const [, key, value] = /^([a-z]+):\s*(.*?)\s*$/.exec(text) ?? [];
    if (!Object.hasOwn(HEAD, key ?? "")) throw new DataError(`${file} line ${line}: expected one of ${Object.keys(HEAD).join(", ")} and a colon`);
    if (key in head) throw new DataError(`${file} line ${line}: ${key} is here twice`);
    const read = HEAD[key](value);
    if (read === false || read === "") throw new DataError(`${file} line ${line}: "${value}" is not a good value for ${key}`);
    head[key] = read;
    head[`${key}Line`] = line;
  }
  const missing = Object.keys(HEAD).filter((key) => !(key in head));
  if (missing.length) throw new DataError(`${file}: ${missing.join(", ")} missing above the first [part]`);
  return head;
}

function checkGates(head, map, file) {
  const { checkpoints, gate } = head;
  const places = [...checkpoints.map((col) => ["checkpoint", col, head.checkpointsLine]), ["boss gate", gate, head.gateLine]];
  let before = 0;
  for (const [what, col, line] of places) {
    const where = `${file} line ${line}`;
    if (col >= map.long) throw new DataError(`${where}: the ${what} at column ${col} is outside the map`);
    if (col <= before) throw new DataError(`${where}: the ${what} at column ${col} is not to the right of the one before it`);
    const row = surface(map.grid, col);
    if (row < 0) throw new DataError(`${where}: the ${what} at column ${col} is over a pit`);
    before = col;
  }
}

export function readStage(name) {
  const own = readParts(join(HERE, `stage-${name}.txt`));
  const { file, parts } = own;
  const notes = [];
  const known = ["blocks", "map", "things", "arena", "arena-blocks", "band", "arena-things"];
  for (const part of parts.keys()) if (!known.includes(part)) throw new DataError(`${file}: there is no part called [${part}]`);
  const head = readHead(own.top, file);
  const blocks = blocksOf(name, own, notes);
  const map = readMap(parts.get("map"), "map", file, blocks, { high: ROWS });
  if (map.long < SHORTEST || map.long > LONGEST) throw new DataError(`${file} line ${map.lineOf(0)}: the map is ${map.long} columns long; ${SHORTEST} to ${LONGEST} fit`);
  checkSurfaces(map, file);
  checkGates(head, map, file);
  const things = readThings(parts.get("things"), file, map);
  placeCrates(things, map, blocks);
  for (const col of head.checkpoints) {
    const row = surface(map.grid, col) - 1;
    if (map.grid[row][col].number === 0) map.grid[row][col] = blocks[CHECKPOINT];
  }

  const roomBlocks = tileParts(name).parts.has(`${name}-arena`) ? blocksOf(name, own, notes, true) : blocks;
  const room = readMap(parts.get("arena"), "arena", file, roomBlocks, { high: ROWS, wide: ROOM_WIDE });
  checkSurfaces(room, file, { arena: true });
  const machine = MACHINES.includes(head.arena);
  let band = null;
  if (machine) {
    for (let row = 0; row < 6; row++) {
      const col = room.grid[row].findIndex(({ number }) => number !== 0);
      if (col >= 0) throw new DataError(`${file} line ${room.lineOf(row)}, column ${col}: in the arena of ${head.arena} r1 to r6 stay empty, because that band moves`);
    }
    band = readMap(parts.get("band"), "band", file, roomBlocks, { high: BAND.high, wide: BAND.wide });
    band.grid.forEach((row, i) => {
      for (const col of [0, BAND.wide - 1]) if (row[col].number) throw new DataError(`${file} line ${band.lineOf(i)}, column ${col}: the outer columns of [band] are the open air beside the machine`);
    });
  } else if (parts.has("band")) throw new DataError(`${file}: only a machine's arena has a [band], and ${head.arena} is none`);
  const roomThings = readThings(parts.get("arena-things"), file, room, { arena: true });
  const boxed = machine && roomThings.find(({ name: kind }) => kind === "crate");
  if (boxed) throw new DataError(`${boxed.where}: a crate would move with the machine's band; put the tin itself there`);
  placeCrates(roomThings, room, roomBlocks);
  const beds = map.grid.flat().filter(({ kind, soft }) => kind === "bed" && soft).length;
  return { id: name, file, head, blocks, roomBlocks, map, things, room, band, roomThings, beds, notes };
}

function readGame() {
  const { file, top } = readParts(join(HERE, "game.txt"));
  const listed = (key) => (top.map(({ text }) => text.match(/^([a-z]+):(.*)$/)).find((found) => found?.[1] === key)?.[2] ?? "").split(/\s+/).filter(Boolean);
  const names = listed("stages");
  if (!names.length) throw new DataError(`${file} needs a line "stages: ..." with at least one stage`);
  for (const name of names) if (!/^[a-z0-9]+$/.test(name)) throw new DataError(`${file}: "${name}" is not a stage's name; use small letters`);
  const [last = names.at(-1)] = listed("last");
  if (!names.includes(last)) throw new DataError(`${file}: the last stage "${last}" is not in the line of stages`);
  return { names, last };
}

export const stageNames = () => readGame().names;

/** The last finished stage; the ending follows it. */
export const lastStage = () => readGame().last;

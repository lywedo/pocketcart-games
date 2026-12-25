#!/usr/bin/env node
// Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
// Checks levels/*.txt and packs them into src/levels.s; SPEC.md section 7.9 gives both forms.
// Usage: node art/make-levels.mjs [--check] [--draft]   --draft packs while a painting is not finished.

import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");

export const WIDE = 14;
export const HIGH = 12;
export const CELLS = 192;
export const NO_WAY = 255;
export const DISHES = 3;
export const STAGES_IN_DISH = 6;
const STAGES = DISHES * STAGES_IN_DISH;
const NAME_BYTES = 18;
const FARTHEST = 254;
const NONE = 0xff;
const ROW = 16;

export const G = {
  FLOOR: 0, WET: 1, BAKED: 2, CRACKED: 3, BRICK: 4, SLANT_A: 5, SLANT_B: 6, RIGHT: 7, DOWN: 8, LEFT: 9, UP: 10,
  VENT: 11, POT: 12, SHARDS: 13, STAND: 14, KNOB: 15,
};
const LETTERS = {
  ".": G.FLOOR, "#": G.WET, W: G.BAKED, X: G.CRACKED, T: G.BRICK, "/": G.SLANT_A, "\\": G.SLANT_B,
  ">": G.RIGHT, v: G.DOWN, "<": G.LEFT, "^": G.UP, o: G.VENT, p: G.POT, S: G.STAND,
};
export const KINDS = "ABCOMSFK";
const NAMES = ["ant", "beetle", "cricket", "moth", "mouse", "shellback", "frog", "pincer"];
const [ANT, , CRICKET, MOTH, MOUSE, , FROG] = [...KINDS].keys();
const SETS = ["ABCO", "ABCOMS", "ABCOFK", "ABCMSK"];
const FACES = ["right", "down", "left", "up"];
const GLAZES = ["none", "red", "black", "ice", "moon"];
const VENTS = ["none", "together", "rows", "columns"];
export const PAINTS = ["a", "b", "c", "cat"];
const SONGS = { cobalt: 2, celadon: 3, road: 4, cat: 5 };
export const STEP = [1, ROW, -1, -ROW];

const FIRST_WAIT = 60;
const LUMPS_MOST = 5;
const GATES_MOST = 6;
const ENTRIES_MOST = 40;
const GLAZE_POTS_MOST = 2;
const VENTS_MOST = 9;
const STAND_LEAST = 3;
const STAND_MOST = 4;
const SWEEPS_MOST = 8;
const FRAMES_MOST = 1020;
const PAINTED_LEAST = 42;
const CROWD_FRAMES = 60;
const CROWD_MOST = 2;
const CAT_BIG = 2;
const CAT_ANTS = 3;
const MARK_BOXES_APART = 2;

export class LevelError extends Error {}

export const cellAt = (row, col) => row * ROW + col + 1;
export const rowOf = (cell) => cell >> 4;
export const colOf = (cell) => (cell & 15) - 1;
const place = (cell) => `row ${rowOf(cell) + 1}, column ${colOf(cell) + 1}`;
export const inside = (cell) => cell >= 0 && cell < CELLS && (cell & 15) >= 1 && (cell & 15) <= WIDE;
export const beside = (cell) => STEP.map((d) => cell + d).filter(inside);
const around = (cell) => [-17, -16, -15, -1, 1, 15, 16, 17].map((d) => cell + d).filter(inside);
export const EVERY_CELL = Array.from({ length: CELLS }, (_, cell) => cell).filter(inside);

export const stageNumber = (id) => {
  const [dish, stage] = id.split("-").map(Number);
  return (dish - 1) * STAGES_IN_DISH + stage - 1;
};
export const stageId = (n) => `${Math.floor(n / STAGES_IN_DISH) + 1}-${(n % STAGES_IN_DISH) + 1}`;

/** The numbers of src/tune.c that the level checker and the scripted player need. */
export function readTuning(root = ROOT) {
  const text = readFileSync(join(root, "src", "tune.c"), "utf8");
  const numbers = (list) => list.split(",").map((n) => Number(n.trim()));
  const array = (name) => numbers(new RegExp(`${name}\\[[^\\]]*\\] = \\{([^}]*)\\}`).exec(text)[1]);
  const rows = (macro) => [...text.matchAll(new RegExp(`^\\s*${macro}\\(([^)]*)\\)`, "gm"))].map((m) => m[1].split(",").map((p) => p.trim()));
  return {
    stepCost: array("step_cost"),
    heat: rows("HEAT").map(([, speed, gap, shot]) => ({ speed: Number(speed), gap: Number(gap), shot: Number(shot) })),
    foes: rows("FOE").map(([name, hp, speed, wet, baked, cracked, half, points, flags]) => ({
      name, hp: Number(hp), speed: Number(speed), wet: Number(wet), baked: Number(baked), cracked: Number(cracked),
      half: Number(half), points: Number(points), big: flags.includes("MF_BIG"), thief: flags.includes("MF_THIEF"),
    })),
  };
}

/** SPEC.md 7.5: the cost from every cell to the nearest goal, and how many sweeps it took. */
export function distances(field, goals, stepCost) {
  const map = new Uint8Array(CELLS).fill(NO_WAY);
  const fixed = new Set(goals);
  for (const goal of goals) map[goal] = 0;
  let sweeps = 0;
  let changed = true;
  const settle = (cell) => {
    const cost = stepCost[field[cell]];
    if (fixed.has(cell) || cost === NO_WAY) return;
    let low = NO_WAY;
    for (const d of STEP) {
      const to = cell + d;
      if (inside(to) && map[to] < low) low = map[to];
    }
    if (low === NO_WAY) return;
    const sum = Math.min(low + cost, FARTHEST);
    if (sum >= map[cell]) return;
    map[cell] = sum;
    changed = true;
  };
  while (changed) {
    changed = false;
    for (let n = 0; n < HIGH; n++) {
      const row = sweeps & 1 ? HIGH - 1 - n : n;
      for (let col = 0; col < WIDE; col++) settle(cellAt(row, col));
      for (let col = WIDE - 1; col >= 0; col--) settle(cellAt(row, col));
    }
    sweeps++;
  }
  return { map, sweeps };
}

const oneOf = (list, from) => (v, bad) => (list.indexOf(v) >= from ? list.indexOf(v) : bad(`one of ${list.slice(from).join(", ")}`));
const number = (least, most) => (v, bad) => (/^\d$/.test(v) && v >= least && v <= most ? Number(v) : bad(`${least} to ${most}`));
const VALUES = {
  name: (v, bad) => (/^[A-Z0-9 '-]+$/.test(v) && v.length <= NAME_BYTES ? v : bad(`1 to ${NAME_BYTES} capitals`)),
  heat: number(0, 9),
  lumps: number(0, LUMPS_MOST),
  paint: oneOf(PAINTS, 0),
  tone: number(0, 1),
  face: oneOf(FACES, 0),
  glaze: (v, bad) => {
    const list = v.split(/\s+/).map((g) => GLAZES.indexOf(g));
    return list.length <= GLAZE_POTS_MOST && list.every((g) => g > 0) ? list : bad(`one or two of ${GLAZES.slice(1).join(", ")}`);
  },
  vents: oneOf(VENTS, 1),
  song: (v, bad) => SONGS[v] ?? bad(`one of ${Object.keys(SONGS).join(", ")}`),
  cat: number(1, 3),
};
const NEEDED = ["name", "heat", "lumps", "paint", "face", "song"];

function waveEntry(value, bad) {
  const [, letter, gate, frames] = /^(\S)\s+(\d)\s+(\d+)$/.exec(value) ?? bad('a wave line is an enemy letter, a gate and frames, like "wave B 1 0"');
  const kind = KINDS.indexOf(letter);
  if (kind < 0) bad(`"${letter}" is no enemy; the letters are ${[...KINDS].join(" ")}`);
  if (frames % 4 || frames > FRAMES_MOST) bad(`${frames} frames: it must be a multiple of 4, at most ${FRAMES_MOST}`);
  return { kind, gate: Number(gate), frames: Number(frames), last: false };
}

function readMap(stage, rows, bad) {
  stage.rows = rows;
  stage.field = new Uint8Array(CELLS).fill(G.BRICK);
  if (rows.length !== HIGH) bad(`the map has ${rows.length} rows, not ${HIGH}`);
  rows.forEach((line, row) => {
    if (line.length !== WIDE) bad(`row ${row + 1} of the map has ${line.length} letters, not ${WIDE}`);
    [...line].forEach((letter, col) => {
      const cell = cellAt(row, col);
      stage.field[cell] = LETTERS[letter] ?? G.FLOOR;
      if (letter === "S") {
        stage.stand.push(cell);
      } else if (letter === "P") {
        if (stage.pot !== null) bad("the pot P is on the map twice");
        stage.pot = cell;
      } else if (/[1-6]/.test(letter)) {
        if (stage.gates[letter - 1] !== undefined) bad(`gate ${letter} is on the map twice`);
        stage.gates[letter - 1] = cell;
      } else if (LETTERS[letter] === undefined) {
        bad(`unknown letter "${letter}" at ${place(cell)}`);
      }
    });
  });
  if (stage.pot === null) bad("the map has no pot P");
}

/** The text of a stage file as an object. Throws a LevelError in plain words. */
export function parseStage(text, id) {
  const stage = { id, tone: 0, glaze: [], vents: 0, cat: 0, waves: [], gates: [], pot: null, stand: [] };
  const lines = text.split(/\r?\n/).map((line) => line.replace(/;.*$/, "").trim());
  const seen = new Set();
  let at = 0;
  const refuse = (message) => {
    throw new LevelError(`${id}: ${message}`);
  };
  const bad = (message) => refuse(`line ${at}: ${message}`);
  while (at < lines.length && !seen.has("map")) {
    const [, key, value] = /^(\S*)\s*(.*)$/.exec(lines[at++]);
    if (!key) continue;
    if (key === "wave") {
      stage.waves.push(waveEntry(value, bad));
    } else if (key === "next") {
      if (!stage.waves.length || stage.waves.at(-1).last) bad("next stands after the entries of a wave");
      stage.waves.at(-1).last = true;
    } else {
      if (seen.has(key)) bad(`${key} is given twice`);
      seen.add(key);
      if (key === "map") continue;
      if (!VALUES[key]) bad(`unknown key ${key}`);
      stage[key] = VALUES[key](value, (rule) => bad(`${key} is ${rule}, not "${value}"`));
    }
  }
  const missing = [...NEEDED, "map"].filter((key) => !seen.has(key));
  if (missing.length) refuse(`missing ${missing.join(", ")}`);
  if (!stage.waves.length) refuse("there is no wave line");
  if (stage.waves.at(-1).last) refuse("there is no wave after the last next");
  stage.waves.at(-1).last = true;
  while (lines.length > at && !lines.at(-1)) lines.pop();
  readMap(stage, lines.slice(at), refuse);
  return stage;
}

export const jarCells = (stage) => stage.stand.slice(0, STAND_LEAST);
export const gateCells = (stage) => stage.gates.filter((cell) => cell !== undefined);
export const stageSet = (stage) => SETS.findIndex((set) => stage.waves.every(({ kind }) => set.includes(KINDS[kind])));

/** The entries wave by wave, each with the frame it comes at the earliest, counted from the start of its wave. */
export function wavesOf(stage, heat) {
  const waves = [];
  let time = FIRST_WAIT;
  let open = false;
  for (const entry of stage.waves) {
    if (!open) waves.push([]);
    time += entry.frames || heat[stage.heat].gap;
    waves.at(-1).push({ ...entry, time });
    open = !entry.last;
    if (entry.last) time = 0;
  }
  return waves;
}

const HARD = new Set([G.BRICK, G.SLANT_A, G.SLANT_B, G.STAND, G.KNOB]);
const FROG_REFUSES = new Set([...HARD, G.BAKED, G.CRACKED]);

/** The cells that an enemy can get to by its own habits. */
function reach(stage, kind, from, foe) {
  if (kind === MOTH) return new Set(EVERY_CELL);
  const chew = { [G.BAKED]: foe.baked, [G.CRACKED]: foe.cracked, [G.WET]: foe.wet, [G.POT]: foe.wet };
  const opens = (cell) => {
    const ground = stage.field[cell];
    if (kind === FROG) return !FROG_REFUSES.has(ground);
    return !HARD.has(ground) && chew[ground] !== 0;
  };
  const seen = new Set([from]);
  for (const cell of seen) {
    const next = beside(cell);
    if (kind === FROG) next.push(...STEP.map((d) => cell + 2 * d).filter((to, i) => inside(to) && inside(cell + STEP[i])));
    for (const to of next) if (opens(to)) seen.add(to);
  }
  return seen;
}

/** The first baked wall on the way that the map of costs gives from a cell, or null. */
function bakedOnTheWay(stage, map, from) {
  let cell = from;
  while (map[cell]) {
    cell = beside(cell).reduce((low, c) => (map[c] < map[low] ? c : low));
    if (stage.field[cell] === G.BAKED) return cell;
  }
  return null;
}

function countProblems(stage, say) {
  const { field, gates } = stage;
  const count = (ground) => EVERY_CELL.filter((cell) => field[cell] === ground).length;
  if (!gateCells(stage).length) say("there is no gate");
  gates.forEach((cell, i) => {
    if (![0, HIGH - 1].includes(rowOf(cell)) && ![0, WIDE - 1].includes(colOf(cell))) say(`gate ${i + 1} at ${place(cell)} is not on an edge`);
    for (const near of around(cell)) {
      if ([G.WET, G.BAKED, G.CRACKED].includes(field[near])) say(`the clay at ${place(near)} is within one cell of gate ${i + 1}`);
    }
  });
  for (let i = 0; i < gates.length; i++) if (gates[i] === undefined) say(`there is a gate ${gates.length}, but no gate ${i + 1}`);
  for (const gate of new Set(stage.waves.map((w) => w.gate))) if (gates[gate - 1] === undefined) say(`a wave names gate ${gate}, which is not on the map`);
  if (stage.stand.length < STAND_LEAST || stage.stand.length > STAND_MOST) {
    say(`the stand has ${stage.stand.length} cells; it needs ${STAND_LEAST} or ${STAND_MOST}`);
  }
  if (stage.waves.length > ENTRIES_MOST) say(`${stage.waves.length} enemies; at most ${ENTRIES_MOST}`);
  const pots = count(G.POT);
  if (pots > GLAZE_POTS_MOST) say(`${pots} glaze pots; at most ${GLAZE_POTS_MOST}`);
  if (pots !== stage.glaze.length) say(`${pots} glaze pots on the map, but the glaze line names ${stage.glaze.length}`);
  const vents = count(G.VENT);
  if (vents > VENTS_MOST) say(`${vents} vents; at most ${VENTS_MOST}`);
  if (Boolean(vents) !== Boolean(stage.vents)) say(vents ? "vents on the map need a vents line" : "there is a vents line, but no vent on the map");
  if (stageSet(stage) < 0) say(`no sprite set holds ${[...new Set(stage.waves.map((w) => NAMES[w.kind]))].join(", ")} together`);
}

const CAT_GROUND = new Set([G.FLOOR, G.WET, G.BAKED, G.CRACKED, G.STAND]);

function catProblems(stage, waves, say) {
  if (Boolean(stage.cat) !== (stage.paint === PAINTS.indexOf("cat"))) say("the cat line and paint cat go together");
  if (!stage.cat) return;
  const wrong = EVERY_CELL.find((cell) => !CAT_GROUND.has(stage.field[cell]));
  if (wrong !== undefined) say(`${place(wrong)}: the Cat reaches every cell, so its stage has only floor, clay, porcelain and the stand`);
  for (const wave of waves) {
    const ants = wave.filter((w) => w.kind === ANT).length;
    if (ants > CAT_ANTS || wave.length - ants > CAT_BIG) say(`a group in a Cat stage has at most ${CAT_BIG} big enemies and ${CAT_ANTS} ants`);
  }
}

function wayProblems(stage, tuning, say) {
  const { field } = stage;
  const home = distances(field, jarCells(stage), tuning.stepCost);
  const exit = distances(field, gateCells(stage), tuning.stepCost);
  for (const [goal, { map, sweeps }] of [["a jar", home], ["a gate", exit]]) {
    if (sweeps > SWEEPS_MOST) say(`the map of ways to ${goal} takes ${sweeps} sweeps; at most ${SWEEPS_MOST}`);
    const shut = EVERY_CELL.filter((cell) => tuning.stepCost[field[cell]] !== NO_WAY && map[cell] === NO_WAY);
    if (shut.length) say(`${shut.length} cells have no way to ${goal}, the first at ${place(shut[0])}`);
  }
  for (const cell of stage.stand) if (beside(cell).every((c) => HARD.has(field[c]))) say(`nobody can get to the stand at ${place(cell)}`);

  for (const pair of new Set(stage.waves.map(({ kind, gate }) => `${kind} ${gate}`))) {
    const [kind, gate] = pair.split(" ").map(Number);
    const from = stage.gates[gate - 1];
    const cells = reach(stage, kind, from, tuning.foes[kind]);
    const who = `the ${NAMES[kind]} from gate ${gate}`;
    if (!jarCells(stage).some((jar) => beside(jar).some((cell) => cells.has(cell)))) say(`${who} has no way to a jar`);
    if ((kind !== MOUSE && kind !== CRICKET) || home.map[from] === NO_WAY) continue;
    const wall = bakedOnTheWay(stage, home.map, from);
    if (wall !== null) say(`${who} is led to the porcelain at ${place(wall)}, which it cannot break`);
  }
}

function crowdProblems(stage, waves, tuning, say) {
  const gateRow = (entry) => rowOf(stage.gates[entry.gate - 1]);
  for (const wave of waves) {
    const big = wave.filter((w) => tuning.foes[w.kind].big);
    for (const first of big) {
      const soon = big.filter((w) => gateRow(w) === gateRow(first) && w.time >= first.time && w.time <= first.time + CROWD_FRAMES);
      if (new Set(soon.map((w) => w.gate)).size > 1 && soon.length > CROWD_MOST) {
        say(`${soon.length} big enemies come in on row ${gateRow(first) + 1} within ${CROWD_FRAMES} frames; at most ${CROWD_MOST}`);
        break;
      }
    }
  }
}

function paintProblems(stage, picture, say) {
  const uses = new Map();
  for (const block of picture) uses.set(block, (uses.get(block) ?? 0) + 1);
  const covered = new Set([stage.pot, ...stage.gates]);
  const seen = EVERY_CELL.filter((cell) => stage.field[cell] === G.FLOOR && !covered.has(cell)
    && uses.get(picture[rowOf(cell) * WIDE + colOf(cell)]) === 1).length;
  if (seen < PAINTED_LEAST) say(`only ${seen} cells of the painting can be seen; it needs ${PAINTED_LEAST}`);
}

/** All that is wrong with a stage, as sentences. picture: the 168 floor blocks of its painting, or null. */
export function stageProblems(stage, tuning, picture = null) {
  const out = [];
  const say = (message) => out.push(`${stage.id}: ${message}`);
  countProblems(stage, say);
  if (out.length) return out;
  const waves = wavesOf(stage, tuning.heat);
  catProblems(stage, waves, say);
  wayProblems(stage, tuning, say);
  crowdProblems(stage, waves, tuning, say);
  if (picture) paintProblems(stage, picture, say);
  return out;
}

const SWAP_ACROSS = { "/": "\\", "\\": "/", "<": ">", ">": "<" };
const SWAP_DOWN = { "/": "\\", "\\": "/", "^": "v", v: "^" };
const swapped = (rows, swap) => rows.map((line) => [...line].map((c) => swap[c] ?? c).join(""));
const across = (rows) => swapped(rows.map((line) => [...line].reverse().join("")), SWAP_ACROSS);
const down = (rows) => swapped([...rows].reverse(), SWAP_DOWN);

/** Stages whose ground is the same, or the same in a mirror. Gates and the pot do not count. */
export function twinProblems(stages) {
  const plain = (stage) => stage.rows.map((line) => line.replace(/[1-6P]/g, "."));
  return stages.flatMap((a, i) => {
    const rows = plain(a);
    const looks = [[rows, "the same map as"], [across(rows), "a mirror image of"], [down(rows), "an upside-down image of"], [down(across(rows)), "a turned image of"]];
    return stages.slice(i + 1).flatMap((b) => {
      const twin = looks.find(([look]) => look.join() === plain(b).join());
      return twin ? [`${b.id}: ${twin[1]} ${a.id}`] : [];
    });
  });
}

/** SPEC.md 7.9: the packed record. */
export function packStage(stage) {
  const [first = 0, second = 0] = stage.glaze;
  const bytes = [
    stage.heat | (stage.lumps << 4),
    stage.paint | (stage.tone << 2) | (stage.vents << 3) | (stage.cat << 5),
    stageSet(stage) | (stage.song << 4),
    stage.pot,
    stage.face | (first << 2) | (second << 5),
    ...Array.from({ length: GATES_MOST }, (_, i) => stage.gates[i] ?? NONE),
    stage.waves.length,
  ];
  for (let row = 0; row < HIGH; row++) {
    for (let col = 0; col < WIDE; col += 2) bytes.push((stage.field[cellAt(row, col)] << 4) | stage.field[cellAt(row, col + 1)]);
  }
  stage.waves.forEach(({ kind, gate, frames, last }, i) => {
    const end = i === stage.waves.length - 1;
    bytes.push(kind | ((gate - 1) << 3) | (last ? 0x40 : 0) | (end ? 0x80 : 0), frames / 4);
  });
  return Uint8Array.from(bytes);
}

export function readStages(root = ROOT) {
  const folder = join(root, "levels");
  return readdirSync(folder).filter((file) => file.endsWith(".txt")).sort().map((file) => {
    const id = file.slice(0, -4);
    if (!/^[1-3]-[1-6]$/.test(id)) throw new LevelError(`levels/${file}: a stage file is called 1-1.txt to ${stageId(STAGES - 1)}.txt`);
    return parseStage(readFileSync(join(folder, file), "utf8"), id);
  });
}

/** The floor blocks of a stage's painting, or null while the picture is not drawn. */
export function pictureOf(stage, root = ROOT) {
  const label = `pic_${stage.id[0]}${PAINTS[stage.paint]}_under`;
  const text = readFileSync(join(root, "src", "gfx_bg.s"), "utf8");
  const found = new RegExp(`^${label}:\\s*((?:\\.byte[^\\n]*\\s+)+)`, "m").exec(text);
  if (!found) return null;
  const blocks = found[1].match(/\$[0-9a-f]+|\d+/gi).map((n) => (n[0] === "$" ? parseInt(n.slice(1), 16) : Number(n)));
  if (blocks.length !== WIDE * HIGH) throw new LevelError(`src/gfx_bg.s: ${label} has ${blocks.length} blocks, not ${WIDE * HIGH}`);
  return blocks;
}

/** The potter's marks of src/load.s, four symbols each. Entry 0 is not used. */
export function readMarks(root = ROOT) {
  const text = readFileSync(join(root, "src", "load.s"), "utf8");
  return [...text.matchAll(/^ +mark (\d), (\d), (\d), (\d)$/gm)].map((m) => m.slice(1, 5).map(Number));
}

function markProblems(marks) {
  if (marks.length !== STAGES) return [`src/load.s has ${marks.length} marks, not ${STAGES}`];
  const apart = (a, b) => a.filter((symbol, i) => symbol !== b[i]).length;
  return marks.flatMap((a, i) => marks.slice(0, i).flatMap((b, j) => (
    j && apart(a, b) < MARK_BOXES_APART ? [`the marks of ${stageId(j)} and ${stageId(i)} differ in fewer than ${MARK_BOXES_APART} boxes`] : [])));
}

const byteLine = (bytes) => `    .byte ${[...bytes].map((n) => `$${n.toString(16).padStart(2, "0")}`).join(", ")}\n`;
const byteLines = (bytes, wide) => Array.from({ length: Math.ceil(bytes.length / wide) }, (_, i) => byteLine(bytes.slice(i * wide, (i + 1) * wide))).join("");

function sourceOf(stages) {
  const byNumber = new Map(stages.map((stage) => [stageNumber(stage.id), stage]));
  const numbers = Array.from({ length: STAGES }, (_, n) => n);
  const label = (n) => (byNumber.has(n) ? `level_${stageId(n).replace("-", "_")}` : "level_none");
  const none = byNumber.size < STAGES ? "\nlevel_none:\n    .res SR_BYTES, 0\n" : "";
  const table = (part) => numbers.map((n) => `    .byte ${part}${label(n)}\n`).join("");
  const names = numbers.map((n) => `    .byte "${(byNumber.get(n)?.name ?? "").padEnd(NAME_BYTES)}"\n`).join("");
  const records = numbers.filter((n) => byNumber.has(n)).map((n) => {
    const bytes = packStage(byNumber.get(n));
    return `\n${label(n)}:\n${byteLine(bytes.slice(0, 12))}${byteLines(bytes.slice(12, 96), WIDE / 2)}${byteLines(bytes.slice(96), WIDE)}`;
  }).join("");
  return `; Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
; Written by art/make-levels.mjs from levels/*.txt. Do not edit.

.include "defs.inc"

.export level_lo, level_hi, _stage_names

.segment "RODATA"
level_lo:
${table("<")}level_hi:
${table(">")}
.segment "FAR3"
_stage_names:
${names}${records}${none}`;
}

function main(args) {
  if (args.some((arg) => !["--check", "--draft"].includes(arg))) {
    console.error("usage: node art/make-levels.mjs [--check] [--draft]");
    process.exit(2);
  }
  const draft = args.includes("--draft");
  const out = join(ROOT, "src", "levels.s");
  const tuning = readTuning();
  const stages = readStages();
  if (stages[0]?.id !== "1-1") throw new LevelError("levels/1-1.txt is missing");
  const problems = [
    ...stages.flatMap((stage) => stageProblems(stage, tuning, draft ? null : pictureOf(stage))),
    ...twinProblems(stages),
    ...markProblems(readMarks()),
  ];
  if (problems.length) throw new LevelError(problems.join("\nmake-levels: "));
  if (draft) console.log("make-levels: a draft, so the visible cells of the paintings are not counted");

  const text = sourceOf(stages);
  if (args.includes("--check")) {
    if (!existsSync(out) || readFileSync(out, "utf8") !== text) throw new LevelError("src/levels.s is older than the stage files; run node art/make-levels.mjs");
    console.log("make-levels: src/levels.s agrees with the stage files");
  } else {
    writeFileSync(out, text);
  }
  const missing = Array.from({ length: STAGES }, (_, n) => stageId(n)).filter((id) => !stages.some((stage) => stage.id === id));
  const bare = stages.filter((stage) => !pictureOf(stage)).map((stage) => stage.id);
  console.log(`make-levels: ${stages.length} stages, ${stages.reduce((sum, stage) => sum + packStage(stage).length, 0)} bytes`);
  if (missing.length) console.log(`make-levels: no file yet, so their records are empty:${missing.join(" ")}`);
  if (bare.length) console.log(`make-levels: no painting yet, so its visible cells are not counted: ${bare.join(" ")}`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    main(process.argv.slice(2));
  } catch (e) {
    if (!(e instanceof LevelError)) throw e;
    console.error(`make-levels: ${e.message}`);
    process.exit(1);
  }
}

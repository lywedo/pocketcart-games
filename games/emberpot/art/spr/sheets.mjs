// Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
// Puts the drawings into the tile sheets of SPEC.md section 5.7 and writes src/gfx_spr.s, in the form of section 12.2.

import { writeIndexed } from "../../tools/pngio.mjs";
import { EFFECTS, ONES } from "./effects.mjs";
import { FOE_NAMES, FOES, sprite } from "./index.mjs";
import { NES_RGB, TileBank, mostOnLine, parts } from "./lib.mjs";

const FRAMES = ["SIDE", "SIDE_2", "UP", "DOWN", "SPECIAL", "HURT"];
const POT_FRAMES = ["SIDE", "SIDE_2", "UP", "UP_2", "DOWN", "DOWN_2", "BURST", "BURST_2"];
const SETS = [
  ["ant", "beetle", "cricket", "moth"],
  ["ant", "beetle", "cricket", "moth", "mouse", "snail"],
  ["ant", "beetle", "cricket", "moth", "frog", "pincer"],
  ["ant", "beetle", "cricket", "mouse", "snail", "pincer"],
  // For a host that draws solids: the four that go flat. art/stacks.mjs gives the rest of the sheet to the solids.
  ["ant", "cricket", "moth", "mouse"],
];
const SET_SHEETS = ["spr-foe-0", "spr-foe-1", "spr-foe-2", "spr-foe-3", "spr-foe-live"];
const BANK = 64;
const SET_TILES = 128;
const POT_FIRST = 0x00;
const FX_FIRST = 0x40;
const FOE_FIRST = 0x80;
const PER_ROW = 16;
const TILE = 8;
const SHEET_COLOURS = [0x10, 0x30, 0x27, 0x0f].map((c) => NES_RGB[c]);

const byte = (n) => `$${(n & 0xff).toString(16).padStart(2, "0")}`;
const label = (name, frame) => `${name}_${frame.toLowerCase()}`;

function record(name, frame, bank, first) {
  const s = sprite(name, frame);
  const list = parts(s.px, s.palette, bank);
  const top = Math.min(...list.map((p) => p.dy));
  const lines = Math.max(...list.map((p) => p.dy)) + TILE - top;
  const rows = [[list.length, mostOnLine(list), top, lines], ...list.map((p) => [p.dx, p.dy, first + p.tile, p.attr])];
  return `${label(name, frame)}:\n${rows.map((r) => `    .byte ${r.map(byte).join(", ")}`).join("\n")}`;
}

function sheet(path, tiles, room) {
  const rows = Array.from({ length: (room / PER_ROW) * TILE }, () => new Uint8Array(PER_ROW * TILE));
  tiles.forEach((t, n) => t.forEach((v, i) => {
    rows[Math.floor(n / PER_ROW) * TILE + (i >> 3)][(n % PER_ROW) * TILE + (i & 7)] = v;
  }));
  writeIndexed(path, rows, SHEET_COLOURS);
}

export function sheets() {
  const potBank = new TileBank();
  const fxBank = new TileBank();
  const banks = Object.fromEntries(FOE_NAMES.map((name) => [name, new TileBank()]));
  const problems = [];

  const foes = FOE_NAMES.map((name) => FRAMES.map((frame) => {
    if (!FOES[name].frames[frame]) return { name: label(name, "SIDE") };
    return { name: label(name, frame), text: record(name, frame, banks[name], 0) };
  }));
  const pots = POT_FRAMES.map((frame) => ({ name: label("pot", frame), text: record("pot", frame, potBank, POT_FIRST) }));
  const ones = Object.keys(ONES).map((frame) => {
    const { px, palette } = sprite("one", frame);
    const [{ tile, attr }] = parts(px, palette, potBank);
    return { tile: POT_FIRST + tile, attr };
  });
  const effects = Object.keys(EFFECTS)
    .map((frame) => ({ name: label("effect", frame), text: record("effect", frame, fxBank, FX_FIRST) }));

  const sets = SETS.map((names) => {
    const tiles = [];
    const base = Object.fromEntries(names.map((name) => {
      const first = tiles.length;
      tiles.push(...banks[name].tiles);
      return [name, FOE_FIRST + first];
    }));
    return { tiles, base };
  });
  const room = [["spr-pot", potBank.tiles, BANK], ["spr-fx", fxBank.tiles, BANK],
    ...sets.map(({ tiles }, i) => [SET_SHEETS[i], tiles, SET_TILES])];
  for (const [name, tiles, most] of room) {
    if (tiles.length > most) problems.push(`${name} has ${tiles.length} tiles; at most ${most}`);
  }

  const table = (list) => list.map((d) => `    .addr ${d.name}`).join("\n");
  const texts = (list) => list.filter((d) => d.text).map((d) => d.text).join("\n");
  const source = `; Copyright (c) 2026 lywedo. GNU General Public License, version 3 only; see LICENSE.
; Written by art/make-spr.mjs. Do not edit it by hand.

.include "chr.inc"

.export _gfx_foe, _foe_set_bank, _foe_set_base, _gfx_pot, _one_tile, _one_attr, _gfx_effect

.segment "RODATA"

_gfx_foe:
${foes.map(table).join("\n")}

_foe_set_bank:  .byte ${SET_SHEETS.map((name) => `CHR_${name.toUpperCase().replaceAll("-", "_")}`).join(", ")}
_foe_set_base:
${sets.map(({ base }) => `    .byte ${FOE_NAMES.map((name) => byte(base[name] ?? 0)).join(", ")}`).join("\n")}

_gfx_pot:
${table(pots)}

_one_tile:      .byte ${ones.map((o) => byte(o.tile)).join(", ")}
_one_attr:      .byte ${ones.map((o) => byte(o.attr)).join(", ")}

_gfx_effect:
${table(effects)}

${foes.map(texts).join("\n")}
${texts(pots)}
${texts(effects)}
`;
  const write = (folder) => room.forEach(([name, tiles, most]) => sheet(`${folder}/${name}.png`, tiles, most));
  return { problems, source, write, used: room.map(([name, tiles, most]) => ({ name, tiles: tiles.length, most })) };
}
